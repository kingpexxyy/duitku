import { useSyncStore } from '@/store/syncStore'

const labels: Record<string, { text: string; color: string }> = {
  tersimpan: { text: '✓ Tersimpan', color: '#1a7f5a' },
  menyimpan: { text: '↑ Menyimpan…', color: '#888' },
  offline: { text: '⚠ Offline – akan disinkronkan', color: '#d97706' },
  error: { text: '✕ Gagal menyimpan', color: '#dc2626' },
}

export default function SyncBadge() {
  const { status, lastSaved } = useSyncStore()
  const { text, color } = labels[status] ?? labels.tersimpan

  return (
    <span style={{ fontSize: 12, color, letterSpacing: 0.2 }}>
      {text}
      {status === 'tersimpan' && lastSaved && (
        <span style={{ color: '#aaa', marginLeft: 4 }}>
          {lastSaved.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
        </span>
      )}
    </span>
  )
}
