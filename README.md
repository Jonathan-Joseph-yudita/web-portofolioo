# CV Jonathan Joseph — Business Management

Website CV satu halaman (Next.js, TypeScript, Tailwind v4) dengan blog berbasis Editor.js.

## Mengisi konten

Semua isi CV ada di `src/data/cv.ts`: profil, keahlian, pengalaman, pendidikan, dan tautan.
Bagian pengalaman dan pendidikan hanya tampil jika daftarnya terisi.

## Menjalankan

```bash
npm install
npm run dev   # http://localhost:3005
```

Tombol PDF di header memakai fitur cetak browser (Simpan sebagai PDF).
Tulisan blog disimpan di `localStorage` browser. Tulisan yang ingin tampil untuk semua pengunjung dimasukkan ke `src/data/initialPosts.ts`.
