// Runs after `vite build --config vite.config.firebase.ts`.
// Guarantees dist/client/index.html exists and is a real app shell, so a deploy
// can never leave Firebase's default "Welcome" page in place.
import { copyFileSync, existsSync, readFileSync } from "node:fs";

const dir = "dist/client";
const index = `${dir}/index.html`;
const shell = `${dir}/_shell.html`;

if (!existsSync(index) && existsSync(shell)) {
  copyFileSync(shell, index);
  console.log("verify-static-build: copied _shell.html -> index.html");
}

if (!existsSync(index)) {
  console.error(`verify-static-build: ${index} was not produced. Do not deploy.`);
  process.exit(1);
}

const html = readFileSync(index, "utf8");
if (!/<script[^>]+src=/.test(html)) {
  console.error("verify-static-build: index.html has no script tags, it is not an app shell.");
  process.exit(1);
}
console.log(`verify-static-build: OK (${index}, ${html.length} bytes)`);
