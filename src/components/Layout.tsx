import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'

export default function Layout() {
  useOnlineStatus() // register online/offline listeners
  return (
    <div style={{ minHeight: '100dvh', paddingBottom: 'calc(64px + env(safe-area-inset-bottom))' }}>
      <Outlet />
      <BottomNav />
    </div>
  )
}
