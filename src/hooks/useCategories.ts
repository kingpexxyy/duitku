import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDocs, writeBatch,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useDataStore } from '@/store/dataStore'
import { DEFAULT_CATEGORIES } from '@/lib/defaultCategories'
import type { TransactionType } from '@/types'

// ─── Convenience selector ─────────────────────────────────────────────────────
export function useCategories() {
  return {
    categories: useDataStore((s) => s.categories),
    loading: useDataStore((s) => s.catLoading),
  }
}

// ─── Inisialisasi default (dipanggil sekali saat login) ───────────────────────
export async function initDefaultCategories(userId: string) {
  const ref = collection(db, 'users', userId, 'categories')
  const snap = await getDocs(ref)
  if (!snap.empty) return

  const batch = writeBatch(db)
  DEFAULT_CATEGORIES.forEach((cat) => {
    batch.set(doc(ref), { ...cat, createdAt: Date.now() })
  })
  await batch.commit()
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────
export async function addCategory(userId: string, name: string, type: TransactionType) {
  await addDoc(collection(db, 'users', userId, 'categories'), {
    name, type, isDefault: false, createdAt: Date.now(),
  })
}

export async function updateCategory(userId: string, id: string, name: string) {
  await updateDoc(doc(db, 'users', userId, 'categories', id), { name })
}

export async function deleteCategory(userId: string, id: string) {
  await deleteDoc(doc(db, 'users', userId, 'categories', id))
}
