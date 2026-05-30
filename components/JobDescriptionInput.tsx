"use client";

import { ChangeEvent } from "react";
import { countWords, MAX_WORDS, truncateToWordLimit } from "@/lib/wordLimit";

interface JobDescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function JobDescriptionInput({
  value,
  onChange,
}: JobDescriptionInputProps) {
  const wordCount = countWords(value);
  const atLimit = wordCount >= MAX_WORDS;
  const nearLimit = wordCount >= MAX_WORDS - 50;

  function handleChange(e: ChangeEvent<HTMLTextAreaElement>) {
    const next = truncateToWordLimit(e.target.value, MAX_WORDS);
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor="job-description"
          className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Job Description
        </label>
        <span
          className={`text-xs tabular-nums ${
            atLimit
              ? "font-medium text-red-500"
              : nearLimit
                ? "text-amber-500"
                : "text-zinc-400"
          }`}
        >
          {wordCount} / {MAX_WORDS} words
        </span>
      </div>

      <textarea
        id="job-description"
        value={value}
        onChange={handleChange}
        placeholder="Paste the job description here — include role requirements, responsibilities, and qualifications for the best results"
        rows={10}
        className="glass w-full resize-none rounded-2xl px-4 py-3 text-sm leading-relaxed text-zinc-800 placeholder:text-zinc-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:text-zinc-200 dark:placeholder:text-zinc-500 dark:focus:border-brand-600"
      />

      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Tip: Include the full JD with required skills and keywords for an
        ATS-optimized cover letter.
      </p>
    </div>
  );
}
