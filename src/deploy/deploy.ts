// `bun run deploy`: lints, builds the UI, deploys the Worker on the host of KINE_URL with this checkout's commit as
// DEPLOY_VERSION, then waits for KINE_URL/health to answer it. Secrets come from the passkey-auth vault, then the OS
// keyring, where `bun run deploy login` keeps them. The Modal backend deploys on its own: `bun run deploy:backend`.

import * as Deploy from "effect-lib/deploy"

import packageJson from "../../package.json" with { type: "json" }

Deploy.run(
  {
    app: "kine",
    secrets: Deploy.Cloudflare.deploySecrets(),
    verification: Deploy.Cloudflare.workerHealth("KINE_URL"),
    preflight: [["bun", "run", "lint"]],
    build: ["bun", "run", "build:ui"],
  },
  { version: packageJson.version },
)
