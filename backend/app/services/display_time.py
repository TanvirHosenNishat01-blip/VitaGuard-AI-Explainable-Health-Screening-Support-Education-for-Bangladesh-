"""Bangladesh display dates for database timestamps stored in UTC."""

from datetime import datetime, timezone
from zoneinfo import ZoneInfo

BANGLADESH_TIME = ZoneInfo("Asia/Dhaka")


def format_bangladesh_time(value: datetime | None, fmt: str = "%b %d, %Y, %I:%M %p BST") -> str:
    if value is None:
        return "Recent"
    # Existing SQLite DateTime columns contain UTC values without tzinfo.
    utc_value = value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value
    # Convert only for display; keep persisted timestamps and ordering in UTC.
    return utc_value.astimezone(BANGLADESH_TIME).strftime(fmt)
