import { Mount } from "effect/ui"
import { Effect, FiberSet, Option, Queue, Schema, Stream } from "effect"

import { SIGNALING_PATH, STUN_SERVER } from "../constants.ts"
import { VideoPlayRefusedError } from "../errors.ts"

/** What the feed reports: its first frame track, and clicks on the picture as pixels of the rendered frame. */
export type FeedEvent =
  | { readonly _tag: "Live" }
  | { readonly _tag: "Clicked"; readonly x_px: number; readonly y_px: number }

// The signaling messages, as python/src/kine/signaling.py reads and writes them.
const Offer = Schema.fromJsonString(Schema.Struct({ type: Schema.Literal("offer"), sdp: Schema.String }))
const decodeOffer = Schema.decodeUnknownOption(Offer)

const Outgoing = Schema.fromJsonString(
  Schema.Union([
    Schema.Struct({ type: Schema.Literal("answer"), sdp: Schema.String }),
    Schema.Struct({
      type: Schema.Literal("ice"),
      candidate: Schema.Struct({
        candidate: Schema.String,
        sdpMid: Schema.NullOr(Schema.String),
        sdpMLineIndex: Schema.NullOr(Schema.Finite),
      }),
    }),
  ]),
)
const encodeOutgoing = Schema.encodeSync(Outgoing)

const socketProtocol = () => {
  if (globalThis.location.protocol === "https:") {
    return "wss:"
  }
  return "ws:"
}

const signalingUrl = () => `${socketProtocol()}//${globalThis.location.host}${SIGNALING_PATH}`

// The frame is letterboxed in the element (object-fit: contain), so the click is mapped through the drawn area.
const framePixelOf = (event: MouseEvent, video: HTMLVideoElement): Option.Option<FeedEvent> => {
  if (video.videoWidth === 0 || video.videoHeight === 0) {
    return Option.none()
  }
  const rect = video.getBoundingClientRect()
  const scale = Math.min(rect.width / video.videoWidth, rect.height / video.videoHeight)
  const originX = rect.left + (rect.width - video.videoWidth * scale) / 2
  const originY = rect.top + (rect.height - video.videoHeight * scale) / 2
  const x_px = (event.clientX - originX) / scale
  const y_px = (event.clientY - originY) / scale
  if (x_px < 0 || y_px < 0 || x_px > video.videoWidth || y_px > video.videoHeight) {
    return Option.none()
  }
  return Option.some({ _tag: "Clicked", x_px, y_px })
}

const send = (ws: WebSocket, message: typeof Outgoing.Type) => {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(encodeOutgoing(message))
  }
}

// oxlint-disable ts-lint/no-try-promise -- RTCPeerConnection and the video element have no Effect-native API
const answerOffer = Effect.fn("ui.armFeed.answerOffer")(function* (
  pc: RTCPeerConnection,
  ws: WebSocket,
  sdp: string,
): Effect.fn.Return<void> {
  yield* Effect.promise(() => pc.setRemoteDescription({ type: "offer", sdp }))
  const answer = yield* Effect.promise(() => pc.createAnswer())
  yield* Effect.promise(() => pc.setLocalDescription(answer))
  send(ws, { type: "answer", sdp: pc.localDescription?.sdp ?? answer.sdp ?? "" })
})

// A refused autoplay leaves the player paused; the feed still counts as live.
const play = (video: HTMLVideoElement) =>
  Effect.tryPromise({ try: () => video.play(), catch: (cause) => new VideoPlayRefusedError({ cause }) }).pipe(Effect.ignore)
// oxlint-enable ts-lint/no-try-promise

/**
 * Receives the arm's WebRTC video into the element for as long as it is rendered: the backend offers over the
 * signaling WebSocket, the page answers, and the frames flow browser <-> backend directly.
 */
export const ArmFeed = Mount.makeStream("ArmFeed", {}, (video: HTMLVideoElement) =>
  Stream.callback<FeedEvent>((queue) =>
    Effect.gen(function* () {
      const run = yield* FiberSet.makeRuntime<never, void, never>()
      const pc = yield* Effect.acquireRelease(
        Effect.sync(() => new RTCPeerConnection({ iceServers: [{ urls: STUN_SERVER }] })),
        (connection) => Effect.sync(() => connection.close()),
      )
      const ws = yield* Effect.acquireRelease(
        Effect.sync(() => new WebSocket(signalingUrl())),
        (socket) => Effect.sync(() => socket.close()),
      )
      yield* Effect.addFinalizer(() => Effect.sync(() => { video.srcObject = null }))
      pc.addTransceiver("video", { direction: "recvonly" })
      pc.ontrack = (event) => {
        video.muted = true
        video.srcObject = event.streams[0] ?? new MediaStream([event.track])
        run(play(video))
        Queue.offerUnsafe(queue, { _tag: "Live" })
      }
      pc.onicecandidate = (event) => {
        if (event.candidate !== null) {
          const { candidate, sdpMid, sdpMLineIndex } = event.candidate
          send(ws, { type: "ice", candidate: { candidate, sdpMid, sdpMLineIndex } })
        }
      }
      ws.onmessage = (event) => {
        Option.map(decodeOffer(event.data), (offer) => run(answerOffer(pc, ws, offer.sdp)))
      }
      const onClick = (event: MouseEvent) => {
        Option.map(framePixelOf(event, video), (pixel) => Queue.offerUnsafe(queue, pixel))
      }
      yield* Effect.acquireRelease(
        Effect.sync(() => video.addEventListener("click", onClick)),
        () => Effect.sync(() => video.removeEventListener("click", onClick)),
      )
    }),
  ),
)
