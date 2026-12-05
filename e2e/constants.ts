import { Duration } from "effect"

/** A cold Modal container builds the UI's session before it answers. */
export const PAGE_LOAD_TIMEOUT = Duration.seconds(60)

export const PAGE_RELOAD_INTERVAL = Duration.seconds(1)

/** The UI waits for the backend first, through a cold start. */
export const FIRST_FRAME_TIMEOUT = Duration.seconds(60)

/** The size of the frames the server renders (RenderConfig). */
export const FRAME_SIZE = { width: 640, height: 480 } as const

/** The page's bundle, which the server only serves once the UI is built into the image. */
export const BUNDLE_SCRIPT = "script[src*='/assets/']"
