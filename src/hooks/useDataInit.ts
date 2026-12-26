/**
 * Dipanggil SEKALI di Layout.tsx.
 * Membuka satu onSnapshot listener untuk transactions dan satu untuk categories,
 * lalu menyimpan hasilnya ke Zustand dataStore.
 * Semua halaman membaca dari store — tidak ada duplicate listener.
 */
import { useEffect } from 'react'
import {
  collection, query, orderBy, onSnapshot, Timestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useDataStore } from '@/store/dataStore'
import type { Transaction, Category } from '@/types'

export function useDataInit(userId: string | null) {
  const { setTransactions, setTxLoading, setCategories, setCatLoading } = useDataStore()

  // Transactions listener
  useEffect(() => {
    if (!userId) {
      setTransactions([])
      setTxLoading(false)
      return
    }
    setTxLoading(true)
    const q = query(
      collection(db, 'users', userId, 'transactions'),
      orderBy('date', 'desc'),
      orderBy('createdAt', 'desc'),
    )
    const unsub = onSnapshot(
      q,
      (snap) => {
        const txs = snap.docs.map((d) => {
          const data = d.data()
          return {
            id: d.id,
            ...data,
            createdAt: data.createdAt instanceof Timestamp
              ? data.createdAt.toMillis()
              : data.createdAt ?? Date.now(),
            updatedAt: data.updatedAt instanceof Timestamp
              ? data.updatedAt.toMillis()
              : data.updatedAt ?? Date.now(),
          } as Transaction
        })
        setTransactions(txs)
        setTxLoading(false)
      },
      () => setTxLoading(false),
    )
    return unsub
  }, [userId, setTransactions, setTxLoading])

  // Categories listener
  useEffect(() => {
    if (!userId) {
      setCategories([])
      setCatLoading(false)
      return
    }
    setCatLoading(true)
    const q = query(
      collection(db, 'users', userId, 'categories'),
      orderBy('createdAt', 'asc'),
    )
    const unsub = onSnapshot(
      q,
      (snap) => {
        setCategories(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category)))
        setCatLoading(false)
      },
      () => setCatLoading(false),
    )
    return unsub
  }, [userId, setCategories, setCatLoading])
}
