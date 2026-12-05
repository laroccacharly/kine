import { HttpApi, HttpApiEndpoint, HttpApiGroup } from "effect/http-api"

import { ArmState, Health, JointMotionConfig, TargetCommand, TargetUpdate } from "./arm.ts"

/** The backend's HTTP API, reached through the Worker, which answers /api/health with a 503 while it boots. */
export class KineApi extends HttpApi.make("kine").add(
  HttpApiGroup.make("arm").add(
    HttpApiEndpoint.get("health", "/api/health", { success: Health }),
    HttpApiEndpoint.get("state", "/api/arm", { success: ArmState }),
    HttpApiEndpoint.put("setTarget", "/api/arm/target", { payload: TargetCommand, success: TargetUpdate }),
    HttpApiEndpoint.put("setMotionConfig", "/api/arm/motion-config", { payload: JointMotionConfig, success: ArmState }),
  ),
) {}
