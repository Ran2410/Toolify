import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useAuth, AuthProvider } from './context/AuthContext'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import Items from './pages/Items'
import MyBorrowings from './pages/MyBorrowings'
import Return from './pages/Return'
import Profile from './pages/Profile'
import Fines from './pages/Fines'
import Layout from './components/Layout'
import LoadingSpinner from './components/LoadingSpinner'

function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner /></div>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'user') return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-500 text-sm">Akses ditolak. Halaman ini hanya untuk peminjam.</p>
        <button
          onClick={() => { localStorage.removeItem('token'); window.location.reload() }}
          className="mt-3 px-4 py-2 bg-violet-600 text-white text-sm rounded-xl"
        >Keluar</button>
      </div>
    </div>
  )
  return <Outlet />
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/items" element={<Items />} />
            <Route path="/borrowings" element={<MyBorrowings />} />
            <Route path="/returns" element={<Return />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/fines" element={<Fines />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
