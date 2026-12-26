import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useTransactions, computeMonthSummary } from '@/hooks/useTransactions'
import { formatRupiah, NAMA_BULAN } from '@/lib/format'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import styles from './SummaryPage.module.css'

const COLORS = [
  '#1a7f5a', '#22a373', '#3bb88a', '#56c99e', '#75d9b2',
  '#94e8c8', '#b3f0dc', '#d4f7ee',
]

export default function SummaryPage() {
  const { user } = useAuthStore()
  const { transactions } = useTransactions(user?.uid ?? null)

  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)

  const summary = computeMonthSummary(transactions, year, month)

  function prevMonth() {
    if (month === 1) { setMonth(12); setYear((y) => y - 1) }
    else setMonth((m) => m - 1)
  }
  function nextMonth() {
    const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1
    if (isCurrentMonth) return
    if (month === 12) { setMonth(1); setYear((y) => y + 1) }
    else setMonth((m) => m + 1)
  }

  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Ringkasan</h1>
      </div>

      {/* Month picker */}
      <div className={styles.monthPicker}>
        <button className={styles.arrow} onClick={prevMonth}>‹</button>
        <span className={styles.monthLabel}>{NAMA_BULAN[month - 1]} {year}</span>
        <button
          className={styles.arrow}
          onClick={nextMonth}
          disabled={isCurrentMonth}
          style={{ opacity: isCurrentMonth ? 0.3 : 1 }}
        >›</button>
      </div>

      {/* Total cards */}
      <div className={styles.cards}>
        <div className={`${styles.card} ${styles.incomeCard}`}>
          <p className={styles.cardLabel}>Pemasukan</p>
          <p className={styles.cardAmount}>{formatRupiah(summary.totalIncome)}</p>
        </div>
        <div className={`${styles.card} ${styles.expenseCard}`}>
          <p className={styles.cardLabel}>Pengeluaran</p>
          <p className={styles.cardAmount}>{formatRupiah(summary.totalExpense)}</p>
        </div>
      </div>

      {/* Net balance */}
      <div className={styles.netCard}>
        <span className={styles.netLabel}>Selisih bulan ini</span>
        <span
          className={styles.netAmount}
          style={{ color: summary.balance >= 0 ? '#1a7f5a' : '#dc2626' }}
        >
          {summary.balance >= 0 ? '+' : ''}{formatRupiah(summary.balance)}
        </span>
      </div>

      {/* Category breakdown */}
      {summary.byCategory.length > 0 ? (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Pengeluaran per Kategori</h2>
          <ResponsiveContainer width="100%" height={Math.max(180, summary.byCategory.length * 48)}>
            <BarChart
              data={summary.byCategory}
              layout="vertical"
              margin={{ left: 8, right: 16, top: 4, bottom: 4 }}
            >
              <XAxis
                type="number"
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="categoryName"
                tick={{ fontSize: 13, fill: '#374151', fontWeight: 600 }}
                width={80}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value: number) => [formatRupiah(value), 'Total']}
                contentStyle={{ borderRadius: 10, fontSize: 13, border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                {summary.byCategory.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Category list */}
          <div className={styles.catList}>
            {summary.byCategory.map((cat, i) => (
              <div key={cat.categoryId} className={styles.catRow}>
                <span
                  className={styles.catDot}
                  style={{ background: COLORS[i % COLORS.length] }}
                />
                <span className={styles.catName}>{cat.categoryName}</span>
                <span className={styles.catAmount}>{formatRupiah(cat.total)}</span>
                <span className={styles.catPct}>
                  {summary.totalExpense > 0
                    ? Math.round((cat.total / summary.totalExpense) * 100)
                    : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className={styles.empty}>Belum ada pengeluaran bulan ini.</p>
      )}
    </div>
  )
}
