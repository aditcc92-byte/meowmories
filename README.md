# MEOWMORIES — Studio Template Canva Photostrip

Website katalog dan studio template Canva photostrip **MEOWMORIES** (`meowmories.page.gd`). Template mudah diedit di HP maupun laptop tanpa Canva Pro dan siap cetak ukuran 2×6 inch & 4R.

## Struktur Direktori

```text
.
├── index.html                  # Entry point HTML utama
├── README.md                   # Dokumentasi proyek
├── package.json                # Konfigurasi dependensi & script Vite/React (wajib di root)
├── tsconfig.json               # Konfigurasi TypeScript (wajib di root)
├── metadata.json               # Metadata aplikasi (wajib di root)
├── vite.config.ts              # Konfigurasi Vite
├── bun.lock                    # Lockfile dependensi
├── public/
│   ├── assets/                 # Aset publik (foto produk, banner, media)
│   ├── favicon.*               # Ikon tab browser
│   └── *.pdf                   # Dokumen panduan & presentasi
└── src/
    ├── assets/                 # Aset media (gambar & video) yang dikelola Vite
    │   ├── images/
    │   └── videos/
    ├── pages/                  # Halaman utama aplikasi
    │   ├── ShopPage.tsx
    │   ├── BlogPage.tsx
    │   ├── ArticlePage.tsx
    │   ├── HelpPage.tsx
    │   └── ContactPage.tsx
    ├── components/             # Komponen UI & section yang dapat digunakan ulang
    ├── data/                   # Data produk, artikel, FAQ, dan referensi media
    ├── utils/                  # Fungsi utilitas interaksi
    ├── App.tsx                 # Komponen utama & navigasi halaman
    ├── main.tsx                # Entry point React
    └── index.css               # Konfigurasi styling Tailwind CSS
```

> **Catatan tentang folder `packages` & file `.json`:**  
> Proyek ini tidak memiliki file data `.json` tambahan di dalam folder terpisah. File `package.json`, `tsconfig.json`, dan `metadata.json` tetap berada di root proyek agar proses build (`npm run build`), dev server (`npm run dev`), dan pengecekan TypeScript (`npm run lint`) berjalan normal.

## Menjalankan Proyek

```bash
npm install
npm run dev
```

## Build Produksi

```bash
npm run build
npm run preview
```
