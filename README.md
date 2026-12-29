# MEOWMORIES — Studio Template Canva Photostrip

Website katalog dan studio template Canva photostrip **MEOWMORIES** (`meowmories.page.gd`). Template mudah diedit di HP maupun laptop tanpa Canva Pro dan siap cetak ukuran 2×6 inch & 4R.

## Struktur Direktori

```text
.
├── assets/                     # Semua aset web
│   ├── icon/                   # Favicon & apple-touch-icon
│   ├── logo/                   # Logo MEOWMORIES
│   ├── menu/                   # Foto, video, & dokumen
│   │   ├── products/           # 12 foto produk template photostrip
│   │   ├── images/             # Banner, hero, artikel, & ilustrasi studio
│   │   ├── videos/             # Video tutorial & photobooth
│   │   └── docs/               # Manual Book & Script Presentasi (PDF)
│   └── style/
│       ├── css/                # Tampilan (Tailwind CSS & styling utama)
│       └── js/                 # Fungsi web (main.tsx, App.tsx, components/, data/, utils/)
├── pages/                      # Halaman utama website
│   ├── ShopPage.tsx
│   ├── BlogPage.tsx
│   ├── ArticlePage.tsx
│   ├── HelpPage.tsx
│   └── ContactPage.tsx
├── package/                    # Kumpulan file JSON, TS, & konfigurasi proyek
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── metadata.json
│   └── vercel.json
├── index.html                  # Entry point HTML utama
└── README.md                   # Dokumentasi proyek
```

> **Catatan teknis:** Salinan `package.json`, `tsconfig.json`, `vite.config.ts`, dan `metadata.json` tetap berada di root proyek karena diperlukan oleh npm, Vite, TypeScript, dan Vercel saat menjalankan build (`npm run build`) serta dev server (`npm run dev`).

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
