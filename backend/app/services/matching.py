"""Constrained Secret Santa matching.

Rules enforced here:
  * nobody draws themselves
  * forbidden pairs (restrictions) are never assigned, in either direction
  * every participant gives exactly one gift and receives exactly one
  * already-purchased gifts can be locked so a re-draw keeps them valid
"""
from __future__ import annotations

import random
from typing import Iterable, Mapping, Optional, Sequence

Pair = frozenset[str]


class InfeasibleAssignment(Exception):
    """No valid assignment exists for these participants and restrictions."""


def _allowed_pairs(givers: Sequence[str], restrictions: Iterable[Pair]) -> dict[str, set[str]]:
    banned = set(restrictions)
    return {
        giver: {other for other in givers if other != giver and frozenset((giver, other)) not in banned}
        for giver in givers
    }


def _solve(
    givers: Sequence[str],
    allowed: Mapping[str, set[str]],
    taken: set[str],
    rng: random.Random,
) -> Optional[dict[str, str]]:
    """Backtracking with a most-constrained-first heuristic."""
    if not givers:
        return {}

    best_giver = None
    best_candidates: list[str] = []
    for giver in givers:
        candidates = [c for c in allowed[giver] if c not in taken]
        if not candidates:
            return None
        if best_giver is None or len(candidates) < len(best_candidates):
            best_giver, best_candidates = giver, candidates
            if len(candidates) == 1:
                break

    rng.shuffle(best_candidates)
    remaining = [g for g in givers if g != best_giver]

    for candidate in best_candidates:
        taken.add(candidate)
        result = _solve(remaining, allowed, taken, rng)
        taken.discard(candidate)
        if result is not None:
            result[best_giver] = candidate  # type: ignore[index]
            return result
    return None


def build_assignments(
    givers: Sequence[str],
    restrictions: Iterable[Pair] = (),
    locked: Optional[Mapping[str, str]] = None,
    rng: Optional[random.Random] = None,
    attempts: int = 40,
) -> dict[str, str]:
    """Return {giver_id: recipient_id} covering every giver exactly once."""
    rng = rng or random.Random()
    givers = list(dict.fromkeys(givers))
    if len(givers) < 2:
        raise InfeasibleAssignment("You need at least 2 participants to draw.")

    banned = set(restrictions)
    locked = dict(locked or {})

    # Drop locked pairs that are no longer legal (participant left, rule added).
    for giver, recipient in list(locked.items()):
        illegal = (
            giver not in givers
            or recipient not in givers
            or giver == recipient
            or frozenset((giver, recipient)) in banned
        )
        if illegal:
            locked.pop(giver)

    taken = set(locked.values())
    if len(taken) != len(locked):
        raise InfeasibleAssignment("Locked gifts point at the same recipient.")

    free_givers = [g for g in givers if g not in locked]
    allowed = _allowed_pairs(givers, banned)

    for _ in range(attempts):
        solution = _solve(free_givers, allowed, set(taken), rng)
        if solution is not None:
            result = {**locked, **solution}
            _validate(result, givers, banned)
            return result

    raise InfeasibleAssignment(
        "No valid assignment exists with these exclusions. Remove a restriction and try again."
    )


def _validate(result: Mapping[str, str], givers: Sequence[str], banned: set[Pair]) -> None:
    if set(result.keys()) != set(givers):
        raise InfeasibleAssignment("Every participant must give exactly one gift.")
    recipients = list(result.values())
    if len(set(recipients)) != len(recipients):
        raise InfeasibleAssignment("Someone would receive two gifts.")
    for giver, recipient in result.items():
        if giver == recipient:
            raise InfeasibleAssignment("A participant cannot draw themselves.")
        if frozenset((giver, recipient)) in banned:
            raise InfeasibleAssignment("An excluded pair was assigned.")
