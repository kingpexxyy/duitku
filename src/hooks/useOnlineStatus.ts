import { useEffect, useState } from 'react'
import { useSyncStore } from '@/store/syncStore'

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const { setStatus, status } = useSyncStore()

  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true)
      if (status === 'offline') setStatus('tersimpan')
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
  }, [setStatus, status])

  return isOnline
}
