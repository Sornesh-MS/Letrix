# Letrix

Letrix generates a personalized, ATS-friendly cover letter from a PDF resume and a job description.

## Features

- Extract text from a text-based PDF resume.
- Generate a tailored cover letter with Google Gemini.
- Copy or export the result as TXT, PDF, or DOCX.
- Responsive interface with light and dark themes.

## Run locally

Requirements: Node.js 18 or newer and a Gemini API key.

```powershell
npm install
Copy-Item .env.example .env.local
```

Set `GEMINI_API_KEY` in `.env.local`, then start the app:

```powershell
npm run dev
```

Open `http://localhost:3000`.

## Deploy on Vercel

1. Push the Letrix folder to a GitHub repository and import it into Vercel.
2. Keep the project root set to this folder.
3. Add `GEMINI_API_KEY` in **Project Settings → Environment Variables**. Optionally add `GEMINI_MODEL`.
4. Deploy. The API key must be configured for production generation; requests fail clearly if it is missing.

The resume upload limit is 4 MB to stay within common serverless request-body limits. Resumes must contain selectable text; scanned PDFs are not OCR-processed.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Google AI Studio API key |
| `GEMINI_MODEL` | No | Preferred Gemini model; defaults to `gemini-2.5-flash-lite` |

## How it works

The Next.js API route validates the uploaded PDF and job-description length, extracts resume text with `pdf-parse`, and sends the relevant text to Gemini. The returned letter is shown in the browser and can be copied or exported.

## Project structure

- `app/page.tsx` — main interface
- `app/api/generate/route.ts` — validated generation endpoint
- `lib/generateCoverLetter.ts` — Gemini integration
- `lib/parseResume.ts` — PDF text extraction
- `components/` — upload, input, result, export, and theme UI
