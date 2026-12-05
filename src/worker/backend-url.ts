import { Config } from "effect"

import { DEFAULT_BACKEND_URL } from "./constants.ts"

/** Where the Python backend is served; KINE_BACKEND_URL points the Worker at another one, e.g. a local `uv run serve`. */
export const BackendUrl = Config.String("KINE_BACKEND_URL").pipe(Config.withDefault(DEFAULT_BACKEND_URL))
