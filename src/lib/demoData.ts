export type Kind = "pdf" | "image" | "markdown" | "text";

export type Material = {
  id: string;
  title: string;
  course: string;
  kind: Kind;
  size: number;
  fileName: string;
  createdAt: number;
  file?: Blob;
  textContent?: string;
  sample?: boolean;
  excerpt?: string;
  storagePath?: string;
};

const now = Date.now();

export const demoMaterials: Material[] = [
  {
    id: "d1",
    title: "Mekanisme fotosintesis",
    course: "Biologi Sel",
    kind: "pdf",
    size: 2840000,
    fileName: "fotosintesis.pdf",
    createdAt: now - 1000 * 60 * 38,
    sample: true,
    excerpt: "Reaksi terang, fotolisis air, dan siklus Calvin · 24 halaman",
    textContent:
      "# Reaksi Terang\nKloroplas menangkap energi cahaya pada membran tilakoid untuk menghasilkan ATP dan NADPH.\n\n# Siklus Calvin\nFiksasi karbon menghasilkan glukosa yang terhubung dengan Ringkasan metabolisme pada sel tumbuhan.",
  },
  {
    id: "d2",
    title: "Catatan kuliah — genetika",
    course: "Genetika Dasar",
    kind: "markdown",
    size: 12400,
    fileName: "genetika.md",
    createdAt: now - 1000 * 60 * 60 * 3,
    sample: true,
    excerpt: "Hukum Mendel, pautan gen, dan rekombinasi",
    textContent:
      "# Hukum Mendel\nSegregasi alel bebas pada persilangan monohibrid dan dihibrid.\n\n# Pautan Gen dan Rekombinasi\nPindah silang saat meiosis menghasilkan variasi genetik pada populasi.",
  },
  {
    id: "d3",
    title: "Struktur jaringan daun",
    course: "Botani",
    kind: "image",
    size: 1450000,
    fileName: "jaringan-daun.webp",
    createdAt: now - 1000 * 60 * 60 * 24,
    sample: true,
    excerpt: "Foto preparat mikroskopis epidermis, mesofil, dan stomata · 2048 × 1536",
  },
  {
    id: "d4",
    title: "Ringkasan metabolisme",
    course: "Biokimia",
    kind: "text",
    size: 8300,
    fileName: "metabolisme.txt",
    createdAt: now - 1000 * 60 * 60 * 29,
    sample: true,
    excerpt: "Glikolisis · Siklus Krebs · Fosforilasi oksidatif",
    textContent:
      "# Glikolisis\nPemecahan glukosa menjadi piruvat di sitosol menghasilkan ATP.\n\n# Siklus Krebs & Fosforilasi Oksidatif\nMenghasilkan NADH dan FADH2, melengkapi Mekanisme fotosintesis dalam pertukaran energi sel.",
  },
  {
    id: "d5",
    title: "Praktikum kultur jaringan",
    course: "Botani",
    kind: "pdf",
    size: 3980000,
    fileName: "praktikum-kultur.pdf",
    createdAt: now - 1000 * 60 * 60 * 50,
    sample: true,
    excerpt: "Protokol eksplan daun, media MS, dan lembar observasi · 18 halaman",
  },
  {
    id: "d6",
    title: "Regulasi enzim & jalur biokimia",
    course: "Biokimia",
    kind: "markdown",
    size: 15200,
    fileName: "regulasi-enzim.md",
    createdAt: now - 1000 * 60 * 60 * 72,
    sample: true,
    excerpt: "Kinetika Michaelis-Menten, inhibisi alosterik, dan kontrol metabolisme",
    textContent:
      "# Kinetika Michaelis-Menten\nLaju reaksi enzimatik bergantung pada konsentrasi substrat dan afinitas enzim.\n\n# Regulasi Alosterik\nMengatur laju glikolisis dan siklus Krebs secara dinamis.",
  },
];
