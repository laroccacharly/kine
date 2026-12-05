import { ALCHEMY_DEV } from "alchemy"
import { Config, Effect, Option, String } from "effect"

const isCustomHost = (host: string) => host !== "localhost" && host !== "127.0.0.1" && !String.endsWith(".workers.dev")(host)

/**
 * The custom domain from KINE_URL (e.g. https://kine.laroccadev.com), attached to the Worker on deploy. None under
 * `alchemy dev`, nor when KINE_URL is unset or names a host Cloudflare serves without one.
 */
export const customDomain = Effect.gen(function* customDomain() {
  if (yield* ALCHEMY_DEV) {
    return {}
  }
  const kineUrl = yield* Config.option(Config.String("KINE_URL"))
  const host = Option.filter(Option.map(kineUrl, (url) => new URL(url).hostname), isCustomHost)
  return Option.match(host, { onNone: () => ({}), onSome: (domain) => ({ domain }) })
})
