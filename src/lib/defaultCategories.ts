import type { Category } from '@/types'

export const DEFAULT_CATEGORIES: Omit<Category, 'id' | 'createdAt'>[] = [
  // Pemasukan
  { name: 'Gaji', type: 'pemasukan', isDefault: true },
  { name: 'Bonus', type: 'pemasukan', isDefault: true },
  { name: 'Lainnya', type: 'pemasukan', isDefault: true },
  // Pengeluaran
  { name: 'Makan', type: 'pengeluaran', isDefault: true },
  { name: 'Transportasi', type: 'pengeluaran', isDefault: true },
  { name: 'Tagihan', type: 'pengeluaran', isDefault: true },
  { name: 'Belanja', type: 'pengeluaran', isDefault: true },
  { name: 'Kesehatan', type: 'pengeluaran', isDefault: true },
  { name: 'Lainnya', type: 'pengeluaran', isDefault: true },
]
