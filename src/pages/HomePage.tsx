import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useTransactions, computeMonthSummary } from '@/hooks/useTransactions'
import { formatRupiah, NAMA_BULAN } from '@/lib/format'
import TransactionItem from '@/components/TransactionItem'
import SyncBadge from '@/components/SyncBadge'
import styles from './HomePage.module.css'

export default function HomePage() {
  const { user } = useAuthStore()
  const { transactions, loading } = useTransactions(user?.uid ?? null)
  const navigate = useNavigate()

  const now = new Date()
  const summary = computeMonthSummary(transactions, now.getFullYear(), now.getMonth() + 1)

  // Saldo keseluruhan dari semua transaksi
  const totalBalance = transactions.reduce((sum, t) =>
    t.type === 'pemasukan' ? sum + t.amount : sum - t.amount, 0)

  const recent = transactions.slice(0, 5)

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <p className={styles.greeting}>Halo, {user?.displayName || 'Pengguna'} 👋</p>
          <SyncBadge />
        </div>
      </div>

      {/* Kartu saldo */}
      <div className={styles.balanceCard}>
        <p className={styles.balanceLabel}>Saldo saat ini</p>
        <p className={styles.balanceAmount}>{formatRupiah(totalBalance)}</p>
        <div className={styles.monthBadge}>
          {NAMA_BULAN[now.getMonth()]} {now.getFullYear()}
        </div>
        <div className={styles.incomeExpense}>
          <div>
            <p className={styles.ieLabel}>Pemasukan</p>
            <p className={styles.incomeAmt}>+{formatRupiah(summary.totalIncome)}</p>
          </div>
          <div className={styles.divider} />
          <div>
            <p className={styles.ieLabel}>Pengeluaran</p>
            <p className={styles.expenseAmt}>-{formatRupiah(summary.totalExpense)}</p>
          </div>
        </div>
      </div>

      {/* Tombol tambah transaksi */}
      <button
        className={styles.addBtn}
        onClick={() => navigate('/tambah')}
      >
        + Tambah Transaksi
      </button>

      {/* Transaksi terakhir */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Transaksi Terakhir</h2>
          {transactions.length > 5 && (
            <button className={styles.seeAll} onClick={() => navigate('/transaksi')}>
              Lihat semua
            </button>
          )}
        </div>
        {loading ? (
          <p className={styles.empty}>Memuat…</p>
        ) : recent.length === 0 ? (
          <p className={styles.empty}>Belum ada transaksi. Tambahkan yang pertama!</p>
        ) : (
          recent.map((tx) => <TransactionItem key={tx.id} transaction={tx} />)
        )}
      </div>
    </div>
  )
}
