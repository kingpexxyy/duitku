import { useMemo, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useTransactions, deleteTransaction } from '@/hooks/useTransactions'
import TransactionItem from '@/components/TransactionItem'
import Toast from '@/components/Toast'
import type { Transaction } from '@/types'
import styles from './TransactionsPage.module.css'

const PAGE_SIZE = 30

export default function TransactionsPage() {
  const { user } = useAuthStore()
  const { transactions, loading } = useTransactions()
  const navigate = useNavigate()
  const [toast, setToast] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<Transaction | null>(null)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  // Slice dulu baru group — hindari grouping seluruh data
  const visibleTx = useMemo(() => transactions.slice(0, visibleCount), [transactions, visibleCount])

  const grouped = useMemo(() => {
    const g: Record<string, Transaction[]> = {}
    for (const tx of visibleTx) {
      if (!g[tx.date]) g[tx.date] = []
      g[tx.date].push(tx)
    }
    return g
  }, [visibleTx])

  const hasMore = visibleCount < transactions.length

  const handleDelete = useCallback(async (tx: Transaction) => {
    try {
      await deleteTransaction(user!.uid, tx.id)
      setToast('Transaksi dihapus')
    } catch {
      setToast('Gagal menghapus')
    } finally {
      setConfirmDelete(null)
    }
  }, [user])

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Transaksi</h1>
        {!loading && transactions.length > 0 && (
          <span className={styles.count}>{transactions.length} transaksi</span>
        )}
      </div>

      {loading ? (
        <div className={styles.skeletonWrap}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className={styles.skRow}>
              <div>
                <div className={`skeleton ${styles.skLine}`} style={{ width: 110, height: 14, marginBottom: 7 }} />
                <div className={`skeleton ${styles.skLine}`} style={{ width: 70, height: 11 }} />
              </div>
              <div className={`skeleton ${styles.skLine}`} style={{ width: 90, height: 18 }} />
            </div>
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📭</span>
          <p className={styles.emptyText}>Belum ada transaksi</p>
          <p className={styles.emptyHint}>Tambahkan transaksi pertama Anda dari Beranda.</p>
        </div>
      ) : (
        <>
          {Object.entries(grouped).map(([date, txs]) => (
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
          ))}

          {hasMore && (
            <button
              className={styles.loadMore}
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            >
              Muat {Math.min(PAGE_SIZE, transactions.length - visibleCount)} transaksi lagi
            </button>
          )}
        </>
      )}

      {/* Confirm delete */}
      {confirmDelete && (
        <div className={styles.overlay} onClick={() => setConfirmDelete(null)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.dialogIcon}>🗑</div>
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
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Hari ini'
  if (date.toDateString() === yesterday.toDateString()) return 'Kemarin'
  return date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
