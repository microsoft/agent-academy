import matter from "gray-matter";

const FRONTMATTER_PATTERN =
  /^\uFEFF?---([^\r\n]*)\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/;
const YAML_LANGUAGES = new Set(["", "yaml", "yml"]);

/**
 * Parses YAML frontmatter only. Unlike `matter(raw)`, this never lets the
 * Markdown select a frontmatter engine (such as `---js`), and uses
 * gray-matter's safe js-yaml schema, which rejects `!!js/*` tags.
 */
export function parseFrontmatter(raw) {
  const match = raw.match(FRONTMATTER_PATTERN);
  if (!match) return { data: {}, content: raw };

  const language = match[1].trim().toLowerCase();
  if (!YAML_LANGUAGES.has(language)) {
    throw new Error(`Unsupported frontmatter language "${match[1].trim()}"; only YAML is allowed.`);
  }

  const data = matter.engines.yaml.parse(match[2] ?? "");
  return {
    data: data !== null && typeof data === "object" ? data : {},
    content: raw.slice(match[0].length),
  };
}
