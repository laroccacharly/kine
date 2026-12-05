import { Html } from "effect/ui/html"

import { AppMessage } from "./messages.ts"
import { AppModel } from "./model.ts"

// The App's shape, which its update and view are typed against.
export const AppDef = Html.component({
  name: "App",
  model: AppModel,
  message: AppMessage,
})
