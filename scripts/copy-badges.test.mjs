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
    mission,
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

test("copies normalized shared badge paths and symlinks contained in docs", async (t) => {
  for (const badge of ["../shared/../shared/badge.png", "./assets/linked.png", "./linked/badge.png"]) {
    await t.test(badge, async (t) => {
      const { mission, images, run } = await fixture(t,
        ["---", `badge: ${JSON.stringify(badge)}`, "---"].join("\n"));
      await mkdir(path.join(mission, "../shared"));
      await writeFile(path.join(mission, "../shared/badge.png"), "shared badge");
      await symlink(path.join(mission, "../shared/badge.png"), path.join(mission, "assets/linked.png"));
      await symlink(path.join(mission, "../shared"), path.join(mission, "linked"), "junction");

      const result = run();
      assert.equal(result.status, 0, result.stderr);
      assert.equal(await readFile(path.join(images, path.basename(badge)), "utf8"), "shared badge");
      assert.match(result.stdout, /Done - 1 badge image\(s\)/);
    });
  }
});

test("rejects mission badge paths that escape docs before copying", async (t) => {
  const cases = {
    traversal: () => "../../../outside/badge.png",
    absolute: (root) => path.join(root, "outside/badge.png"),
    "sibling prefix": () => "../../../docs-other/badge.png",
    "file symlink": () => "./assets/outside.png",
    "directory symlink": () => "./outside/badge.png",
    "missing outside path": () => "../../../outside/missing.png",
  };
  for (const [name, badgePath] of Object.entries(cases)) {
    await t.test(name, async (t) => {
      const { root, mission, images, run } = await fixture(t, "# Example");
      await mkdir(path.join(root, "outside"));
      await writeFile(path.join(root, "outside/badge.png"), "outside fixture");
      await mkdir(path.join(root, "docs-other"));
      await writeFile(path.join(root, "docs-other/badge.png"), "sibling fixture");
      await symlink(path.join(root, "outside/badge.png"), path.join(mission, "assets/outside.png"));
      await symlink(path.join(root, "outside"), path.join(mission, "outside"), "junction");
      await writeFile(path.join(mission, "index.md"),
        ["---", `badge: ${JSON.stringify(badgePath(root))}`, "---"].join("\n"));

      const result = run();
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /Badge source must stay within docs/);
      assert.deepEqual(await readdir(images), []);
    });
  }
});

test("rejects course badge paths that escape docs before copying", async (t) => {
  const filename = "mcs-agent-academy-example-badge.png";
  const cases = {
    traversal: () => `../outside/${filename}`,
    absolute: (root) => path.join(root, "outside", filename),
    "file symlink": () => `./${filename}`,
    "directory symlink": () => `./outside/${filename}`,
  };
  for (const [name, badgePath] of Object.entries(cases)) {
    await t.test(name, async (t) => {
      const { root, images, run } = await fixture(t, "# Example");
      await mkdir(path.join(root, "outside"));
      await writeFile(path.join(root, "outside", filename), "outside fixture");
      await symlink(path.join(root, "outside", filename), path.join(root, "docs", filename));
      await symlink(path.join(root, "outside"), path.join(root, "docs/outside"), "junction");
      await writeFile(path.join(root, "docs/index.md"), `![Course](${badgePath(root)})`);

      const result = run();
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /Badge source must stay within docs/);
      assert.deepEqual(await readdir(images), []);
    });
  }
});
