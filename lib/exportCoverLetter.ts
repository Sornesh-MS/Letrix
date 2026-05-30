import { Document, Packer, Paragraph, TextRun } from "docx";
import { jsPDF } from "jspdf";

export type ExportFormat = "txt" | "pdf" | "docx";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* fall through to legacy copy */
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.width = "2em";
  textarea.style.height = "2em";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let success = false;
  try {
    success = document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }

  return success;
}

export function downloadAsTxt(content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  downloadBlob(blob, "cover-letter.txt");
}

export function downloadAsPdf(content: string) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 20;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const maxWidth = pageWidth - margin * 2;
  const lines = pdf.splitTextToSize(content, maxWidth);
  const lineHeight = 7;
  const pageHeight = pdf.internal.pageSize.getHeight();
  let y = margin;

  for (const line of lines) {
    if (y + lineHeight > pageHeight - margin) {
      pdf.addPage();
      y = margin;
    }
    pdf.text(line, margin, y);
    y += lineHeight;
  }

  pdf.save("cover-letter.pdf");
}

export async function downloadAsDocx(content: string) {
  const paragraphs = content.split(/\n/).map(
    (line) =>
      new Paragraph({
        children: [new TextRun(line || " ")],
        spacing: { after: 120 },
      })
  );

  const doc = new Document({
    sections: [{ children: paragraphs }],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, "cover-letter.docx");
}

export async function downloadCoverLetter(
  content: string,
  format: ExportFormat
) {
  switch (format) {
    case "txt":
      downloadAsTxt(content);
      break;
    case "pdf":
      downloadAsPdf(content);
      break;
    case "docx":
      await downloadAsDocx(content);
      break;
  }
}
