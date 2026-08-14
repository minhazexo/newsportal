// Rewrites DATABASE_URL in .env.local to route through Supabase's session pooler
// (the direct db.<ref>.supabase.co endpoint is IPv6-only). Password is preserved
// and never printed.
import { readFileSync, writeFileSync } from "node:fs";

const path = ".env.local";
const content = readFileSync(path, "utf8");

const lineRe = /^(DATABASE_URL)\s*=\s*(.*)$/m;
const m = content.match(lineRe);
if (!m) {
  console.error("DATABASE_URL not found in .env.local");
  process.exit(1);
}

let url = m[2].trim();
if (
  (url.startsWith('"') && url.endsWith('"')) ||
  (url.startsWith("'") && url.endsWith("'"))
) {
  url = url.slice(1, -1);
}

const ref = "dqtzazyuknizucbgsyxx";
const oldHost = `db.${ref}.supabase.co:5432`;
const newHost = "aws-0-ap-northeast-2.pooler.supabase.com:5432";

if (!url.includes(oldHost)) {
  console.error("Unexpected DATABASE_URL shape — aborting, nothing written.");
  process.exit(1);
}

let newUrl = url
  .replace(/^postgresql:\/\/postgres:/, `postgresql://postgres.${ref}:`)
  .replace(oldHost, newHost);

if (!newUrl.includes("?")) {
  newUrl += "?pgbouncer=true&connection_limit=1";
}

const next = content.replace(lineRe, `DATABASE_URL="${newUrl}"`);
writeFileSync(path, next);
console.log("DATABASE_URL updated to session pooler (pgbouncer=true).");
