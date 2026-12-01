import { NextRequest, NextResponse } from "next/server";
import { generateCoverLetter } from "@/lib/generateCoverLetter";
import { parseResumeFile } from "@/lib/parseResume";
import { MAX_RESUME_BYTES } from "@/lib/fileLimits";
import { countWords, MAX_WORDS } from "@/lib/wordLimit";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const resume = formData.get("resume");
    const jobDescription = formData.get("jobDescription");

    if (!(resume instanceof File)) {
      return NextResponse.json(
        { error: "Please upload your resume." },
        { status: 400 }
      );
    }

    if (resume.size > MAX_RESUME_BYTES) {
      return NextResponse.json(
        { error: "Resume PDF must be 4 MB or smaller." },
        { status: 413 }
      );
    }

    const ext = resume.name.split(".").pop()?.toLowerCase();
    if (ext !== "pdf" && resume.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are supported." },
        { status: 400 }
      );
    }

    if (typeof jobDescription !== "string" || !jobDescription.trim()) {
      return NextResponse.json(
        { error: "Please enter the job description." },
        { status: 400 }
      );
    }

    const wordCount = countWords(jobDescription);
    if (wordCount > MAX_WORDS) {
      return NextResponse.json(
        { error: `Job description must be ${MAX_WORDS} words or fewer.` },
        { status: 400 }
      );
    }

    const { text: resumeText } = await parseResumeFile(resume);
    const coverLetter = await generateCoverLetter(resumeText, jobDescription.trim());

    return NextResponse.json({ coverLetter });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong.";
    console.error("[generate]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
