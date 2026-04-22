from __future__ import annotations
import logging
from dataclasses import dataclass
from models import Service

logger = logging.getLogger(__name__)


@dataclass
class KnownImage:
    pattern: str
    name: str
    icon: str
    default_port: int
    description: str
    priority: int  # lower = appears first


_KNOWN_IMAGES: list[KnownImage] = [
    KnownImage("openmowerapp", "OpenMower App (Current)",  "Grass",       8080, "Main OpenMower interface. Control the mower and view live status.",                        10),
    KnownImage("ttyd",         "Web Terminal",   "Terminal",    7681, "Browser-based terminal. Run commands directly on the mower without SSH.",                  20),
    KnownImage("dockge",       "Dockge",         "Dashboard",   5001, "Docker Compose manager. Update, Start, Stop, and edit your mower's services.",                     30),
]


def _host_port(container, default_port: int) -> int:
    ports = container.ports or {}
    for bindings in ports.values():
        if bindings:
            try:
                return int(bindings[0]["HostPort"])
            except (KeyError, ValueError, IndexError):
                pass
    return default_port


def get_services(request_host: str) -> list[Service]:
    try:
        import docker
        client = docker.from_env()
        containers = client.containers.list()
    except Exception as exc:
        logger.warning("Docker unavailable: %s", exc)
        raise

    hostname = request_host.split(":")[0]
    services: list[tuple[int, Service]] = []   # (priority, service)

    for container in containers:
        labels = container.labels or {}

        if labels.get("openmower.ui", "").lower() == "true":
            if explicit_url := labels.get("openmower.ui.url"):
                url = explicit_url
            elif port := labels.get("openmower.ui.port"):
                url = f"http://{hostname}:{port}"
            else:
                url = f"http://{hostname}"
            priority = int(labels.get("openmower.ui.priority", 0))
            services.append((priority, Service(
                id=container.id[:12],
                name=labels.get("openmower.ui.name") or container.name,
                url=url,
                icon=labels.get("openmower.ui.icon", "OpenInNew"),
                description=labels.get("openmower.ui.description", ""),
                source="label",
            )))
            continue

        image_name = ""
        if container.image and container.image.tags:
            image_name = container.image.tags[0].lower()

        for k in _KNOWN_IMAGES:
            if k.pattern in image_name:
                port = _host_port(container, k.default_port)
                services.append((k.priority, Service(
                    id=container.id[:12],
                    name=k.name,
                    url=f"http://{hostname}:{port}",
                    icon=k.icon,
                    description=k.description,
                    source="autodetect",
                )))
                break

    services.sort(key=lambda t: t[0], reverse=True)
    return [s for _, s in services]
