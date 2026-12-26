import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useDataInit } from '@/hooks/useDataInit'
import { useAuthStore } from '@/store/authStore'

export default function Layout() {
  const { user } = useAuthStore()
  // Satu listener untuk seluruh app — semua halaman baca dari Zustand store
  useDataInit(user?.uid ?? null)
  // Daftarkan listener online/offline
  useOnlineStatus()

  return (
    <div style={{ minHeight: '100dvh', paddingBottom: 'calc(64px + var(--safe-bottom))' }}>
      <Outlet />
      <BottomNav />
    </div>
  )
}
