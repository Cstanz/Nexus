export async function extractPdfText(
  file: File
): Promise<{ text: string; pageCount: number; excerpt: string }> {
  try {
    const pdfjsLib = await import("pdfjs-dist");
    if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
    }

    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const pageCount = pdf.numPages;
    const pages: string[] = [];

    for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (pageText) {
        pages.push(`## Halaman ${pageNum}\n${pageText}`);
      }
    }

    const text = pages.join("\n\n").trim();
    const firstLine = text.replace(/^## Halaman \d+\n/, "").slice(0, 140).trim();
    const excerpt = firstLine
      ? `${firstLine}${firstLine.length >= 140 ? "…" : ""} · ${pageCount} halaman`
      : `${pageCount} halaman`;

    return { text, pageCount, excerpt };
  } catch {
    return { text: "", pageCount: 0, excerpt: "" };
  }
}
