import { create } from 'zustand'
import type { SyncStatus } from '@/types'

interface SyncState {
  status: SyncStatus
  lastSaved: Date | null
  setStatus: (s: SyncStatus) => void
  markSaved: () => void
}

export const useSyncStore = create<SyncState>((set) => ({
  status: 'tersimpan',
  lastSaved: null,
  setStatus: (status) => set({ status }),
  markSaved: () => set({ status: 'tersimpan', lastSaved: new Date() }),
}))
