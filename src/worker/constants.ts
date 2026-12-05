import { Duration } from "effect"

/** The Worker's name on Cloudflare. */
export const WORKER_NAME = "kine"

/** The Modal Server running the Python backend (FastAPI, the solver and WebRTC), unless KINE_BACKEND_URL is set. */
export const DEFAULT_BACKEND_URL = "https://laroccacharly--kine-backend.us-east.modal.direct"

/** The Worker's own health, which `bun run deploy` checks for the deployed version. */
export const WORKER_HEALTH_PATH = "/health"

/** The backend's health; the Worker answers it once the backend does, or says it is still starting. */
export const BACKEND_HEALTH_PATH = "/api/health"

/** Paths the Worker answers; everything else is the built UI. */
export const WORKER_ROUTES = ["/api/*", "/ws/*", WORKER_HEALTH_PATH]

/** How long one /api/health request waits on the backend before answering "starting"; the UI then asks again. */
export const BACKEND_HEALTH_WAIT = Duration.seconds(20)

/** How long a proxied request keeps retrying while Modal has no container up. */
export const BACKEND_RETRY_WINDOW = Duration.seconds(30)

export const BACKEND_RETRY_INTERVAL = Duration.seconds(1)

/** Modal holds a request open while a container boots; past this, the attempt is dropped and retried. */
export const BACKEND_ATTEMPT_TIMEOUT = Duration.seconds(10)

/** Modal's answer when no container is up yet ("no upstreams available"). */
export const SERVICE_UNAVAILABLE = 503

/** The UI build, relative to the repo root (`bun run build:ui`). */
export const UI_DIST = "ui/dist"

/** Must not be newer than what Alchemy's bundled workerd supports. */
export const COMPATIBILITY_DATE = "2026-09-01"

/** Where `alchemy dev` serves the Worker unless DEV_PORT is set. */
export const DEFAULT_DEV_PORT = 1339
