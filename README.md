# OpenMower Entrypoint

Landing page for the OpenMower project. Hosted on port 80 of the mower — the default interface when you open the mower's IP in a browser.

**What it does:**
- Auto-detects running Docker containers that expose a web UI and links to them
- Shows configurable quick links (docs, GitHub, etc.)
- Fetches and displays the latest news from openmower.de

---

## Add to an Existing Compose File

Add this service to your existing `docker-compose.yml`:

```yaml
services:
  # ... your existing services ...

  entrypoint:
    image: ghcr.io/clemenselfein/openmower-entrypoint:latest
    ports:
      - "80:80"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - ./entrypoint-config.yaml:/config/config.yaml:ro   # optional
    restart: unless-stopped
```

Then label any service you want to appear on the dashboard:

```yaml
services:
  my-app:
    image: my-app:latest
    labels:
      openmower.ui: "true"
      openmower.ui.name: "My App"
      openmower.ui.port: "3000"
      openmower.ui.icon: "Grass"
      openmower.ui.description: "The main OpenMower interface"
```

---

## Quick Start (standalone)

```bash
docker run -d \
  --name openmower-entrypoint \
  -p 80:80 \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  --restart unless-stopped \
  ghcr.io/clemenselfein/openmower-entrypoint:latest
```

Open `http://<mower-ip>/` in your browser. That's it — no config required.

---

## Service Auto-Detection

The entrypoint inspects running Docker containers every 30 seconds and surfaces any that expose a web UI.

### Label-based (recommended)

Add these labels to any container you want to appear on the dashboard:

| Label | Required | Description |
|---|---|---|
| `openmower.ui=true` | yes | Marks this container as a UI service |
| `openmower.ui.name` | no | Display name (defaults to container name) |
| `openmower.ui.url` | no | Full URL — use when the UI is on a different host or path |
| `openmower.ui.port` | no | Port only — URL becomes `http://<mower-hostname>:<port>` |
| `openmower.ui.icon` | no | [MUI icon name](https://mui.com/material-ui/material-icons/) e.g. `Terminal`, `Dashboard` |
| `openmower.ui.description` | no | Short description shown under the name |
| `openmower.ui.priority` | no | Sort order — lower numbers appear first (default: `0`) |

URL resolution order: `openmower.ui.url` → `openmower.ui.port` → bare hostname.

### Auto-detection fallback

If no labels are set, the entrypoint matches against known image names:

| Image (contains) | Detected as | Default port |
|---|---|---|
| `openmowerapp` | OpenMower App | 8080 |
| `ttyd` | Web Terminal | 7681 |
| `dockge` | Dockge | 5001 |

Auto-detected services are marked with an "Auto-detected" badge. The URL hostname is taken from the HTTP `Host` header of the browser request, so it works correctly whether you access the mower by IP, hostname, or mDNS (`mower.local`).

---

## Configuration

Mount a `config.yaml` at `/config/config.yaml` inside the container. All fields are optional — omitting the file uses built-in defaults.

```yaml
site:
  title: "OpenMower"          # Page title shown in the footer

links:
  - name: "Documentation"
    url: "https://openmower.de/latest/docs/"
    icon: "MenuBook"           # MUI icon name
  - name: "GitHub"
    url: "https://github.com/ClemensElflein/OpenMower"
    icon: "GitHub"
  - name: "Community"
    url: "https://discord.gg/jE7QNaSxW7"
    icon: "Forum"

announcements:
  rss_url: "https://openmower.de/latest/updates/index.xml"
  max_items: 5
```

Icon names come from [MUI Icons](https://mui.com/material-ui/material-icons/) — use the PascalCase component name shown on that page (e.g. `MenuBook`, `GitHub`, `Terminal`, `BarChart`).

---

## Building from Source

Requirements: Docker, Node.js 22+, Python 3.12+

### Docker image

```bash
docker build -t openmower-entrypoint:local .
```

### Local development

The easiest way — starts both servers with live reload:

```bash
./run-dev.sh
```

Uses tmux for a side-by-side split if available, otherwise prefixed output in one terminal. CTRL+C stops both.

**Manually:**

```bash
# Terminal 1 — backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload

# Terminal 2 — frontend
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## Project Structure

```
├── backend/
│   ├── main.py               # FastAPI app + routes
│   ├── docker_discovery.py   # Docker socket inspection
│   ├── rss.py                # RSS fetch + cache
│   ├── config.py             # Config file loading
│   ├── models.py             # Pydantic models
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── EntrypointPage.tsx
│       ├── api.ts
│       ├── components/       # ServiceCard, LinkCard, AnnouncementCard, ...
│       ├── sections/         # ServicesSection, LinksSection, AnnouncementsSection
│       └── theme/            # OpenMower MUI theme (from design system)
├── .design/                  # Brand tokens, logo assets
├── Dockerfile
├── docker-compose.yml
├── run-dev.sh                # Local dev helper
└── config.yaml               # Default config (copy and mount to customise)
```

---

## API

The backend exposes these endpoints (consumed by the frontend):

| Endpoint | Description |
|---|---|
| `GET /api/health` | Health check — used by the status indicator |
| `GET /api/services` | Running containers with web UIs |
| `GET /api/config` | Site title + configured links |
| `GET /api/announcements` | Latest posts from the RSS feed (cached 15 min) |

---

## Design

Built on the [OpenMower design system](https://openmower.de) — light mode, green primary (`#1B9D52`), DM Sans + DM Mono fonts, MUI v6.
