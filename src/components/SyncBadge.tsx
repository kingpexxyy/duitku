import { useSyncStore } from '@/store/syncStore'

const labels: Record<string, { text: string; color: string }> = {
  tersimpan: { text: '✓ Tersimpan',              color: 'var(--color-income)' },
  menyimpan: { text: '↑ Menyimpan…',             color: 'var(--color-text-muted)' },
  offline:   { text: '⚠ Offline',                color: '#d97706' },
  error:     { text: '✕ Gagal menyimpan',        color: 'var(--color-expense)' },
}

export default function SyncBadge() {
  // Selector granular — tidak trigger re-render saat field lain di store berubah
  const status    = useSyncStore((s) => s.status)
  const lastSaved = useSyncStore((s) => s.lastSaved)

  const { text, color } = labels[status] ?? labels.tersimpan

  return (
    <span style={{ fontSize: 12, color, fontWeight: 500 }}>
      {text}
      {status === 'tersimpan' && lastSaved && (
        <span style={{ color: 'var(--color-text-muted)', marginLeft: 4, fontWeight: 400 }}>
          {lastSaved.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
        </span>
      )}
    </span>
  )
}
