export async function parseResumeFile(
  file: File
): Promise<{ text: string; fileName: string }> {
  const fileName = file.name;
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";

  if (ext !== "pdf" && file.type !== "application/pdf") {
    throw new Error("Only PDF files are supported. Please upload a PDF resume.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const pdfParse = (await import("pdf-parse")).default;
  const data = await pdfParse(buffer);
  const cleaned = data.text.replace(/\s+/g, " ").trim();

  if (!cleaned || cleaned.length < 50) {
    throw new Error(
      "Could not extract enough text from your PDF. Try a text-based PDF (not a scanned image)."
    );
  }

  return { text: cleaned, fileName };
}
