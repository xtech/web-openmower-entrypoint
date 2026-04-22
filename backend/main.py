from __future__ import annotations
import logging
import uvicorn
from pathlib import Path
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from models import Service, Announcement, AppConfig
from config import get_config
from docker_discovery import get_services
from rss import get_announcements

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
app = FastAPI(title="OpenMower Entrypoint", docs_url=None, redoc_url=None)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

STATIC_DIR = Path(__file__).parent / "static"


@app.get("/api/health")
async def health():
    return {"ok": True}


@app.get("/api/services", response_model=list[Service])
async def services(request: Request):
    host = request.headers.get("host", "localhost")
    try:
        return get_services(host)
    except Exception:
        return []


@app.get("/api/announcements", response_model=list[Announcement])
async def announcements():
    cfg = get_config()
    try:
        return await get_announcements(cfg.announcements.rss_url, cfg.announcements.max_items)
    except Exception:
        raise HTTPException(status_code=502, detail="Failed to fetch announcements")


@app.get("/api/config")
async def config():
    cfg = get_config()
    return {
        "site": cfg.site.model_dump(),
        "links": [link.model_dump() for link in cfg.links],
    }


# Serve SPA — must be last
if STATIC_DIR.exists():
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
else:
    @app.get("/")
    async def root():
        return {"message": "OpenMower Entrypoint — frontend not built yet"}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
