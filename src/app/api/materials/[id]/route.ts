import { NextResponse } from "next/server";
import { hasVaultSession } from "@/lib/vault-session";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasVaultSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: "Cloud storage is not configured" }, { status: 503 });
  const { id } = await params;
  const { data, error } = await supabase.from("materials").select("storage_path").eq("id", id).maybeSingle();
  if (error || !data) return NextResponse.json({ error: "Materi tidak ditemukan" }, { status: 404 });
  if (data.storage_path) { const { error: fileError } = await supabase.storage.from("vault-materials").remove([data.storage_path]); if (fileError) return NextResponse.json({ error: "File gagal dihapus" }, { status: 502 }); }
  const { error: deleteError } = await supabase.from("materials").delete().eq("id", id);
  if (deleteError) return NextResponse.json({ error: "Metadata gagal dihapus" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
