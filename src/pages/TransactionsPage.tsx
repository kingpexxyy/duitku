import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useTransactions, deleteTransaction } from '@/hooks/useTransactions'
import TransactionItem from '@/components/TransactionItem'
import Toast from '@/components/Toast'
import type { Transaction } from '@/types'
import styles from './TransactionsPage.module.css'

export default function TransactionsPage() {
  const { user } = useAuthStore()
  const { transactions, loading } = useTransactions(user?.uid ?? null)
  const navigate = useNavigate()
  const [toast, setToast] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<Transaction | null>(null)

  async function handleDelete(tx: Transaction) {
    try {
      await deleteTransaction(user!.uid, tx.id)
      setToast('Transaksi dihapus')
    } catch {
      setToast('Gagal menghapus')
    } finally {
      setConfirmDelete(null)
    }
  }

  // Group by date
  const grouped: Record<string, Transaction[]> = {}
  for (const tx of transactions) {
    if (!grouped[tx.date]) grouped[tx.date] = []
    grouped[tx.date].push(tx)
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Transaksi</h1>
      </div>

      {loading ? (
        <p className={styles.empty}>Memuat…</p>
      ) : transactions.length === 0 ? (
        <p className={styles.empty}>Belum ada transaksi.</p>
      ) : (
        Object.entries(grouped).map(([date, txs]) => (
          <div key={date} className={styles.group}>
            <p className={styles.dateLabel}>{formatGroupDate(date)}</p>
            <div className={styles.card}>
              {txs.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  onEdit={(t) => navigate('/tambah', { state: { editing: t } })}
                  onDelete={(t) => setConfirmDelete(t)}
                />
              ))}
            </div>
          </div>
        ))
      )}

      {/* Confirm delete dialog */}
      {confirmDelete && (
        <div className={styles.overlay} onClick={() => setConfirmDelete(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <p className={styles.dialogTitle}>Hapus transaksi?</p>
            <p className={styles.dialogMsg}>Tindakan ini tidak bisa dibatalkan.</p>
            <div className={styles.dialogBtns}>
              <button className={styles.cancelBtn} onClick={() => setConfirmDelete(null)}>Batal</button>
              <button className={styles.deleteBtn} onClick={() => handleDelete(confirmDelete)}>Hapus</button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </div>
  )
}

function formatGroupDate(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const today = new Date()
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return 'Hari ini'
  if (date.toDateString() === yesterday.toDateString()) return 'Kemarin'
  return date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
