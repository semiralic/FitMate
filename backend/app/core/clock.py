from datetime import datetime, timezone


def utcnow() -> datetime:
    """Naivni UTC datum (SQLite ne čuva vremenske zone)."""
    return datetime.now(timezone.utc).replace(tzinfo=None)
