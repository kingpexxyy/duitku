import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useAuthInit } from '@/hooks/useAuth'
import Layout from '@/components/Layout'
import AuthPage from '@/pages/AuthPage'
import HomePage from '@/pages/HomePage'
import AddTransactionPage from '@/pages/AddTransactionPage'
import TransactionsPage from '@/pages/TransactionsPage'
import SummaryPage from '@/pages/SummaryPage'
import SettingsPage from '@/pages/SettingsPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthStore()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/auth" replace />
  return <>{children}</>
}

function LoadingScreen() {
  return (
    <div style={{
      minHeight: '100dvh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f0fdf8',
      gap: 12,
    }}>
      <span style={{ fontSize: 48 }}>💰</span>
      <p style={{ color: '#1a7f5a', fontWeight: 700, fontSize: 18, margin: 0 }}>Duitku</p>
    </div>
  )
}

export default function App() {
  useAuthInit()

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<HomePage />} />
          <Route path="/tambah" element={<AddTransactionPage />} />
          <Route path="/transaksi" element={<TransactionsPage />} />
          <Route path="/ringkasan" element={<SummaryPage />} />
          <Route path="/pengaturan" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
