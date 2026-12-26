import { useEffect } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
} from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useAuthStore } from '@/store/authStore'
import { initDefaultCategories } from './useCategories'

export function useAuthInit() {
  const { setUser, setLoading } = useAuthStore()

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      // Jangan menahan aplikasi di splash screen saat Firestore lambat atau gagal.
      setUser(user)
      setLoading(false)

      if (user) {
        // Inisialisasi kategori default berjalan setelah status login tersedia.
        void initDefaultCategories(user.uid).catch((error: unknown) => {
          console.error('Gagal menginisialisasi kategori default:', error)
        })
      }
    })
    return unsub
  }, [setUser, setLoading])
}

export async function signIn(email: string, password: string, rememberMe: boolean) {
  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence)
  return signInWithEmailAndPassword(auth, email, password)
}

export async function signUp(email: string, password: string, name: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(cred.user, { displayName: name })
  return cred
}

export async function signOut() {
  return firebaseSignOut(auth)
}
