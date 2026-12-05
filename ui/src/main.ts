import { BrowserHost } from "effect/ui/html"
import { Effect, Layer } from "effect"
import { FetchHttpClient } from "effect/http"

import { App } from "./components/app/app.ts"
import { appRoot } from "./root.ts"

const Main = BrowserHost.mount(App, {}, appRoot())

// The browser entry point, where the app runs once.
// oxlint-disable-next-line ts-lint/no-run-promise
Layer.launch(Main.pipe(Layer.provide(FetchHttpClient.layer))).pipe(Effect.runFork)
