// Cache formatter — Intl.NumberFormat construction is expensive
const rupiahFmt = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

/**
 * Format angka menjadi format Rupiah Indonesia.
 * Contoh: 1500000 → "Rp 1.500.000"
 */
export function formatRupiah(amount: number): string {
  return rupiahFmt.format(amount)
}

/**
 * Format tanggal 'YYYY-MM-DD' ke format lokal Indonesia.
 * Parse manual untuk menghindari interpretasi UTC oleh new Date(string).
 * Contoh: "2024-12-26" → "26 Des 2024"
 */
export function formatTanggal(dateStr: string): string {
  if (!dateStr) return ''
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

/**
 * Tanggal hari ini dalam format 'YYYY-MM-DD'.
 */
export function todayStr(): string {
  const d = new Date()
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

/**
 * Nama bulan dalam bahasa Indonesia.
 */
export const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]
