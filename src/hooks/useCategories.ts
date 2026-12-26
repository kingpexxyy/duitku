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
  getDocs,
  writeBatch,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { DEFAULT_CATEGORIES } from '@/lib/defaultCategories'
import type { Category, TransactionType } from '@/types'

function categoriesRef(userId: string) {
  return collection(db, 'users', userId, 'categories')
}

/** Inisialisasi kategori default untuk user baru. */
export async function initDefaultCategories(userId: string) {
  const ref = categoriesRef(userId)
  const snap = await getDocs(ref)
  if (!snap.empty) return // sudah ada

  const batch = writeBatch(db)
  DEFAULT_CATEGORIES.forEach((cat) => {
    const docRef = doc(ref)
    batch.set(docRef, { ...cat, createdAt: Date.now() })
  })
  await batch.commit()
}

export function useCategories(userId: string | null) {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) { setCategories([]); setLoading(false); return }
    const q = query(categoriesRef(userId), orderBy('createdAt', 'asc'))
    const unsub = onSnapshot(q, (snap) => {
      setCategories(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category)))
      setLoading(false)
    })
    return unsub
  }, [userId])

  return { categories, loading }
}

export async function addCategory(userId: string, name: string, type: TransactionType) {
  await addDoc(categoriesRef(userId), { name, type, isDefault: false, createdAt: Date.now() })
}

export async function updateCategory(userId: string, id: string, name: string) {
  await updateDoc(doc(db, 'users', userId, 'categories', id), { name })
}

export async function deleteCategory(userId: string, id: string) {
  await deleteDoc(doc(db, 'users', userId, 'categories', id))
}
