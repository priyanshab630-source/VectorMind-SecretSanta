"""Domain errors that map cleanly onto HTTP responses."""
from __future__ import annotations


class DomainError(Exception):
    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class NotFound(DomainError):
    def __init__(self, message: str = "Not found.") -> None:
        super().__init__(message, 404)


class Forbidden(DomainError):
    def __init__(self, message: str = "You cannot do that.") -> None:
        super().__init__(message, 403)


class Conflict(DomainError):
    def __init__(self, message: str) -> None:
        super().__init__(message, 409)


class ValidationFailed(DomainError):
    def __init__(self, message: str) -> None:
        super().__init__(message, 400)
