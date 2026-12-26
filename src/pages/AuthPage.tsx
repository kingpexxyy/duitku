import { useState } from 'react'
import { signIn, signUp } from '@/hooks/useAuth'
import styles from './AuthPage.module.css'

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
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan'
      if (msg.includes('user-not-found') || msg.includes('wrong-password') || msg.includes('invalid-credential')) {
        setError('Email atau kata sandi salah')
      } else if (msg.includes('email-already-in-use')) {
        setError('Email sudah terdaftar')
      } else if (msg.includes('weak-password')) {
        setError('Kata sandi terlalu lemah (minimal 6 karakter)')
      } else {
        setError('Terjadi kesalahan. Coba lagi.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>💰</div>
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
            <input
              className={styles.input}
              type="text"
              placeholder="Nama"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input
            className={styles.input}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <input
            className={styles.input}
            type="password"
            placeholder="Kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'}
          />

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

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.btn} disabled={loading}>
            {loading ? 'Mohon tunggu…' : mode === 'masuk' ? 'Masuk' : 'Buat Akun'}
          </button>
        </form>
      </div>
    </div>
  )
}
