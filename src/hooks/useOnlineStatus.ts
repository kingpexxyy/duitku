import { useEffect, useState } from 'react'
import { useSyncStore } from '@/store/syncStore'

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  // Selector granular — hanya subscribe ke setStatus, bukan seluruh store
  const setStatus = useSyncStore((s) => s.setStatus)

  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true)
      // Baca status terkini langsung dari store tanpa menjadikannya dependency
      if (useSyncStore.getState().status === 'offline') setStatus('tersimpan')
    }
    const goOffline = () => {
      setIsOnline(false)
      setStatus('offline')
    }
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [setStatus])

  return isOnline
}
