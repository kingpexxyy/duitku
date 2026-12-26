import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useCategories, addCategory, updateCategory, deleteCategory } from '@/hooks/useCategories'
import { signOut } from '@/hooks/useAuth'
import Toast from '@/components/Toast'
import type { TransactionType, Category } from '@/types'
import styles from './SettingsPage.module.css'

export default function SettingsPage() {
  const { user } = useAuthStore()
  const { categories } = useCategories()
  const [toast, setToast] = useState('')
  const [editingCat, setEditingCat] = useState<Category | null>(null)
  const [editName, setEditName] = useState('')
  const [addType, setAddType] = useState<TransactionType>('pengeluaran')
  const [addName, setAddName] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)

  const incomeCategories = categories.filter((c) => c.type === 'pemasukan')
  const expenseCategories = categories.filter((c) => c.type === 'pengeluaran')

  // ── fix: try/catch pada semua operasi kategori ────────────────────────
  async function handleUpdateCat() {
    if (!editingCat || !editName.trim()) return
    try {
      await updateCategory(user!.uid, editingCat.id, editName.trim())
      setEditingCat(null)
      setToast('Kategori diperbarui')
    } catch {
      setToast('Gagal memperbarui kategori')
    }
  }

  async function handleDeleteCat(cat: Category) {
    try {
      await deleteCategory(user!.uid, cat.id)
      setToast('Kategori dihapus')
    } catch {
      setToast('Gagal menghapus kategori')
    }
  }

  async function handleAddCat() {
    if (!addName.trim()) return
    try {
      await addCategory(user!.uid, addName.trim(), addType)
      setAddName('')
      setShowAdd(false)
      setToast('Kategori ditambahkan')
    } catch {
      setToast('Gagal menambahkan kategori')
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Pengaturan</h1>
      </div>

      {/* Profile */}
      <div className={styles.section}>
        <div className={styles.profileRow}>
          <div className={styles.avatar}>
            {user?.displayName?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <div>
            <p className={styles.profileName}>{user?.displayName ?? 'Pengguna'}</p>
            <p className={styles.profileEmail}>{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Kategori</h2>
          <button className={styles.addCatBtn} onClick={() => setShowAdd(true)}>+ Tambah</button>
        </div>

        <p className={styles.catTypeLabel}>Pemasukan</p>
        {incomeCategories.map((cat) => (
          <CategoryRow
            key={cat.id}
            cat={cat}
            onEdit={() => { setEditingCat(cat); setEditName(cat.name) }}
            onDelete={() => handleDeleteCat(cat)}
          />
        ))}

        <p className={styles.catTypeLabel}>Pengeluaran</p>
        {expenseCategories.map((cat) => (
          <CategoryRow
            key={cat.id}
            cat={cat}
            onEdit={() => { setEditingCat(cat); setEditName(cat.name) }}
            onDelete={() => handleDeleteCat(cat)}
          />
        ))}
      </div>

      {/* Logout */}
      <div className={styles.section}>
        <button className={styles.logoutBtn} onClick={() => setConfirmLogout(true)}>
          Keluar dari akun
        </button>
      </div>

      {/* Edit modal */}
      {editingCat && (
        <div className={styles.overlay} onClick={() => setEditingCat(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>Ubah nama kategori</h3>
            <input
              className={styles.modalInput}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleUpdateCat()}
            />
            <div className={styles.modalBtns}>
              <button className={styles.cancelBtn} onClick={() => setEditingCat(null)}>Batal</button>
              <button className={styles.confirmBtn} onClick={handleUpdateCat}>Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* Add modal */}
      {showAdd && (
        <div className={styles.overlay} onClick={() => setShowAdd(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>Tambah kategori</h3>
            <div className={styles.typeToggle}>
              <button
                className={`${styles.typeBtn} ${addType === 'pemasukan' ? styles.incomeActive : ''}`}
                onClick={() => setAddType('pemasukan')}
              >Pemasukan</button>
              <button
                className={`${styles.typeBtn} ${addType === 'pengeluaran' ? styles.expenseActive : ''}`}
                onClick={() => setAddType('pengeluaran')}
              >Pengeluaran</button>
            </div>
            <input
              className={styles.modalInput}
              placeholder="Nama kategori"
              value={addName}
              onChange={(e) => setAddName(e.target.value)}
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleAddCat()}
            />
            <div className={styles.modalBtns}>
              <button className={styles.cancelBtn} onClick={() => setShowAdd(false)}>Batal</button>
              <button className={styles.confirmBtn} onClick={handleAddCat}>Tambah</button>
            </div>
          </div>
        </div>
      )}

      {/* Logout confirm */}
      {confirmLogout && (
        <div className={styles.overlay} onClick={() => setConfirmLogout(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>Keluar dari akun?</h3>
            <p className={styles.modalMsg}>Data Anda tersimpan aman di cloud.</p>
            <div className={styles.modalBtns}>
              <button className={styles.cancelBtn} onClick={() => setConfirmLogout(false)}>Batal</button>
              <button className={styles.deleteBtn} onClick={signOut}>Keluar</button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </div>
  )
}

function CategoryRow({ cat, onEdit, onDelete }: {
  cat: Category; onEdit: () => void; onDelete: () => void
}) {
  return (
    <div className={styles.catRow}>
      <span className={styles.catName}>{cat.name}</span>
      <div className={styles.catActions}>
        <button className={styles.iconBtn} onClick={onEdit} aria-label="Edit">✏️</button>
        <button className={styles.iconBtn} onClick={onDelete} aria-label="Hapus">🗑</button>
      </div>
    </div>
  )
}
