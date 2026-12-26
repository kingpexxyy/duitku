export type TransactionType = 'pemasukan' | 'pengeluaran'

export interface Category {
  id: string
  name: string
  type: TransactionType
  isDefault?: boolean
  createdAt: number
}

export interface Transaction {
  id: string
  userId: string
  type: TransactionType
  amount: number
  categoryId: string
  categoryName: string
  date: string        // 'YYYY-MM-DD'
  note?: string
  createdAt: number
  updatedAt: number
  synced?: boolean    // local-only flag for offline queue
}

export interface MonthSummary {
  year: number
  month: number       // 1-12
  totalIncome: number
  totalExpense: number
  balance: number
  byCategory: CategorySummary[]
}

export interface CategorySummary {
  categoryId: string
  categoryName: string
  total: number
}

export type SyncStatus = 'tersimpan' | 'menyimpan' | 'offline' | 'error'
