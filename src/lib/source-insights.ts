export type InsightSource = {
  id: string;
  title: string;
  course: string;
  textContent?: string;
  excerpt?: string;
};

export type InsightKind = "ringkasan" | "kuis" | "flashcard" | "tanya-jawab";

export type InsightResult = {
  title: string;
  text: string;
  citation?: string;
}[];

const stopWords = new Set([
  "yang", "dan", "atau", "dari", "pada", "dengan", "untuk", "dalam", "adalah", "sebagai", "karena", "oleh", "terhadap", "secara", "dapat", "akan", "dalam", "ini", "itu", "juga", "lebih", "antara", "bagian", "materi", "catatan", "sebuah", "serta", "tidak", "sudah", "telah", "dengan", "the", "and", "for", "from", "that", "this", "are", "was", "were", "into", "with", "about"
]);

function words(text: string) {
  return (text.toLocaleLowerCase("id-ID").match(/[\p{L}\p{N}]{3,}/gu) || []).filter(word => !stopWords.has(word) && !/^\d+$/.test(word));
}

function readableText(item: InsightSource) {
  return (item.textContent || item.excerpt || "").trim();
}

function headingAt(line: string) {
  const markdown = line.match(/^\s{0,3}#{1,6}\s+(.+)$/);
  if (markdown) return markdown[1].trim();
  const numbered = line.match(/^\s*\d+(?:\.\d+)*[.)]?\s+(.{4,})$/);
  if (numbered) return numbered[1].trim();
  const colon = line.match(/^\s*([\p{L}][\p{L}\s-]{3,}):\s*$/u);
  return colon?.[1].trim() || "";
}

export function getSourceStatistics(items: InsightSource[]) {
  const topicMap = new Map<string, { materials: number; readable: number; words: number }>();
  const frequency = new Map<string, number>();
  let totalWords = 0;
  let totalSections = 0;
  let readableMaterials = 0;

  for (const item of items) {
    const topic = item.course?.trim() || "Tanpa mata kuliah";
    const entry = topicMap.get(topic) || { materials: 0, readable: 0, words: 0 };
    entry.materials++;
    const text = readableText(item);
    if (text) {
      readableMaterials++;
      entry.readable++;
      const tokens = words(text);
      entry.words += tokens.length;
      totalWords += tokens.length;
      for (const token of tokens) frequency.set(token, (frequency.get(token) || 0) + 1);
      totalSections += text.split(/\r?\n/).filter(line => headingAt(line)).length;
    }
    topicMap.set(topic, entry);
  }

  return {
    materialCount: items.length,
    topicCount: topicMap.size,
    readableMaterials,
    totalWords,
    sectionCount: totalSections,
    topics: [...topicMap.entries()].map(([name, stats]) => ({ name, ...stats })).sort((a, b) => b.materials - a.materials || a.name.localeCompare(b.name, "id")),
    keywords: [...frequency.entries()].map(([word, count]) => ({ word, count })).sort((a, b) => b.count - a.count || a.word.localeCompare(b.word, "id")).slice(0, 8),
  };
}

function cited(item: InsightSource, lineNumber?: number) {
  return lineNumber && item.textContent
    ? `${item.title} · baris ${lineNumber}`
    : `${item.title} · cuplikan sumber`;
}

function sectionBlocks(item: InsightSource, text: string) {
  const lines = text.split(/\r?\n/);
  const headings = lines.map((line, index) => ({ title: headingAt(line), index })).filter(section => section.title);
  return headings.map((section, i) => {
    const end = headings[i + 1]?.index ?? lines.length;
    const body = lines.slice(section.index + 1, end).map(line => line.trim()).filter(Boolean);
    return { title: section.title, text: body.slice(0, 2).join(" "), line: section.index + 1 };
  }).filter(section => section.text);
}

export function buildSourceOutput(item: InsightSource | undefined, kind: InsightKind, question = ""): InsightResult {
  if (!item) return [{ title: "Sumber belum dipilih", text: "Pilih catatan untuk membuat keluaran." }];
  const text = readableText(item);
  if (!text) return [{ title: item.title, text: "Tidak terdapat di sumber." }];

  const lines = text.split(/\r?\n/).map((value, index) => ({ value: value.trim(), line: index + 1 })).filter(entry => entry.value && !headingAt(entry.value));
  if (kind === "ringkasan") {
    const sentences = lines.flatMap(entry => (entry.value.match(/[^.!?]+[.!?]?/g) || []).map(sentence => ({ text: sentence.trim(), line: entry.line })).filter(sentence => sentence.text.length > 18));
    const summaryEntries = sentences.length ? sentences.slice(0, 4) : lines.slice(0, 4).map(entry => ({ text: entry.value, line: entry.line }));
    return summaryEntries.map((entry, index) => ({ title: `Poin ${index + 1}`, text: entry.text, citation: cited(item, entry.line) }));
  }

  const sections = sectionBlocks(item, text);
  if (kind === "flashcard") {
    if (!sections.length) return [{ title: item.title, text: "Tidak terdapat di sumber." }];
    return sections.slice(0, 8).map(section => ({ title: section.title, text: section.text, citation: cited(item, section.line) }));
  }

  if (kind === "kuis") {
    if (sections.length) return sections.slice(0, 5).map((section, index) => ({ title: `Pertanyaan ${index + 1}: Jelaskan “${section.title}”.`, text: `Jawaban dari catatan: ${section.text}`, citation: cited(item, section.line) }));
    const facts = lines.filter(line => line.value.length > 30).slice(0, 5);
    if (!facts.length) return [{ title: item.title, text: "Tidak terdapat di sumber." }];
    return facts.map((fact, index) => ({ title: `Pertanyaan ${index + 1}: Apa yang dicatat pada pernyataan ini?`, text: fact.value, citation: cited(item, fact.line) }));
  }

  const queryWords = words(question);
  if (!queryWords.length) return [{ title: "Tulis pertanyaan", text: "Masukkan pertanyaan agar bisa dicocokkan dengan isi sumber." }];
  const matches = lines.map(line => ({ ...line, score: queryWords.reduce((score, word) => score + (line.value.toLocaleLowerCase("id-ID").includes(word) ? 1 : 0), 0) })).filter(line => line.score > 0).sort((a, b) => b.score - a.score).slice(0, 4);
  return matches.length
    ? matches.map((match, index) => ({ title: `Temuan ${index + 1}`, text: match.value, citation: cited(item, match.line) }))
    : [{ title: "Jawaban", text: "Tidak terdapat di sumber." }];
}
