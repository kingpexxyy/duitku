import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useAuthInit } from '@/hooks/useAuth'
import Layout from '@/components/Layout'

// Lazy-load semua halaman — setiap halaman jadi chunk terpisah
// SummaryPage (recharts ~150KB) tidak masuk bundle utama
const AuthPage           = lazy(() => import('@/pages/AuthPage'))
const HomePage           = lazy(() => import('@/pages/HomePage'))
const AddTransactionPage = lazy(() => import('@/pages/AddTransactionPage'))
const TransactionsPage   = lazy(() => import('@/pages/TransactionsPage'))
const SummaryPage        = lazy(() => import('@/pages/SummaryPage'))
const SettingsPage       = lazy(() => import('@/pages/SettingsPage'))

function PageLoader() {
  return (
    <div style={{
      minHeight: '60vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <span style={{ width: 32, height: 32, border: '3px solid #e8ecf0', borderTopColor: 'var(--color-primary)', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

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
      background: 'var(--color-primary-light)',
      gap: 14,
    }}>
      <div style={{ fontSize: 52, lineHeight: 1 }}>💰</div>
      <p style={{ color: 'var(--color-primary)', fontWeight: 800, fontSize: 22, margin: 0, letterSpacing: '-0.3px' }}>
        Duitku
      </p>
    </div>
  )
}

export default function App() {
  useAuthInit()

  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/"           element={<HomePage />} />
            <Route path="/tambah"     element={<AddTransactionPage />} />
            <Route path="/transaksi"  element={<TransactionsPage />} />
            <Route path="/ringkasan"  element={<SummaryPage />} />
            <Route path="/pengaturan" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
