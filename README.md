# kine

An interactive two-joint inverse-kinematics simulator with smooth motion and a live WebRTC video feed.

Live at [kine.laroccadev.com](https://kine.laroccadev.com).

![Two-joint robot arm in a non-default pose](robot-frame.png)

## Features

- Forward and inverse kinematics powered by CasADi and IPOPT
- Configurable targets, speed, acceleration, and settling behavior
- Real-time rendered arm animation streamed to a responsive web interface
- Effect UI frontend on a Cloudflare Worker, FastAPI backend on Modal

## Run locally

Requires Python 3.12+, [uv](https://docs.astral.sh/uv/), and [Bun](https://bun.sh/).

```console
cd python && uv sync && uv run serve                        # the backend on :8000
bun install && KINE_BACKEND_URL=http://127.0.0.1:8000 bun run dev   # the UI on :1339
```

Open [http://localhost:1339](http://localhost:1339).

## Other commands

```console
bun install
bun run dev                      # the Cloudflare Worker locally on :1339: UI + proxy to the backend (KINE_BACKEND_URL)
bun run test:ui                  # against KINE_URL (env, else vault, else OS keyring)
bun run deploy                   # the Worker on KINE_URL; `bun run deploy login` stores the secrets
bun run deploy:backend           # the Python backend on Modal

cd python
uv run pytest
uv run lint
uv run deploy
uv run python scripts/render_readme_frame.py
```
