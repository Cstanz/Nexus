# SINGULARITY // VAULT

Aplikasi vault materi kuliah dengan Next.js 15, React 19, TypeScript, Tailwind CSS, komponen bergaya shadcn/ui, OGL untuk scene WebGL 3D yang berisi ribuan partikel, GSAP untuk transisi, dan Supabase untuk database serta file privat. Seret kanvas untuk memutar kamera dan gulir untuk zoom.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Tanpa konfigurasi cloud, layar kunci demo memakai PIN `1234` dan unggahan disimpan di IndexedDB browser.

## Mengaktifkan Supabase

1. Buat proyek Supabase dan jalankan [`supabase/schema.sql`](supabase/schema.sql) di SQL Editor.
2. Salin `.env.example` menjadi `.env.local`.
3. Isi `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `VAULT_PIN`, dan `SESSION_SECRET`.
4. Jalankan ulang server Next.js. PIN diverifikasi server-side dan sesi memakai cookie `HttpOnly`; file memakai bucket private dan URL bertanda tangan singkat.

Jangan pernah menaruh service role key ke variabel `NEXT_PUBLIC_*` atau mengirimkannya ke browser.
