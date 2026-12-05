import * as Deploy from "effect-lib/deploy"

/** Where the deployment under test is served: KINE_URL from the environment, else the vault, then the OS keyring. */
export const KineUrl = Deploy.Cloudflare.workerUrl("KINE_URL")
