import assert from "node:assert/strict";
import test from "node:test";
import { parseFrontmatter } from "./safe-frontmatter.mjs";

test("parses YAML frontmatter and returns the Markdown body", () => {
  for (const [opening, newline] of [["---", "\n"], ["---", "\r\n"], ["---yaml", "\n"], ["\uFEFF---", "\n"]]) {
    const { data, content } = parseFrontmatter(
      [opening, 'badge: "./assets/badge.png"', "difficulty: 2", "tags: [example]", "---", "# Example"].join(newline),
    );
    assert.deepEqual(data, { badge: "./assets/badge.png", difficulty: 2, tags: ["example"] });
    assert.equal(content, "# Example");
  }
});

test("returns empty data for Markdown without or with empty frontmatter", () => {
  assert.deepEqual(parseFrontmatter("# Example"), { data: {}, content: "# Example" });
  assert.deepEqual(parseFrontmatter("---\n---\n# Example"), { data: {}, content: "# Example" });
});

test("rejects non-YAML frontmatter languages", () => {
  for (const language of ["js", "javascript", "JavaScript", "json", "coffee"]) {
    assert.throws(
      () => parseFrontmatter(`---${language}\n{ "badge": "./assets/badge.png" }\n---\n# Example`),
      /only YAML is allowed/,
    );
  }
});

test("rejects YAML JavaScript tags", () => {
  for (const tag of ["!!js/function 'function () {}'", "!!js/regexp /example/", "!!js/undefined ''"]) {
    assert.throws(() => parseFrontmatter(`---\nbadge: ${tag}\n---\n# Example`), /unknown tag/);
  }
});
