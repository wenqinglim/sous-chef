/**
 * Builds links to the GitHub issue forms in `.github/ISSUE_TEMPLATE/`.
 *
 * GitHub issue forms prefill any field whose `id` matches a query parameter,
 * so `?template=bug-report.yml&page-url=…` opens the bug form with the page
 * the user was on already filled in. Both templates declare a `page-url`
 * input — keep the ids here and in the YAML in step.
 */

export const GITHUB_REPO_URL = "https://github.com/wenqinglim/sous-chef";

export type ReportKind = "bug" | "idea";

export const ISSUE_TEMPLATES: Record<ReportKind, string> = {
  bug: "bug-report.yml",
  idea: "claude-task.yml",
};

/** Field id shared by both issue forms. */
export const PAGE_URL_FIELD = "page-url";

/** GitHub rejects very long URLs; a page link never needs to be this long. */
const MAX_PAGE_URL_LENGTH = 500;

/** Only prefill real http(s) page links — never javascript:, data:, etc. */
export function sanitizePageUrl(pageUrl: string | null | undefined): string | null {
  if (!pageUrl) return null;
  let parsed: URL;
  try {
    parsed = new URL(pageUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  // Drop the fragment: it's client-only state and just adds noise.
  parsed.hash = "";
  const clean = parsed.toString();
  return clean.length > MAX_PAGE_URL_LENGTH ? null : clean;
}

export function buildNewIssueUrl(kind: ReportKind, pageUrl?: string | null): string {
  const url = new URL(`${GITHUB_REPO_URL}/issues/new`);
  url.searchParams.set("template", ISSUE_TEMPLATES[kind]);
  const page = sanitizePageUrl(pageUrl);
  if (page) url.searchParams.set(PAGE_URL_FIELD, page);
  return url.toString();
}
