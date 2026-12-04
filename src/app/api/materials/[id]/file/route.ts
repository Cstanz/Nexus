import { NextResponse } from "next/server";
import { hasVaultSession } from "@/lib/vault-session";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasVaultSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: "Cloud storage is not configured" }, { status: 503 });
  const { id } = await params;
  const { data: material } = await supabase.from("materials").select("storage_path").eq("id", id).maybeSingle();
  if (!material?.storage_path) return NextResponse.json({ error: "File tidak ditemukan" }, { status: 404 });
  const { data, error } = await supabase.storage.from("vault-materials").createSignedUrl(material.storage_path, 60);
  if (error || !data) return NextResponse.json({ error: "File tidak dapat dibuka" }, { status: 502 });
  return NextResponse.json({ url: data.signedUrl });
}
