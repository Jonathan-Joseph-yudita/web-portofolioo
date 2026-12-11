# Portofolio Website — Next.js, Vercel & Bar Blog Editor.js

Website portofolio modern yang dirancang khusus untuk dideploy di **Vercel**, dilengkapi tombol sidebar berbentuk **tanda sama dengan (`=`)** yang membuka **Bar Blog** interaktif berbasis **Editor.js**.

## Fitur Utama

- **Siap Deploy ke Vercel**: Dibangun dengan Next.js App Router, TypeScript, Tailwind CSS v4, serta Vercel Serverless API (`/api/contact`) dan konfigurasi [`vercel.json`](./vercel.json).
- **Sidebar Tanda Sama Dengan (`=`)**: Tombol navigasi berbentuk dua garis sejajar (`=`) di sudut kanan atas yang beranimasi menjadi `×` saat dibuka.
- **Bar Blog dengan Editor.js**:
  - Daftar artikel dengan pencarian, filter tag, dan status (`Terbit` / `Draf`).
  - Mode Baca dengan renderer blok terstruktur.
  - Ruang tulis langsung menggunakan `@editorjs/editorjs` (Header, Paragraph, List, Quote, Code, Table, Delimiter, Inline Code, Marker).
  - Mode perluas lebar sidebar agar nyaman menulis, ekspor JSON, dan penyimpanan otomatis di `localStorage`.
- **Bagian Portofolio Lengkap**: Hero, Tentang & Keahlian, Proyek Pilihan (dengan filter kategori & modal detail), Pengalaman Profesional, Formulir Kontak, dan Mode Gelap/Terang.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3005` (port `3005` dipilih agar tidak bentrok dengan proyek lain di `http://localhost:3000`).

Untuk menjalankan hasil build produksi secara lokal di port `3005`:
```bash
npm run build
npm run start:local
```

## Deploy ke Vercel

1. Push proyek ini ke repository GitHub/GitLab/Bitbucket, atau gunakan Vercel CLI:
   ```bash
   npx vercel
   ```
2. Untuk production:
   ```bash
   npx vercel --prod
   ```
3. Kustomisasi profil, proyek, dan pengalaman Anda di `src/data/portfolio.ts`, serta artikel bawaan di `src/data/initialPosts.ts`.
