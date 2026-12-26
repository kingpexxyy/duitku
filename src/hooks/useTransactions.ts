import { useEffect, useState } from 'react'
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useSyncStore } from '@/store/syncStore'
import { todayStr } from '@/lib/format'
import type { Transaction } from '@/types'

function txRef(userId: string) {
  return collection(db, 'users', userId, 'transactions')
}

export function useTransactions(userId: string | null) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) { setTransactions([]); setLoading(false); return }
    const q = query(txRef(userId), orderBy('date', 'desc'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(
      q,
      (snap) => {
        const txs = snap.docs.map((d) => {
          const data = d.data()
          return {
            id: d.id,
            ...data,
            // createdAt/updatedAt bisa berupa Timestamp atau number
            createdAt: data.createdAt instanceof Timestamp
              ? data.createdAt.toMillis()
              : data.createdAt ?? Date.now(),
            updatedAt: data.updatedAt instanceof Timestamp
              ? data.updatedAt.toMillis()
              : data.updatedAt ?? Date.now(),
          } as Transaction
        })
        setTransactions(txs)
        setLoading(false)
      },
      () => setLoading(false)
    )
    return unsub
  }, [userId])

  return { transactions, loading }
}

export type NewTransaction = Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'synced'>

export async function addTransaction(userId: string, data: NewTransaction) {
  const { setStatus, markSaved } = useSyncStore.getState()
  setStatus('menyimpan')
  try {
    const date = data.date || todayStr()
    await addDoc(txRef(userId), {
      ...data,
      date,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    markSaved()
  } catch {
    setStatus('error')
    throw new Error('Gagal menyimpan transaksi')
  }
}

export async function updateTransaction(
  userId: string,
  id: string,
  data: Partial<NewTransaction>
) {
  const { setStatus, markSaved } = useSyncStore.getState()
  setStatus('menyimpan')
  try {
    await updateDoc(doc(db, 'users', userId, 'transactions', id), {
      ...data,
      updatedAt: serverTimestamp(),
    })
    markSaved()
  } catch {
    setStatus('error')
    throw new Error('Gagal memperbarui transaksi')
  }
}

export async function deleteTransaction(userId: string, id: string) {
  const { setStatus, markSaved } = useSyncStore.getState()
  setStatus('menyimpan')
  try {
    await deleteDoc(doc(db, 'users', userId, 'transactions', id))
    markSaved()
  } catch {
    setStatus('error')
    throw new Error('Gagal menghapus transaksi')
  }
}

/** Hitung ringkasan bulan tertentu dari daftar transaksi lokal */
export function computeMonthSummary(
  transactions: Transaction[],
  year: number,
  month: number // 1-12
) {
  const prefix = `${year}-${String(month).padStart(2, '0')}`
  const filtered = transactions.filter((t) => t.date.startsWith(prefix))

  let totalIncome = 0
  let totalExpense = 0
  const catMap: Record<string, { name: string; total: number }> = {}

  for (const t of filtered) {
    if (t.type === 'pemasukan') totalIncome += t.amount
    else {
      totalExpense += t.amount
      if (!catMap[t.categoryId]) catMap[t.categoryId] = { name: t.categoryName, total: 0 }
      catMap[t.categoryId].total += t.amount
    }
  }

  const byCategory = Object.entries(catMap).map(([categoryId, v]) => ({
    categoryId,
    categoryName: v.name,
    total: v.total,
  })).sort((a, b) => b.total - a.total)

  return {
    year,
    month,
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    byCategory,
  }
}
