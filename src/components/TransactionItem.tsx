import { memo } from 'react'
import { formatRupiah, formatTanggal } from '@/lib/format'
import type { Transaction } from '@/types'
import styles from './TransactionItem.module.css'

interface Props {
  transaction: Transaction
  onEdit?: (tx: Transaction) => void
  onDelete?: (tx: Transaction) => void
}

const TransactionItem = memo(function TransactionItem({ transaction: tx, onEdit, onDelete }: Props) {
  const isIncome = tx.type === 'pemasukan'
  return (
    <div className={styles.item}>
      <div className={`${styles.dot} ${isIncome ? styles.dotIncome : styles.dotExpense}`} />
      <div className={styles.left}>
        <span className={styles.category}>{tx.categoryName}</span>
        {tx.note && <span className={styles.note}>{tx.note}</span>}
        <span className={styles.date}>{formatTanggal(tx.date)}</span>
      </div>
      <div className={styles.right}>
        <span className={`${styles.amount} ${isIncome ? styles.income : styles.expense}`}>
          {isIncome ? '+' : '−'}{formatRupiah(tx.amount)}
        </span>
        {(onEdit || onDelete) && (
          <div className={styles.actions}>
            {onEdit && (
              <button className={styles.actionBtn} onClick={() => onEdit(tx)} aria-label="Edit transaksi">✏️</button>
            )}
            {onDelete && (
              <button className={`${styles.actionBtn} ${styles.del}`} onClick={() => onDelete(tx)} aria-label="Hapus transaksi">🗑</button>
            )}
          </div>
        )}
      </div>
    </div>
  )
})

export default TransactionItem
