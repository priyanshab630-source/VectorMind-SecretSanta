"""Repository factory: DynamoDB in AWS, in-memory everywhere else."""
from __future__ import annotations

from functools import lru_cache

from ..config import settings
from .repository import Repository


@lru_cache(maxsize=1)
def get_repository() -> Repository:
    if settings.use_dynamodb:
        from .dynamodb import DynamoRepository

        return DynamoRepository(settings.dynamodb_table, settings.aws_region)

    from .memory import MemoryRepository

    return MemoryRepository()


def reset_repository() -> None:
    """Test helper - drops the cached repository."""
    get_repository.cache_clear()
