import { Context, Layer } from "effect"
import { HttpClient, HttpClientRequest } from "effect/http"
import { HttpApiClient } from "effect/http-api"

import { KineApi } from "./api.ts"

export class KineClient extends Context.Service<KineClient, HttpApiClient.ForApi<typeof KineApi>>()(
  "kine/shared/client/KineClient",
) {
  static readonly layer = (baseUrl: string) =>
    Layer.effect(
      KineClient,
      HttpApiClient.make(KineApi, {
        transformClient: HttpClient.mapRequest(HttpClientRequest.prependUrl(baseUrl)),
      }),
    )
}
