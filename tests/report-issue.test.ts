import fs from "fs";
import path from "path";
import {
  buildNewIssueUrl,
  sanitizePageUrl,
  GITHUB_REPO_URL,
  ISSUE_TEMPLATES,
  PAGE_URL_FIELD,
} from "@/lib/report-issue";

describe("sanitizePageUrl", () => {
  it("keeps http(s) URLs and drops the fragment", () => {
    expect(sanitizePageUrl("https://example.com/recipes/abc?x=1#steps")).toBe(
      "https://example.com/recipes/abc?x=1"
    );
    expect(sanitizePageUrl("http://localhost:3000/")).toBe("http://localhost:3000/");
  });

  it("rejects empty, malformed, non-http and oversized input", () => {
    expect(sanitizePageUrl(undefined)).toBeNull();
    expect(sanitizePageUrl("")).toBeNull();
    expect(sanitizePageUrl("not a url")).toBeNull();
    expect(sanitizePageUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizePageUrl("data:text/html,hi")).toBeNull();
    expect(sanitizePageUrl(`https://example.com/${"a".repeat(600)}`)).toBeNull();
  });
});

describe("buildNewIssueUrl", () => {
  it("points the bug kind at the bug form with the page prefilled", () => {
    const url = new URL(buildNewIssueUrl("bug", "https://sous.example/recipes/42"));
    expect(`${url.origin}${url.pathname}`).toBe(`${GITHUB_REPO_URL}/issues/new`);
    expect(url.searchParams.get("template")).toBe("bug-report.yml");
    expect(url.searchParams.get(PAGE_URL_FIELD)).toBe("https://sous.example/recipes/42");
  });

  it("points the idea kind at the Claude task form", () => {
    const url = new URL(buildNewIssueUrl("idea", "https://sous.example/grocery-list"));
    expect(url.searchParams.get("template")).toBe("claude-task.yml");
    expect(url.searchParams.get(PAGE_URL_FIELD)).toBe("https://sous.example/grocery-list");
  });

  it("omits the page field when the URL is unusable", () => {
    const url = new URL(buildNewIssueUrl("bug", "javascript:alert(1)"));
    expect(url.searchParams.has(PAGE_URL_FIELD)).toBe(false);
  });
});

// The prefill only works if each template still declares a field with this id.
describe("issue templates stay in step with the UI", () => {
  const dir = path.join(__dirname, "..", ".github", "ISSUE_TEMPLATE");

  it.each(Object.values(ISSUE_TEMPLATES))("%s exists and has a page-url field", (file) => {
    const yaml = fs.readFileSync(path.join(dir, file), "utf8");
    expect(yaml).toMatch(new RegExp(`^\\s*id:\\s*${PAGE_URL_FIELD}\\s*$`, "m"));
  });
});
