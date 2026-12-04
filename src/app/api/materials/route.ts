import { NextRequest, NextResponse } from "next/server";
import { hasVaultSession } from "@/lib/vault-session";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
const allowed = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp", "text/markdown", "text/plain"]);
const maxBytes = 10 * 1024 * 1024;
function kind(mime: string, name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (mime === "application/pdf" || ext === "pdf") return "pdf";
  if (mime.startsWith("image/") || ["jpg", "jpeg", "png", "webp"].includes(ext || "")) return "image";
  return ext === "md" || ext === "markdown" || mime === "text/markdown" ? "markdown" : "text";
}
export async function GET() {
  if (!(await hasVaultSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: "Cloud storage is not configured" }, { status: 503 });
  const { data, error } = await supabase.from("materials").select("id,title,course,kind,mime_type,size_bytes,storage_path,text_content,created_at").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Gagal memuat koleksi" }, { status: 500 });
  return NextResponse.json({ materials: data.map(m => ({ id: m.id, title: m.title, course: m.course || "Tanpa mata kuliah", kind: m.kind, size: m.size_bytes, fileName: m.title, storagePath: m.storage_path, textContent: m.text_content, createdAt: new Date(m.created_at).getTime() })) });
}
export async function POST(request: NextRequest) {
  if (!(await hasVaultSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: "Cloud storage is not configured" }, { status: 503 });
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Permintaan unggah tidak valid" }, { status: 400 });
  }
  const file = form.get("file"); const title = String(form.get("title") || "").trim(); const course = String(form.get("course") || "").trim();
  if (!(file instanceof File)) return NextResponse.json({ error: "Pilih file terlebih dahulu" }, { status: 400 });
  if (!title) return NextResponse.json({ error: "Judul wajib diisi" }, { status: 400 });
  const extension = file.name.includes(".") ? file.name.split(".").pop()?.toLowerCase() || "" : "";
  if (file.size > maxBytes) return NextResponse.json({ error: "Batas ukuran file adalah 10 MB" }, { status: 413 });
  if (!allowed.has(file.type) && !["md", "markdown", "txt"].includes(extension)) return NextResponse.json({ error: "Jenis file tidak didukung" }, { status: 415 });
  const id = crypto.randomUUID(); const fileKind = kind(file.type, file.name);
  const canonicalMime = fileKind === "pdf" ? "application/pdf" : fileKind === "markdown" ? "text/markdown" : fileKind === "text" ? "text/plain" : file.type;
  const safeExtension = fileKind === "pdf" ? "pdf" : fileKind === "markdown" ? "md" : fileKind === "text" ? "txt" : ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[canonicalMime] || "bin");
  const storagePath = `${id}/${crypto.randomUUID()}.${safeExtension}`;
  const { error: uploadError } = await supabase.storage.from("vault-materials").upload(storagePath, file, { contentType: canonicalMime, upsert: false });
  if (uploadError) return NextResponse.json({ error: "File gagal diunggah ke storage" }, { status: 502 });
  const textContent = ["text", "markdown"].includes(fileKind) ? await file.text() : null;
  const { data, error } = await supabase.from("materials").insert({ id, title, course: course || null, kind: fileKind, mime_type: canonicalMime, size_bytes: file.size, storage_path: storagePath, text_content: textContent }).select("id,title,course,kind,mime_type,size_bytes,storage_path,text_content,created_at").single();
  if (error || !data) { await supabase.storage.from("vault-materials").remove([storagePath]); return NextResponse.json({ error: "Metadata gagal disimpan; file sementara dibersihkan" }, { status: 502 }); }
  return NextResponse.json({ material: { id: data.id, title: data.title, course: data.course || "Tanpa mata kuliah", kind: data.kind, size: data.size_bytes, fileName: file.name, storagePath: data.storage_path, textContent: data.text_content, createdAt: new Date(data.created_at).getTime() } }, { status: 201 });
}
