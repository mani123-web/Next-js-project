import axios from "axios";
import mammoth from "mammoth";

async function extractPdfText(buffer: Buffer): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfjs = require("pdfjs-dist/legacy/build/pdf.js");

  pdfjs.GlobalWorkerOptions.workerSrc = false;

  console.log(`[file-parser] PDF buffer size: ${buffer.length} bytes`);

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    useWorkerFetch: false,
    isEvalSupported: false,
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  console.log(`[file-parser] PDF loaded, pages: ${pdf.numPages}`);

  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    console.log(`[file-parser] Page ${pageNum} — items: ${content.items.length}`);

    const pageStr = (content.items as Array<{ str?: string }>)
      .map((it) => it?.str ?? "")
      .filter(Boolean)
      .join(" ")
      .trim();

    console.log(`[file-parser] Page ${pageNum} — text preview: "${pageStr.slice(0, 100)}"`);

    if (pageStr) pageTexts.push(pageStr);
  }

  const result = pageTexts.join("\n\n").trim();
  console.log(`[file-parser] Total extracted: ${result.length} chars`);
  return result;
}

export const parseFileFromUrl = async (
  fileUrl: string,
  mimeType: string
): Promise<string> => {
  const response = await axios.get<ArrayBuffer>(fileUrl, {
    responseType: "arraybuffer",
    timeout: 30_000,
  });

  const buffer = Buffer.from(response.data);
  console.log(`[file-parser] Downloaded: ${buffer.length} bytes, type: ${mimeType}`);

  if (!buffer || buffer.length === 0) {
    throw new Error("Downloaded file is empty");
  }

  if (mimeType === "application/pdf") {
    const text = await extractPdfText(buffer);
    if (!text || text.trim().length < 50)
      throw new Error("PDF extracted empty text — may be scanned/image-based");
    return text;
  }

  if (
    mimeType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value?.trim() ?? "";
    console.log(`[file-parser] DOCX extracted: ${text.length} chars`);
    if (!text) throw new Error("DOCX extracted empty text");
    return text;
  }

  if (mimeType === "text/plain") {
    const text = buffer.toString("utf-8").trim();
    console.log(`[file-parser] TXT extracted: ${text.length} chars`);
    if (!text) throw new Error("TXT file is empty");
    return text;
  }

  throw new Error(`Unsupported file type: ${mimeType}`);
};