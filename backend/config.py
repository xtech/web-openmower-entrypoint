from __future__ import annotations
import logging
import yaml
from pathlib import Path
from models import AppConfig

CONFIG_PATH = Path("/config/config.yaml")
logger = logging.getLogger(__name__)

_config: AppConfig | None = None


def get_config() -> AppConfig:
    global _config
    if _config is not None:
        return _config
    _config = _load()
    return _config


def _load() -> AppConfig:
    if not CONFIG_PATH.exists():
        logger.info("No config file at %s — using defaults", CONFIG_PATH)
        return AppConfig()
    try:
        raw = yaml.safe_load(CONFIG_PATH.read_text())
        return AppConfig.model_validate(raw or {})
    except Exception as exc:
        logger.warning("Failed to parse config (%s) — using defaults", exc)
        return AppConfig()
