from __future__ import annotations
from typing import Literal
from datetime import datetime
from pydantic import BaseModel


class Service(BaseModel):
    id: str
    name: str
    url: str
    icon: str
    description: str
    source: Literal["label", "autodetect"]


class Announcement(BaseModel):
    title: str
    summary: str
    url: str
    published: datetime | None
    image: str | None


class Link(BaseModel):
    name: str
    url: str
    icon: str


class SiteConfig(BaseModel):
    title: str = "OpenMower"


class AnnouncementsConfig(BaseModel):
    rss_url: str = "https://openmower.de/latest/updates/index.xml"
    max_items: int = 5


class AppConfig(BaseModel):
    site: SiteConfig = SiteConfig()
    links: list[Link] = [
        Link(name="Documentation", url="https://openmower.de/latest/docs/", icon="MenuBook"),
        Link(name="GitHub", url="https://github.com/ClemensElflein/OpenMower", icon="GitHub"),
        Link(name="Community", url="https://discord.gg/jE7QNaSxW7", icon="Forum"),
    ]
    announcements: AnnouncementsConfig = AnnouncementsConfig()
