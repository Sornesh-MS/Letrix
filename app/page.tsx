"use client";

import { AlertCircle, Loader2, Wand2 } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { CoverLetterResult } from "@/components/CoverLetterResult";
import { JobDescriptionInput } from "@/components/JobDescriptionInput";
import { LetrixLogo } from "@/components/LetrixLogo";
import { ResumeUpload } from "@/components/ResumeUpload";
import { ThemeToggle } from "@/components/ThemeToggle";
import { countWords } from "@/lib/wordLimit";

export default function HomePage() {
  const [resume, setResume] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [coverLetter, setCoverLetter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const hasResume = resume !== null;
  const hasJobDescription = countWords(jobDescription) > 0;
  const canAnalyze = hasResume && hasJobDescription && !loading;

  const missingFields = useMemo(() => {
    const missing: string[] = [];
    if (!hasResume) missing.push("resume");
    if (!hasJobDescription) missing.push("job description");
    return missing;
  }, [hasResume, hasJobDescription]);

  useEffect(() => {
    if (coverLetter && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [coverLetter]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canAnalyze || !resume) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("resume", resume);
      formData.append("jobDescription", jobDescription);

      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to generate cover letter.");
      }

      setCoverLetter(data.coverLetter);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-900/20" />
        <div className="absolute -right-40 bottom-0 h-[400px] w-[400px] rounded-full bg-violet-200/30 blur-3xl dark:bg-violet-900/15" />
      </div>

      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full shadow-lg shadow-brand-500/25">
            <LetrixLogo size={44} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Letrix
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Cover Letters That Get Seen
            </p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-16">
        <section className="mb-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          Generate Free Cover Letter
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-zinc-600 dark:text-zinc-400">
          Letrix analyzes your resume and the job description to create personalized, ATS-friendly cover letters that match your skills and experience to the job.
          </p>
        </section>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Two columns: PDF left, JD right */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="glass rounded-3xl p-6 shadow-sm">
              <ResumeUpload file={resume} onFileChange={setResume} />
            </div>
            <div className="glass rounded-3xl p-6 shadow-sm">
              <JobDescriptionInput
                value={jobDescription}
                onChange={setJobDescription}
              />
            </div>
          </div>

          {/* Analyze button centered between columns */}
          <div className="flex flex-col items-center gap-3">
            <button
              type="submit"
              disabled={!canAnalyze}
              className="group flex w-full max-w-sm items-center justify-center gap-2 rounded-2xl bg-brand-600 px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:shadow-none dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating your cover letter…
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4 transition group-enabled:group-hover:rotate-12" />
                  Analyze & Generate
                </>
              )}
            </button>

            {!canAnalyze && !loading && missingFields.length > 0 && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Add your{" "}
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  {missingFields.join(" and ")}
                </span>{" "}
                to enable analysis
              </p>
            )}
          </div>

          {error && (
            <div
              className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/50 dark:bg-red-950/30"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
            </div>
          )}

          {/* Output below button; inputs stay visible */}
          {coverLetter && (
            <div ref={resultRef} className="glass rounded-3xl p-6 shadow-sm">
              <CoverLetterResult coverLetter={coverLetter} />
            </div>
          )}
        </form>
      </main>
    </div>
  );
}
