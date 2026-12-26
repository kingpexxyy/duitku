import { useState, useMemo } from 'react'
import { useTransactions, computeMonthSummary } from '@/hooks/useTransactions'
import { formatRupiah, NAMA_BULAN } from '@/lib/format'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import styles from './SummaryPage.module.css'

const COLORS = [
  '#16a06a', '#1db97b', '#3bb88a', '#56c99e',
  '#75d9b2', '#94e8c8', '#b3f0dc', '#d4f7ee',
]

export default function SummaryPage() {
  const { transactions } = useTransactions()

  const now = useMemo(() => new Date(), [])
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)

  const summary = useMemo(
    () => computeMonthSummary(transactions, year, month),
    [transactions, year, month],
  )

  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1

  function prevMonth() {
    if (month === 1) { setMonth(12); setYear((y) => y - 1) }
    else setMonth((m) => m - 1)
  }
  function nextMonth() {
    if (isCurrentMonth) return
    if (month === 12) { setMonth(1); setYear((y) => y + 1) }
    else setMonth((m) => m + 1)
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Ringkasan</h1>
      </div>

      {/* Month picker */}
      <div className={styles.monthPicker}>
        <button className={styles.arrow} onClick={prevMonth} aria-label="Bulan sebelumnya">‹</button>
        <span className={styles.monthLabel}>{NAMA_BULAN[month - 1]} {year}</span>
        <button
          className={styles.arrow}
          onClick={nextMonth}
          disabled={isCurrentMonth}
          aria-label="Bulan berikutnya"
          style={{ opacity: isCurrentMonth ? 0.3 : 1 }}
        >›</button>
      </div>

      {/* Total cards */}
      <div className={styles.cards}>
        <div className={styles.incomeCard}>
          <span className={styles.cardIcon}>↑</span>
          <div>
            <p className={styles.cardLabel}>Pemasukan</p>
            <p className={styles.cardAmount}>{formatRupiah(summary.totalIncome)}</p>
          </div>
        </div>
        <div className={styles.expenseCard}>
          <span className={styles.cardIcon}>↓</span>
          <div>
            <p className={styles.cardLabel}>Pengeluaran</p>
            <p className={styles.cardAmount}>{formatRupiah(summary.totalExpense)}</p>
          </div>
        </div>
      </div>

      {/* Net balance */}
      <div className={styles.netCard}>
        <span className={styles.netLabel}>Selisih bulan ini</span>
        <span
          className={styles.netAmount}
          style={{ color: summary.balance >= 0 ? 'var(--color-income)' : 'var(--color-expense)' }}
        >
          {summary.balance >= 0 ? '+' : ''}{formatRupiah(summary.balance)}
        </span>
      </div>

      {/* Category breakdown */}
      {summary.byCategory.length > 0 ? (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Pengeluaran per Kategori</h2>
          <div className={styles.chartWrap}>
            <ResponsiveContainer width="100%" height={Math.max(160, summary.byCategory.length * 44)}>
              <BarChart
                data={summary.byCategory}
                layout="vertical"
                margin={{ left: 4, right: 20, top: 4, bottom: 4 }}
              >
                <XAxis
                  type="number"
                  tickFormatter={(v: number) => v >= 1_000_000
                    ? `${(v / 1_000_000).toFixed(1)}Jt`
                    : `${(v / 1000).toFixed(0)}K`}
                  tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="categoryName"
                  tick={{ fontSize: 12, fill: 'var(--color-text)', fontWeight: 600 }}
                  width={76}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: number) => [formatRupiah(value), 'Total']}
                  contentStyle={{
                    borderRadius: 12,
                    fontSize: 13,
                    border: 'none',
                    boxShadow: 'var(--shadow-md)',
                    color: 'var(--color-text)',
                  }}
                />
                <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                  {summary.byCategory.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className={styles.catList}>
            {summary.byCategory.map((cat, i) => {
              const pct = summary.totalExpense > 0
                ? Math.round((cat.total / summary.totalExpense) * 100) : 0
              return (
                <div key={cat.categoryId} className={styles.catRow}>
                  <span className={styles.catDot} style={{ background: COLORS[i % COLORS.length] }} />
                  <span className={styles.catName}>{cat.categoryName}</span>
                  <div className={styles.catBar}>
                    <div className={styles.catBarFill} style={{ width: `${pct}%`, background: COLORS[i % COLORS.length] }} />
                  </div>
                  <span className={styles.catPct}>{pct}%</span>
                  <span className={styles.catAmount}>{formatRupiah(cat.total)}</span>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📊</span>
          <p className={styles.emptyText}>Belum ada pengeluaran</p>
          <p className={styles.emptyHint}>Tambahkan transaksi pengeluaran bulan ini.</p>
        </div>
      )}
    </div>
  )
}
