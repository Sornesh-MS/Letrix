import { GoogleGenerativeAI } from "@google/generative-ai";

const SYSTEM_PROMPT = `You are an expert career coach and ATS (Applicant Tracking System) specialist. Your task is to write a professional, ATS-friendly cover letter.

Rules for ATS optimization:
- Use plain text only — no markdown, bullets, tables, or special characters
- Mirror keywords and phrases from the job description naturally
- Use standard section structure: greeting, opening paragraph, 2-3 body paragraphs, closing
- Quantify achievements from the resume where possible
- Keep tone professional, confident, and specific — never generic or fluffy
- Length: 250-400 words
- Do NOT invent experience, skills, or credentials not present in the resume
- Address the hiring manager generically if no name is provided (e.g., "Dear Hiring Manager")
- Output ONLY the cover letter text — no preamble, labels, or commentary`;

/** Models with free-tier access on Google AI Studio (May 2026). */
const DEFAULT_MODELS = ["gemini-2.5-flash-lite", "gemini-2.5-flash"];

function getModelsToTry(): string[] {
  const preferred = process.env.GEMINI_MODEL?.trim();
  if (preferred) {
    return [preferred, ...DEFAULT_MODELS.filter((m) => m !== preferred)];
  }
  return DEFAULT_MODELS;
}

function getErrorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isQuotaError(error: unknown): boolean {
  const message = getErrorText(error).toLowerCase();
  return message.includes("429") || message.includes("quota");
}

function isModelUnavailableError(error: unknown): boolean {
  const message = getErrorText(error).toLowerCase();
  return (
    message.includes("404") ||
    message.includes("not found") ||
    message.includes("not supported") ||
    message.includes("no longer available")
  );
}

function shouldTryNextModel(error: unknown): boolean {
  return isQuotaError(error) || isModelUnavailableError(error);
}

function formatGeminiError(error: unknown): string {
  const message = getErrorText(error);

  if (isQuotaError(error)) {
    const retryMatch = message.match(/retry in (\d+(?:\.\d+)?)s/i);
    const waitHint = retryMatch
      ? ` Try again in about ${Math.ceil(parseFloat(retryMatch[1]))} seconds.`
      : " Wait a minute and try again.";
    return `Gemini API quota exceeded.${waitHint} Create a new key at https://aistudio.google.com/apikey or enable billing.`;
  }

  if (message.includes("API key not valid") || message.includes("403")) {
    return "Invalid Gemini API key. Check GEMINI_API_KEY in your .env file.";
  }

  const statusMatch = message.match(/\[\d+\s+[^\]]+\]\s*([^[{]+)/);
  if (statusMatch?.[1]?.trim()) {
    return statusMatch[1].trim().slice(0, 280);
  }

  const cleaned = message
    .replace(/^\[GoogleGenerativeAI Error\]:\s*/i, "")
    .replace(/Error fetching from https?:\/\/[^\s]+:\s*/i, "")
    .trim();

  return cleaned.slice(0, 280) || "AI generation failed. Please try again.";
}

async function generateWithModel(
  genAI: GoogleGenerativeAI,
  modelName: string,
  resumeText: string,
  jobDescription: string
): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: SYSTEM_PROMPT,
  });

  const result = await model.generateContent(
    `RESUME:\n${resumeText.slice(0, 4000)}\n\nJOB DESCRIPTION:\n${jobDescription.slice(0, 2000)}\n\nWrite an ATS-optimized cover letter based on the resume and job description above.`
  );

  const text = result.response.text()?.trim();
  if (!text) {
    throw new Error("AI returned an empty response.");
  }
  return text;
}

export async function generateCoverLetter(
  resumeText: string,
  jobDescription: string
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error("Set GEMINI_API_KEY in the deployment environment to generate a cover letter.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const models = getModelsToTry();
  const errors: string[] = [];

  for (const modelName of models) {
    try {
      const letter = await generateWithModel(
        genAI,
        modelName,
        resumeText,
        jobDescription
      );
      return letter;
    } catch (error) {
      const detail = `[${modelName}] ${formatGeminiError(error)}`;
      errors.push(detail);
      console.warn(`[gemini] ${detail}`);

      if (!shouldTryNextModel(error)) {
        throw new Error(formatGeminiError(error));
      }
    }
  }

  throw new Error(
    errors.length > 0
      ? errors[errors.length - 1].replace(/^\[[^\]]+\]\s*/, "")
      : "All Gemini models failed. Check your API key and quota."
  );
}
