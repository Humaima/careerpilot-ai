
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Configure the PDF.js worker for Vite.
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export async function extractTextFromPDF(file: File): Promise<string> {
  if (file.type !== "application/pdf") {
    throw new Error("Please upload a PDF file.");
  }

  const MAX_SIZE = 5 * 1024 * 1024;

  if (file.size > MAX_SIZE) {
    throw new Error("Your CV must be smaller than 5 MB.");
  }

  if (file.size === 0) {
    throw new Error("The uploaded file is empty.");
  }

  const buffer = await file.arrayBuffer();

  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
  }).promise;

  if (pdf.numPages > 15) {
    throw new Error("Please upload a CV containing no more than 15 pages.");
  }

  const pageTexts: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();

    const pageText = content.items
      .filter((item) => "str" in item)
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");

    pageTexts.push(pageText);
  }

  const extractedText = pageTexts.join("\n\n").trim();

  if (extractedText.length < 50) {
    throw new Error(
      "Very little text was found. This may be a scanned CV. Please use a text-based PDF."
    );
  }

  return extractedText;
}
