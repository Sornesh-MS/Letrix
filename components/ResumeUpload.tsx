"use client";

import { CheckCircle2, FileText, Upload, X } from "lucide-react";
import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { MAX_RESUME_BYTES } from "@/lib/fileLimits";

const ACCEPTED_TYPE = "application/pdf";
const ACCEPTED_EXTENSION = ".pdf";

interface ResumeUploadProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
}

export function ResumeUpload({ file, onFileChange }: ResumeUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function validateAndSet(selected: File | null) {
    setError(null);
    if (!selected) {
      onFileChange(null);
      return;
    }

    const ext = selected.name.split(".").pop()?.toLowerCase();
    const isPdf = ext === "pdf" || selected.type === ACCEPTED_TYPE;

    if (!isPdf) {
      setError("Only PDF files are allowed.");
      return;
    }

    if (selected.size > MAX_RESUME_BYTES) {
      setError("File must be 4 MB or smaller.");
      return;
    }

    onFileChange(selected);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    validateAndSet(e.dataTransfer.files[0] ?? null);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    validateAndSet(e.target.files?.[0] ?? null);
  }

  function clearFile() {
    onFileChange(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Your Resume
      </label>

      {!file ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 transition ${
            dragOver
              ? "border-brand-500 bg-brand-50/50 dark:bg-brand-950/30"
              : "border-zinc-300 hover:border-brand-400 dark:border-zinc-700 dark:hover:border-brand-600"
          }`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 transition group-hover:scale-105 dark:bg-brand-950 dark:text-brand-400">
            <Upload className="h-6 w-6" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Your resume goes here
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              .pdf (Max size 4 MB)
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_EXTENSION}
            onChange={handleChange}
            className="hidden"
          />
        </div>
      ) : (
        <div className="glass flex items-center gap-3 rounded-2xl px-4 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">
              {file.name}
            </p>
            <p className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              Ready to analyze
            </p>
          </div>
          <button
            type="button"
            onClick={clearFile}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label="Remove file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-500" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
