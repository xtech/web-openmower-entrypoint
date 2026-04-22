from __future__ import annotations
import html
import logging
import re
import time
from datetime import datetime, timezone
import feedparser
import httpx
from models import Announcement

logger = logging.getLogger(__name__)

_TTL = 900  # 15 minutes
_cache: list[Announcement] = []
_cache_time: float = 0.0


async def get_announcements(rss_url: str, max_items: int) -> list[Announcement]:
    global _cache, _cache_time

    if _cache and (time.monotonic() - _cache_time) < _TTL:
        return _cache

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(rss_url)
            resp.raise_for_status()
            feed = feedparser.parse(resp.text)

        items: list[Announcement] = []
        for entry in feed.entries[:max_items]:
            published = None
            if hasattr(entry, "published_parsed") and entry.published_parsed:
                published = datetime(*entry.published_parsed[:6], tzinfo=timezone.utc)

            image = None
            if hasattr(entry, "media_thumbnail") and entry.media_thumbnail:
                image = entry.media_thumbnail[0].get("url")
            elif hasattr(entry, "media_content") and entry.media_content:
                image = entry.media_content[0].get("url")

            summary = getattr(entry, "summary", "")
            summary = html.unescape(re.sub(r"<[^>]+>", "", summary)).strip()

            items.append(Announcement(
                title=html.unescape(getattr(entry, "title", "")),
                summary=summary[:300],
                url=getattr(entry, "link", ""),
                published=published,
                image=image,
            ))

        _cache = items
        _cache_time = time.monotonic()
        return items

    except Exception as exc:
        logger.warning("RSS fetch failed: %s", exc)
        if _cache:
            logger.info("Returning stale RSS cache")
            return _cache
        raise
