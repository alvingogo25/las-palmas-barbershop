import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const apiDir = path.join(root, "src", "app", "api");
const backupDir = path.join(root, ".pages-tmp-api");
const outDir = path.join(root, "out");

let movedApi = false;

try {
  if (fs.existsSync(apiDir)) {
    fs.rmSync(backupDir, { recursive: true, force: true });
    fs.renameSync(apiDir, backupDir);
    movedApi = true;
  }

  // Clear .next types referencing removed API routes before static export
  fs.rmSync(path.join(root, ".next"), { recursive: true, force: true });

  execSync("./node_modules/.bin/next build --webpack", {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      GITHUB_PAGES: "true",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  });

  if (fs.existsSync(outDir)) {
    fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
  }
} finally {
  if (movedApi && fs.existsSync(backupDir)) {
    fs.renameSync(backupDir, apiDir);
  }
}
