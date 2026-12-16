# Docker images (GitHub Container Registry)

The CI workflow ([.github/workflows/ci.yml](../.github/workflows/ci.yml)) builds a
Docker image for the backend and for the frontend, and publishes them to GitHub
Container Registry (GHCR).

| Image | Built from |
|---|---|
| `ghcr.io/riyaz1829/cloudops-sentinel-backend` | `backend/Dockerfile` |
| `ghcr.io/riyaz1829/cloudops-sentinel-frontend` | `frontend/Dockerfile` |

## When images are built and published

| Event | Tests, lint, build | Docker images |
|---|---|---|
| Pull request into `main` | Run | Built only, to check the Dockerfiles. Never pushed. |
| Push (or merge) to `main` | Run | Built and pushed, **only if** the backend and frontend jobs both pass. |
| Manual run (Actions tab) | Run | Built only. |

Login uses the `GITHUB_TOKEN` that GitHub creates for each run. No personal
access token or stored secret is needed.

## Tags

| Tag | Meaning |
|---|---|
| `latest` | The most recent successful build of `main`. Changes on every merge. |
| `sha-<7-char commit>` | The image built from that exact commit, e.g. `sha-922e467`. Never changes. |

Use a `sha-` tag when you need to know exactly which code is running, or to roll
back. Use `latest` for quick local testing.

## Viewing the images on GitHub

After the first successful push to `main`:

1. Open the repository on GitHub, then **Packages** in the right sidebar
   (or your profile, then **Packages**).
2. Open `cloudops-sentinel-backend` or `cloudops-sentinel-frontend` to see its tags.

New GHCR packages are **private** by default. To let anyone pull them without
logging in, open the package, then **Package settings** → **Change visibility**
→ **Public**. Otherwise, log in first (next section).

## Pulling the images

For private packages, log in with a GitHub personal access token (classic) that
has the `read:packages` scope:

```bash
echo <YOUR_TOKEN> | docker login ghcr.io -u <your-github-username> --password-stdin
```

Then pull:

```bash
docker pull ghcr.io/riyaz1829/cloudops-sentinel-backend:latest
docker pull ghcr.io/riyaz1829/cloudops-sentinel-frontend:latest
```

## Running the published images locally

The images use the same ports as the local Docker Compose stack (8000 and 8080),
so stop that stack first. `stop` keeps your containers and data; do not use
`down -v`.

```bash
docker compose stop
```

Run the backend against a **copy** of your database, so the real
`backend/cloudops.db` is never touched by the test:

```bash
cp backend/cloudops.db backend/cloudops-ghcr-test.db

docker run -d --name ghcr-backend -p 8000:8000 \
  -v "$(pwd)/backend/cloudops-ghcr-test.db:/app/cloudops.db" \
  ghcr.io/riyaz1829/cloudops-sentinel-backend:latest

docker run -d --name ghcr-frontend -p 8080:80 \
  ghcr.io/riyaz1829/cloudops-sentinel-frontend:latest
```

Open http://localhost:8080. Without the `-v` option the backend starts with an
empty database.

To clean up and return to the Compose stack:

```bash
docker rm -f ghcr-backend ghcr-frontend
docker compose start
```

## Known limitation: `VITE_API_URL` is fixed at build time

The frontend image is built with `VITE_API_URL=http://localhost:8000`. Vite writes
this value into the JavaScript bundle during `npm run build`; changing an
environment variable when the container starts has no effect.

The JavaScript runs in the **visitor's browser**, so `localhost` means the
visitor's own computer:

- **Works:** browsing http://localhost:8080 on the same machine that runs the
  backend on port 8000. This is the local Docker Compose setup.
- **Does not work:** opening the frontend from any other machine, such as a
  server or cloud host. The browser calls `localhost:8000` on the visitor's
  computer, and every API request fails.

The backend's CORS settings (`backend/main.py`) also only allow
`http://localhost:5173`, `http://127.0.0.1:5173` and `http://localhost:8080`, so a
frontend served from any other address is blocked even when the URL is correct.

### Recommended fix for the deployment phase

Have Nginx in the frontend container forward API requests to the backend, so the
browser only ever talks to the frontend's own address:

1. In `frontend/nginx.conf`, add a `location /api/` block that proxies to the
   backend service, for example `proxy_pass http://backend:8000/;`.
2. Build the frontend with `VITE_API_URL=/api` (in `docker-compose.yml` and the
   `build-args` of the `docker` job in `ci.yml`), so the browser calls a relative
   path on whatever host served the page.
3. With requests now coming from the same origin, CORS no longer applies to the
   deployed app. Update or keep `allow_origins` for local `npm run dev`.

This changes how the frontend reaches the backend, so make and test it together
with the deployment work rather than on its own.

A simpler alternative is to build a separate frontend image per environment with
`VITE_API_URL` set to that environment's public backend URL, and add that URL to
the CORS `allow_origins` list.
