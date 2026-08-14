// Loads .env.local into the environment, then runs a command.
// Usage: node scripts/with-env.mjs <command> [args...]
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";

const lines = readFileSync(".env.local", "utf8").split("\n");
for (const line of lines) {
  const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
  if (!m) continue;
  let value = m[2].trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  if (!(m[1] in process.env)) process.env[m[1]] = value;
}

const [cmd, ...args] = process.argv.slice(2);
const child = spawn(cmd, args, { stdio: "inherit", env: process.env });
child.on("exit", (code) => process.exit(code ?? 1));
