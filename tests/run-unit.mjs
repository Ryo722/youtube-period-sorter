// Runs tests/unit.test.mjs against a copy of lib/ whose platform/storage.js is replaced by tests/storage-double.js.
// Usage: node tests/run-unit.mjs
import {spawnSync} from "node:child_process";
import {cp, mkdtemp, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "..");
const work = await mkdtemp(join(tmpdir(), "yt-unit-"));
try {
  await cp(join(repo, "lib"), join(work, "lib"), {recursive: true});
  await cp(join(here, "storage-double.js"), join(work, "lib/platform/storage.js"));
  await cp(join(here, "unit.test.mjs"), join(work, "unit.test.mjs"));
  const r = spawnSync(process.execPath, ["--test", "unit.test.mjs"], {cwd: work, stdio: "inherit", env: {...process.env, REPO_DIR: repo}});
  process.exitCode = r.status ?? 1;
} finally {
  await rm(work, {recursive: true, force: true});
}
