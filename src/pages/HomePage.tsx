import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useTransactions, computeMonthSummary } from '@/hooks/useTransactions'
import { formatRupiah, NAMA_BULAN } from '@/lib/format'
import TransactionItem from '@/components/TransactionItem'
import SyncBadge from '@/components/SyncBadge'
import styles from './HomePage.module.css'

function BalanceSkeleton() {
  return (
    <div className={styles.balanceCard}>
      <div className={`skeleton ${styles.skLine}`} style={{ width: 100, height: 14, marginBottom: 10 }} />
      <div className={`skeleton ${styles.skLine}`} style={{ width: 180, height: 36, marginBottom: 18 }} />
      <div style={{ display: 'flex', gap: 20 }}>
        <div className={`skeleton ${styles.skLine}`} style={{ width: 90, height: 40 }} />
        <div className={`skeleton ${styles.skLine}`} style={{ width: 90, height: 40 }} />
      </div>
    </div>
  )
}

function RecentSkeleton() {
  return (
    <div className={styles.section}>
      {[1, 2, 3].map((i) => (
        <div key={i} className={styles.skRow}>
          <div>
            <div className={`skeleton ${styles.skLine}`} style={{ width: 100, height: 14, marginBottom: 6 }} />
            <div className={`skeleton ${styles.skLine}`} style={{ width: 70, height: 11 }} />
          </div>
          <div className={`skeleton ${styles.skLine}`} style={{ width: 80, height: 18 }} />
        </div>
      ))}
    </div>
  )
}

export default function HomePage() {
  const { user } = useAuthStore()
  const { transactions, loading } = useTransactions()
  const navigate = useNavigate()

  const now = useMemo(() => new Date(), [])

  const summary = useMemo(
    () => computeMonthSummary(transactions, now.getFullYear(), now.getMonth() + 1),
    [transactions, now],
  )

  const totalBalance = useMemo(
    () => transactions.reduce((sum, t) => t.type === 'pemasukan' ? sum + t.amount : sum - t.amount, 0),
    [transactions],
  )

  const recent = useMemo(() => transactions.slice(0, 5), [transactions])

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <p className={styles.greeting}>Halo, {user?.displayName || 'Pengguna'} 👋</p>
          <SyncBadge />
        </div>
        <button className={styles.addFab} onClick={() => navigate('/tambah')} aria-label="Tambah transaksi">
          <span className={styles.fabPlus}>＋</span>
        </button>
      </div>

      {/* Kartu saldo */}
      {loading ? <BalanceSkeleton /> : (
        <div className={styles.balanceCard}>
          <p className={styles.balanceLabel}>Saldo saat ini</p>
          <p className={styles.balanceAmount}>{formatRupiah(totalBalance)}</p>
          <div className={styles.monthBadge}>
            {NAMA_BULAN[now.getMonth()]} {now.getFullYear()}
          </div>
          <div className={styles.incomeExpense}>
            <div className={styles.ieItem}>
              <span className={styles.ieDot} style={{ background: 'rgba(255,255,255,0.5)' }} />
              <div>
                <p className={styles.ieLabel}>Pemasukan</p>
                <p className={styles.incomeAmt}>+{formatRupiah(summary.totalIncome)}</p>
              </div>
            </div>
            <div className={styles.divider} />
            <div className={styles.ieItem}>
              <span className={styles.ieDot} style={{ background: 'rgba(255,255,255,0.3)' }} />
              <div>
                <p className={styles.ieLabel}>Pengeluaran</p>
                <p className={styles.expenseAmt}>−{formatRupiah(summary.totalExpense)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tombol tambah transaksi (di bawah kartu, mobile-friendly) */}
      <button className={styles.addBtn} onClick={() => navigate('/tambah')}>
        <span>＋</span> Tambah Transaksi
      </button>

      {/* Transaksi terakhir */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Transaksi Terakhir</h2>
        {transactions.length > 5 && (
          <button className={styles.seeAll} onClick={() => navigate('/transaksi')}>
            Lihat semua →
          </button>
        )}
      </div>

      {loading ? <RecentSkeleton /> : (
        <div className={styles.section}>
          {recent.length === 0 ? (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>📭</span>
              <p className={styles.emptyText}>Belum ada transaksi.</p>
              <p className={styles.emptyHint}>Ketuk tombol di atas untuk mulai mencatat.</p>
            </div>
          ) : (
            recent.map((tx) => <TransactionItem key={tx.id} transaction={tx} />)
          )}
        </div>
      )}
    </div>
  )
}
