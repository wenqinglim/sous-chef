"use client";

/**
 * ReportIssueButton — header button that explains, in plain words, how to
 * report a problem or suggest an idea, then opens the matching GitHub issue
 * form with a link to the current page already filled in.
 *
 * Issues filed this way feed the Claude issue → PR workflow
 * (.github/workflows/claude-review.yml); see CONTRIBUTING.md.
 */

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { buildNewIssueUrl, sanitizePageUrl } from "@/lib/report-issue";

export default function ReportIssueButton() {
  const [open, setOpen] = useState(false);
  const [pageUrl, setPageUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Capture the full URL (incl. query) whenever the dialog opens or the route changes.
  useEffect(() => {
    if (open) setPageUrl(sanitizePageUrl(window.location.href));
  }, [open, pathname]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function copyLink() {
    if (!pageUrl || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The link is also shown as text, so the user can copy it by hand.
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Report a problem or suggest an idea"
        title="Report a problem or suggest an idea"
        className="px-2 py-1 text-xs font-medium rounded-lg border border-stone-300 text-stone-600 hover:bg-stone-50 transition-colors whitespace-nowrap"
      >
        🐞<span className="hidden sm:inline"> Report an issue</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-900/40 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-issue-title"
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl p-5 text-sm text-stone-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="report-issue-title" className="text-base font-semibold text-stone-900">
                Spotted a problem or have an idea?
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="-mt-1 -mr-1 px-2 py-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-stone-500">
              Reports go to our project page on GitHub. It takes about two minutes:
            </p>

            <ol className="mt-3 space-y-2 list-decimal pl-5 marker:text-stone-400">
              <li>
                <strong>Sign in to GitHub</strong> — or{" "}
                <a
                  href="https://github.com/signup"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-700 underline"
                >
                  create a free account
                </a>
                .
              </li>
              <li>
                <strong>Pick an option below.</strong> A short form opens with a link to this page
                already filled in.
              </li>
              <li>
                <strong>Say what happened and what you expected.</strong> A screenshot helps a lot —
                paste or attach one in the form.
              </li>
              <li>
                <strong>Tap “Create”.</strong> Claude, our coding assistant, drafts a fix and a
                person checks it before anything changes on the site. GitHub emails you updates.
              </li>
            </ol>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <a
                href={buildNewIssueUrl("bug", pageUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-lg bg-amber-600 text-white text-center font-medium hover:bg-amber-700 transition-colors"
              >
                🐞 Something’s broken
              </a>
              <a
                href={buildNewIssueUrl("idea", pageUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-lg border border-amber-600 text-amber-700 text-center font-medium hover:bg-amber-50 transition-colors"
              >
                💡 Suggest an idea
              </a>
            </div>

            {pageUrl && (
              <div className="mt-4 rounded-lg bg-stone-50 border border-stone-200 p-3">
                <p className="text-xs text-stone-500">Link to this page (already in the form):</p>
                <div className="mt-1 flex items-center gap-2">
                  <code className="flex-1 min-w-0 truncate text-xs text-stone-700">{pageUrl}</code>
                  <button
                    type="button"
                    onClick={copyLink}
                    className="px-2 py-1 text-xs font-medium rounded-lg border border-stone-300 text-stone-600 hover:bg-white whitespace-nowrap"
                  >
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>
            )}

            <p className="mt-3 text-xs text-stone-400">
              Your report is public, so please don’t include passwords or personal details.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
