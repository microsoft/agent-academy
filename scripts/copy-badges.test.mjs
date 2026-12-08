import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

async function fixture(t, missionMarkdown) {
  const root = await mkdtemp(path.join(os.tmpdir(), "academy-badges-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, "scripts"));
  const mission = path.join(root, "docs/special-ops/example");
  await mkdir(path.join(mission, "assets"), { recursive: true });
  await writeFile(path.join(mission, "index.md"), missionMarkdown);
  await writeFile(path.join(mission, "assets/badge.png"), "mission badge");
  for (const script of ["copy-badges.mjs", "safe-frontmatter.mjs"]) {
    await writeFile(path.join(root, "scripts", script), await readFile(new URL(`./${script}`, import.meta.url)));
  }
  await symlink(fileURLToPath(new URL("../node_modules", import.meta.url)),
    path.join(root, "node_modules"), "junction");
  return {
    root,
    images: path.join(root, "docs/public/images"),
    run: () => spawnSync(process.execPath, [path.join(root, "scripts/copy-badges.mjs")], { encoding: "utf8" }),
  };
}

test("copies YAML mission badges and course badges without duplicating destinations", async (t) => {
  const { root, images, run } = await fixture(t,
    ["---", 'badge: "./assets/badge.png"', "---", "# Example"].join("\n"));
  await writeFile(path.join(root, "docs/index.md"), [
    "![Mission](./special-ops/example/assets/badge.png)",
    "![Course](./mcs-agent-academy-example-badge.png)",
    "![Duplicate course](./mcs-agent-academy-example-badge.png)",
  ].join("\n"));
  await writeFile(path.join(root, "docs/mcs-agent-academy-example-badge.png"), "course badge");

  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(await readFile(path.join(images, "badge.png"), "utf8"), "mission badge");
  assert.equal(await readFile(path.join(images, "mcs-agent-academy-example-badge.png"), "utf8"), "course badge");
  assert.match(result.stdout, /Done - 2 badge image\(s\)/);
});

test("fails without copying a badge when mission frontmatter is not YAML", async (t) => {
  const { images, run } = await fixture(t,
    ["---js", '{ "badge": "./assets/badge.png" }', "---", "# Example"].join("\n"));

  const result = run();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /only YAML is allowed/);
  assert.deepEqual(await readdir(images), []);
});
