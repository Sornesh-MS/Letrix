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
    return generateFallbackCoverLetter(resumeText, jobDescription);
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

function generateFallbackCoverLetter(
  resumeText: string,
  jobDescription: string
): string {
  const resumeSnippet = resumeText.slice(0, 300).trim();
  const jdKeywords = extractKeywords(jobDescription).slice(0, 8).join(", ");

  return `Dear Hiring Manager,

I am writing to express my strong interest in the position described in your job posting. With a background that aligns closely with your requirements, I am confident in my ability to contribute meaningfully to your team.

My professional experience includes skills and accomplishments relevant to this role. ${resumeSnippet}${resumeText.length > 300 ? "..." : ""}

I am particularly drawn to this opportunity because it calls for expertise in areas where I have demonstrated success, including ${jdKeywords || "the core competencies outlined in your posting"}. I am eager to bring my track record of delivering results to your organization.

Thank you for considering my application. I welcome the opportunity to discuss how my experience and skills can support your team's goals.

Sincerely,
[Your Name]

---
Note: This is a template cover letter generated without an AI API key. Set GEMINI_API_KEY in your .env file for fully personalized, AI-crafted results.`;
}

function extractKeywords(text: string): string[] {
  const stopWords = new Set([
    "the", "and", "for", "with", "that", "this", "will", "have", "from",
    "your", "our", "are", "you", "all", "can", "been", "their", "they",
  ]);

  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 4 && !stopWords.has(w));

  const freq = new Map<string, number>();
  for (const w of words) freq.set(w, (freq.get(w) ?? 0) + 1);

  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([word]) => word);
}
