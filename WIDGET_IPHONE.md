# Widget iPhone – Panduan

## Keterbatasan Widget iOS untuk PWA

Widget iOS (WidgetKit) adalah fitur **aplikasi native** di App Store dan tidak bisa dibuat langsung dari PWA atau web app biasa. Namun ada beberapa pendekatan yang bisa digunakan:

---

## Opsi 1 – Shortcut iOS (Rekomendasi untuk PWA)

Ini cara paling praktis tanpa perlu membuat aplikasi native.

### Cara menambahkan Duitku ke Home Screen
1. Buka Duitku di Safari iPhone.
2. Ketuk ikon **Bagikan** (kotak dengan panah ke atas).
3. Pilih **"Tambahkan ke Layar Utama"**.
4. Beri nama **"Duitku"** lalu ketuk **Tambah**.

Sekarang Duitku muncul di Home Screen seperti aplikasi biasa dan bisa dibuka dengan satu ketukan.

### Pintasan cepat "Tambah Transaksi"
Buat shortcut iOS menggunakan aplikasi **Pintasan** (Shortcuts) bawaan iPhone:
1. Buka aplikasi **Pintasan**.
2. Ketuk **+** (tambah pintasan baru).
3. Tambahkan aksi: **Buka URL**.
4. Masukkan URL: `https://duitku-anda.web.app/tambah` (ganti dengan URL deployment Anda).
5. Simpan dengan nama **"Catat Pengeluaran"**.
6. Di tab **Galeri**, aktifkan opsi **"Tambah ke Layar Utama"** untuk membuat ikon shortcut.

---

## Opsi 2 – Widget iOS Native (Butuh Xcode + Swift)

Untuk widget sungguhan di layar Home yang menampilkan saldo secara otomatis, perlu dibuat aplikasi native dengan WidgetKit. Ini membutuhkan:

- Mac dengan Xcode
- Apple Developer Account (Rp 1.3 juta/tahun)
- Pengetahuan Swift/SwiftUI

### Arsitektur widget native
```
Aplikasi iOS (SwiftUI)
├── Autentikasi Firebase (email/password)
├── Baca data dari Firestore
└── WidgetKit Extension
    ├── Widget kecil (small): Saldo saat ini
    ├── Widget sedang (medium): Saldo + Pemasukan/Pengeluaran bulan ini
    └── Widget besar (large): + Daftar transaksi terakhir
```

### Data yang ditampilkan widget
```swift
struct DuitkuEntry: TimelineEntry {
    let date: Date
    let saldo: Int64
    let pemasukan: Int64
    let pengeluaran: Int64
    let bulan: String
    let pembaruanTerakhir: Date
}
```

### Jadwal pembaruan widget
iOS mengatur jadwal pembaruan widget secara otomatis (biasanya setiap 15–60 menit). Widget tidak diperbarui secara real-time. Untuk memperbarui sesegera mungkin setelah transaksi baru:

```swift
// Panggil ini setelah menyimpan transaksi di aplikasi utama
WidgetCenter.shared.reloadAllTimelines()
```

Widget harus selalu menampilkan **waktu pembaruan terakhir** agar pengguna tahu data mungkin belum terkini:
```
Saldo: Rp 2.500.000
Diperbarui: 14:32
```

### Struktur Firestore yang kompatibel
Data widget dibaca dari koleksi yang sama dengan web app:
```
users/{userId}/transactions  → untuk hitung saldo dan ringkasan bulan ini
```

---

## Opsi 3 – Capacitor (Web → Aplikasi Native)

[Capacitor](https://capacitorjs.com) mengubah web app menjadi aplikasi iOS tanpa menulis ulang dari awal:

```bash
npm install @capacitor/core @capacitor/ios
npx cap init
npm run build
npx cap add ios
npx cap sync
```

Dengan plugin komunitas seperti `@capacitor-community/widget`, widget bisa dibuat dengan data dari web app.

---

## Rekomendasi Bertahap

| Tahap | Cara | Effort | Widget |
|-------|------|--------|--------|
| Sekarang | Tambah ke Home Screen (PWA) | ⚡ Menit | ❌ |
| Mudah | Shortcut iOS → buka Duitku | ⚡ 5 menit | Ikon saja |
| Menengah | Capacitor + plugin widget | 🕐 Beberapa hari | ✅ |
| Penuh | Aplikasi native Swift | 🕐 Berminggu-minggu | ✅ Full |

Untuk kebutuhan sehari-hari, **PWA + tambahkan ke Home Screen** sudah cukup praktis tanpa perlu melalui App Store.
