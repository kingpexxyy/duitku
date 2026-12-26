import { create } from 'zustand'
import type { Transaction, Category } from '@/types'

interface DataState {
  // Transactions
  transactions: Transaction[]
  txLoading: boolean
  setTransactions: (txs: Transaction[]) => void
  setTxLoading: (v: boolean) => void

  // Categories
  categories: Category[]
  catLoading: boolean
  setCategories: (cats: Category[]) => void
  setCatLoading: (v: boolean) => void
}

export const useDataStore = create<DataState>((set) => ({
  transactions: [],
  txLoading: true,
  setTransactions: (transactions) => set({ transactions }),
  setTxLoading: (txLoading) => set({ txLoading }),

  categories: [],
  catLoading: true,
  setCategories: (categories) => set({ categories }),
  setCatLoading: (catLoading) => set({ catLoading }),
}))
