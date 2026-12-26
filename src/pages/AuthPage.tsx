import { useState } from 'react'
import type { AuthError } from 'firebase/auth'
import { signIn, signUp } from '@/hooks/useAuth'
import styles from './AuthPage.module.css'

function getAuthErrorMessage(err: unknown): string {
  // Gunakan .code dari FirebaseError bukan .message agar tidak rapuh
  const code = (err as AuthError)?.code ?? ''
  if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return 'Email atau kata sandi salah'
  }
  if (code === 'auth/email-already-in-use') return 'Email sudah terdaftar'
  if (code === 'auth/weak-password')        return 'Kata sandi terlalu lemah (minimal 6 karakter)'
  if (code === 'auth/invalid-email')        return 'Format email tidak valid'
  if (code === 'auth/too-many-requests')    return 'Terlalu banyak percobaan. Coba lagi nanti.'
  if (code === 'auth/network-request-failed') return 'Tidak ada koneksi internet'
  return 'Terjadi kesalahan. Coba lagi.'
}

export default function AuthPage() {
  const [mode, setMode] = useState<'masuk' | 'daftar'>('masuk')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'masuk') {
        await signIn(email, password, rememberMe)
      } else {
        if (!name.trim()) { setError('Nama wajib diisi'); setLoading(false); return }
        await signUp(email, password, name.trim())
      }
    } catch (err) {
      setError(getAuthErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logoWrap}>
          <div className={styles.logoCircle}>💰</div>
        </div>
        <h1 className={styles.title}>Duitku</h1>
        <p className={styles.subtitle}>Catatan keuangan pribadi</p>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${mode === 'masuk' ? styles.activeTab : ''}`}
            onClick={() => { setMode('masuk'); setError('') }}
          >Masuk</button>
          <button
            className={`${styles.tab} ${mode === 'daftar' ? styles.activeTab : ''}`}
            onClick={() => { setMode('daftar'); setError('') }}
          >Daftar</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {mode === 'daftar' && (
            <div className={styles.fieldWrap}>
              <label className={styles.fieldLabel}>Nama</label>
              <input
                className={styles.input}
                type="text"
                placeholder="Nama Anda"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>
          )}

          <div className={styles.fieldWrap}>
            <label className={styles.fieldLabel}>Email</label>
            <input
              className={styles.input}
              type="email"
              placeholder="email@contoh.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className={styles.fieldWrap}>
            <label className={styles.fieldLabel}>Kata sandi</label>
            <input
              className={styles.input}
              type="password"
              placeholder={mode === 'daftar' ? 'Minimal 6 karakter' : '••••••••'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'}
            />
          </div>

          {mode === 'masuk' && (
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Ingat saya
            </label>
          )}

          {error && (
            <div className={styles.errorBox}>
              <span>⚠</span> {error}
            </div>
          )}

          <button type="submit" className={styles.btn} disabled={loading}>
            {loading
              ? <span className={styles.spinner} />
              : mode === 'masuk' ? 'Masuk' : 'Buat Akun'}
          </button>
        </form>
      </div>
    </div>
  )
}
