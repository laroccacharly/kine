/** How often the UI asks again while the backend boots; the Worker already holds each ask for a while. */
export const BACKEND_RETRY_INTERVAL = "1 second"

/** Where the backend's WebRTC signaling WebSocket is, on the page's own host. */
export const SIGNALING_PATH = "/ws/signaling"

export const STUN_SERVER = "stun:stun.l.google.com:19302"

/** The world target the form shows before the backend has answered. */
export const DEFAULT_TARGET = { x: "2", y: "0" } as const
