import { spawnSync } from "node:child_process";
import { readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { PUBLIC_BUILD_VARIABLES } from "./build-env.mjs";

const configuration = JSON.parse(readFileSync("wrangler.json", "utf8"));
const publicBuildEnvironment = Object.fromEntries(
  PUBLIC_BUILD_VARIABLES.filter((name) => process.env[name]).map((name) => [
    name,
    process.env[name],
  ]),
);
configuration.containers[0].image_vars = {
  ...publicBuildEnvironment,
  NEXT_PUBLIC_SITE_URL: "https://byimperiodog.com.br",
};

// The config stays in the repository root so the Docker context and module paths resolve.
const configPath = `.cloudflare-build-${process.pid}.json`;
writeFileSync(configPath, JSON.stringify(configuration), { flag: "wx", mode: 0o600 });

try {
  const result = spawnSync(
    "npx",
    ["--yes", "wrangler@4.169.1", "deploy", "--config", configPath, ...process.argv.slice(2)],
    { stdio: "inherit" },
  );
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  unlinkSync(configPath);
}
