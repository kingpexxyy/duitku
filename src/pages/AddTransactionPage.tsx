import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useCategories } from '@/hooks/useCategories'
import { addTransaction, updateTransaction } from '@/hooks/useTransactions'
import { todayStr } from '@/lib/format'
import Toast from '@/components/Toast'
import type { Transaction, TransactionType } from '@/types'
import styles from './AddTransactionPage.module.css'

interface LocationState { editing?: Transaction }

export default function AddTransactionPage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const editing = (location.state as LocationState)?.editing

  const [type, setType] = useState<TransactionType>(editing?.type ?? 'pengeluaran')
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '')
  const [categoryId, setCategoryId] = useState(editing?.categoryId ?? '')
  const [date, setDate] = useState(editing?.date ?? todayStr())
  const [note, setNote] = useState(editing?.note ?? '')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')

  const { categories } = useCategories()
  const filteredCats = useMemo(() => categories.filter((c) => c.type === type), [categories, type])

  useEffect(() => { if (!editing) setCategoryId('') }, [type, editing])
  useEffect(() => {
    if (!categoryId && filteredCats.length > 0) setCategoryId(filteredCats[0].id)
  }, [filteredCats, categoryId])

  const displayAmount = useMemo(() => {
    const digits = amount.replace(/\D/g, '')
    return digits ? Number(digits).toLocaleString('id-ID') : ''
  }, [amount])

  async function handleSave() {
    const rawAmount = Number(amount.replace(/\D/g, ''))
    if (!rawAmount) { setError('Jumlah wajib diisi'); return }
    if (!categoryId) { setError('Pilih kategori'); return }
    const cat = categories.find((c) => c.id === categoryId)
    if (!cat) { setError('Kategori tidak ditemukan'); return }

    setSaving(true)
    setError('')
    try {
      const payload = {
        type, amount: rawAmount, categoryId,
        categoryName: cat.name,
        date: date || todayStr(),
        ...(note.trim() ? { note: note.trim() } : {}),
      }
      if (editing) {
        await updateTransaction(user!.uid, editing.id, payload)
        setToast('Transaksi diperbarui ✓')
      } else {
        await addTransaction(user!.uid, payload)
        setToast('Tersimpan ✓')
        setAmount(''); setNote(''); setDate(todayStr()); setCategoryId(filteredCats[0]?.id ?? '')
      }
    } catch {
      setError('Gagal menyimpan. Coba lagi.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.back} onClick={() => navigate(-1)} aria-label="Kembali">
          <span className={styles.backIcon}>←</span>
        </button>
        <h1 className={styles.title}>{editing ? 'Edit Transaksi' : 'Tambah Transaksi'}</h1>
      </div>

      <div className={styles.body}>
        {/* Jumlah */}
        <div className={styles.amountSection}>
          <p className={styles.amountLabel}>Berapa jumlahnya?</p>
          <div className={styles.amountWrapper}>
            <span className={styles.currency}>Rp</span>
            <input
              className={styles.amountInput}
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={displayAmount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))}
              autoFocus={!editing}
            />
          </div>
        </div>

        {/* Jenis */}
        <div className={styles.typeRow}>
          <button
            className={`${styles.typeBtn} ${type === 'pengeluaran' ? styles.expenseActive : ''}`}
            onClick={() => setType('pengeluaran')}
          >
            <span>↓</span> Pengeluaran
          </button>
          <button
            className={`${styles.typeBtn} ${type === 'pemasukan' ? styles.incomeActive : ''}`}
            onClick={() => setType('pemasukan')}
          >
            <span>↑</span> Pemasukan
          </button>
        </div>

        {/* Kategori */}
        <div className={styles.fieldSection}>
          <label className={styles.label}>Kategori</label>
          <div className={styles.catGrid}>
            {filteredCats.map((cat) => (
              <button
                key={cat.id}
                className={`${styles.catBtn} ${categoryId === cat.id ? styles.catActive : ''}`}
                onClick={() => setCategoryId(cat.id)}
              >{cat.name}</button>
            ))}
          </div>
        </div>

        {/* Tanggal & Catatan */}
        <div className={styles.fieldSection}>
          <label className={styles.label}>Tanggal</label>
          <input
            className={styles.input}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            max={todayStr()}
          />
        </div>

        <div className={styles.fieldSection}>
          <label className={styles.label}>
            Catatan <span className={styles.optional}>opsional</span>
          </label>
          <input
            className={styles.input}
            type="text"
            placeholder="Contoh: makan siang bareng teman"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={120}
          />
        </div>

        {error && <div className={styles.error}>⚠ {error}</div>}

        <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
          {saving
            ? <span className={styles.spinner} />
            : editing ? 'Simpan Perubahan' : 'Simpan Transaksi'}
        </button>
      </div>

      {toast && <Toast message={toast} onDone={() => { setToast(''); if (editing) navigate(-1) }} />}
    </div>
  )
}
