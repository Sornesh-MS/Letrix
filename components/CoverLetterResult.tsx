"use client";

import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FileText,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  copyToClipboard,
  downloadCoverLetter,
  type ExportFormat,
} from "@/lib/exportCoverLetter";

interface CoverLetterResultProps {
  coverLetter: string;
}

const DOWNLOAD_OPTIONS: { format: ExportFormat; label: string }[] = [
  { format: "txt", label: "Text (.txt)" },
  { format: "pdf", label: "PDF (.pdf)" },
  { format: "docx", label: "Word (.docx)" },
];

export function CoverLetterResult({ coverLetter }: CoverLetterResultProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [downloading, setDownloading] = useState<ExportFormat | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDownloadOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleCopy() {
    setCopyError(false);
    const success = await copyToClipboard(coverLetter);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      setCopyError(true);
      setTimeout(() => setCopyError(false), 3000);
    }
  }

  async function handleDownload(format: ExportFormat) {
    setDownloadOpen(false);
    setDownloading(format);
    try {
      await downloadCoverLetter(coverLetter, format);
    } catch {
      /* user may cancel; no-op */
    } finally {
      setDownloading(null);
    }
  }

  return (
    <section className="flex flex-col gap-4" aria-live="polite">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-100 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Your ATS Cover Letter
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Keyword-optimized for applicant tracking systems
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition hover:border-brand-300 hover:text-brand-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-brand-700 dark:hover:text-brand-400"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                Copied
              </>
            ) : copyError ? (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy failed
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setDownloadOpen((open) => !open)}
              disabled={downloading !== null}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition hover:border-brand-300 hover:text-brand-600 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-brand-700 dark:hover:text-brand-400"
              aria-expanded={downloadOpen}
              aria-haspopup="menu"
            >
              <Download className="h-3.5 w-3.5" />
              {downloading ? `Saving .${downloading}…` : "Download"}
              <ChevronDown className="h-3 w-3 opacity-60" />
            </button>

            {downloadOpen && (
              <div
                role="menu"
                className="absolute right-0 z-20 mt-1 min-w-[160px] overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
              >
                {DOWNLOAD_OPTIONS.map(({ format, label }) => (
                  <button
                    key={format}
                    type="button"
                    role="menuitem"
                    onClick={() => handleDownload(format)}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-zinc-700 transition hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0 opacity-60" />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="glass max-h-[520px] overflow-y-auto rounded-2xl px-6 py-5">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
          {coverLetter}
        </pre>
      </div>
    </section>
  );
}
