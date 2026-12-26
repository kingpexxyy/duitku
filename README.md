# Duitku – Catatan Keuangan Pribadi

Aplikasi web PWA untuk mencatat pemasukan dan pengeluaran pribadi. Dapat dipakai dari browser iPhone maupun laptop dengan data tersinkronisasi secara real-time.

## Fitur

- **Tambah transaksi cepat** – jumlah → jenis → kategori → simpan
- **Beranda** – saldo, ringkasan bulan ini, transaksi terakhir
- **Daftar transaksi** – edit & hapus, dikelompokkan per hari
- **Ringkasan bulanan** – grafik pengeluaran per kategori
- **Kategori kustom** – tambah, ubah, hapus kategori
- **Sinkronisasi real-time** – data sama di semua perangkat
- **Mode offline** – transaksi tetap bisa dicatat, disinkronkan saat online kembali
- **PWA** – bisa ditambahkan ke Home Screen iPhone

## Setup Firebase

### 1. Buat project Firebase
1. Buka [console.firebase.google.com](https://console.firebase.google.com)
2. Buat project baru
3. Aktifkan **Authentication** → **Email/Password**
4. Aktifkan **Firestore Database** → pilih region terdekat (mis. `asia-southeast1`)

### 2. Konfigurasi environment
```bash
# Salin file contoh
cp .env.example .env
```
Isi `.env` dengan nilai dari Firebase Console → Project Settings → General → Your apps:
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 3. Deploy aturan Firestore
```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules,firestore:indexes
```

## Menjalankan Aplikasi

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` di browser.

## Build dan Deploy

```bash
npm run build
firebase deploy --only hosting
```

## Menambahkan ke Home Screen iPhone

1. Buka aplikasi di **Safari** (harus Safari, bukan Chrome)
2. Ketuk ikon **Bagikan** (□↑)
3. Pilih **"Tambahkan ke Layar Utama"**
4. Ketuk **Tambah**

Lihat [WIDGET_IPHONE.md](./WIDGET_IPHONE.md) untuk panduan widget dan shortcut iOS.

## Struktur Proyek

```
src/
├── components/     # Komponen UI yang dipakai ulang
├── hooks/          # Logic Firebase (transaksi, kategori, auth)
├── lib/            # Firebase init, format angka/tanggal
├── pages/          # Halaman aplikasi
├── store/          # State global (Zustand)
└── types/          # TypeScript types
```

## Teknologi

- **React 18** + TypeScript
- **Vite** + vite-plugin-pwa (PWA)
- **Firebase** (Auth + Firestore)
- **Zustand** (state management)
- **Recharts** (grafik)
- **CSS Modules** (styling)
