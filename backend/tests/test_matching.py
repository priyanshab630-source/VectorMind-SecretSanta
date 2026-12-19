"""The assignment algorithm is the product's core rule set."""
from __future__ import annotations

import random

import pytest

from app.services.matching import InfeasibleAssignment, build_assignments


def assert_valid(result: dict[str, str], givers: list[str], banned: set[frozenset]) -> None:
    assert set(result.keys()) == set(givers), "every giver must give once"
    assert sorted(result.values()) == sorted(givers), "everyone receives exactly once"
    for giver, recipient in result.items():
        assert giver != recipient, "nobody draws themselves"
        assert frozenset((giver, recipient)) not in banned, "restricted pair assigned"


def test_three_people_no_self_assignment():
    givers = ["a", "b", "c"]
    result = build_assignments(givers, rng=random.Random(1))
    assert_valid(result, givers, set())


@pytest.mark.parametrize("size", range(3, 13))
def test_sizes_are_always_valid(size):
    givers = [f"p{i}" for i in range(size)]
    result = build_assignments(givers, rng=random.Random(size))
    assert_valid(result, givers, set())


def test_restrictions_are_respected():
    givers = ["a", "b", "c", "d"]
    banned = {frozenset(("a", "b")), frozenset(("c", "d"))}
    for seed in range(30):
        result = build_assignments(givers, banned, rng=random.Random(seed))
        assert_valid(result, givers, banned)


def test_impossible_restrictions_raise():
    givers = ["a", "b", "c"]
    banned = {frozenset(("a", "b")), frozenset(("a", "c"))}  # 'a' has nobody left
    with pytest.raises(InfeasibleAssignment):
        build_assignments(givers, banned, rng=random.Random(0))


def test_locked_assignments_survive_a_redraw():
    givers = ["a", "b", "c", "d", "e"]
    locked = {"a": "b"}  # a already bought a gift for b
    for seed in range(20):
        result = build_assignments(givers, set(), locked=locked, rng=random.Random(seed))
        assert result["a"] == "b"
        assert_valid(result, givers, set())


def test_locked_assignment_dropped_when_recipient_left():
    givers = ["a", "b", "c"]
    result = build_assignments(givers, set(), locked={"a": "z"}, rng=random.Random(3))
    assert result["a"] != "z"
    assert_valid(result, givers, set())


def test_two_people_is_minimum():
    with pytest.raises(InfeasibleAssignment):
        build_assignments(["a"], rng=random.Random(0))
