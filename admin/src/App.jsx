import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import SignIn from './pages/auth/SignIn';
import AppLayout from './layout/AppLayout';
import Home from './pages/Dashboard/Home';
import Categories from './pages/Categories/index';
import Items from './pages/Items/index';
import Units from './pages/Items/Units';
import Tariffs from './pages/Tariffs/index';
import Borrowings from './pages/Borrowings/index';
import Returns from './pages/Returns/index';
import Users from './pages/Users/index';
import ActivityLogs from './pages/ActivityLogs/index';
import Reports from './pages/Reports/index';
import Fines from './pages/Fines/index';
import {
  canAccessPath,
  getCurrentUserRole,
  getDefaultPathByRole,
} from './utils/authSession';

// Guard: redirect ke /login jika belum ada token
function ProtectedRoute({ children, path }) {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;

  const role = getCurrentUserRole();
  if (!canAccessPath(path, role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Guard: redirect ke /dashboard jika sudah login
function GuestRoute({ children }) {
  const token = localStorage.getItem('token');
  if (!token) return children;
  const role = getCurrentUserRole();
  return <Navigate to={getDefaultPathByRole(role)} replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Root: cek token dulu, baru arahkan */}
        <Route
          path="/"
          element={
            localStorage.getItem('token')
              ? <Navigate to={getDefaultPathByRole(getCurrentUserRole())} replace />
              : <Navigate to="/login" replace />
          }
        />

        {/* Auth Routes - tidak bisa diakses jika sudah login */}
        <Route path="/login" element={<GuestRoute><SignIn /></GuestRoute>} />

        {/* Protected Routes - semua pakai AppLayout */}
        <Route
          element={
            <ProtectedRoute path="/layout">
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<ProtectedRoute path="/dashboard"><Home /></ProtectedRoute>} />
          <Route path="/borrowings" element={<ProtectedRoute path="/borrowings"><Borrowings /></ProtectedRoute>} />
          <Route path="/returns" element={<ProtectedRoute path="/returns"><Returns /></ProtectedRoute>} />
          <Route path="/items" element={<ProtectedRoute path="/items"><Items /></ProtectedRoute>} />
          <Route path="/items/:id/units" element={<ProtectedRoute path="/items"><Units /></ProtectedRoute>} />
          <Route path="/categories" element={<ProtectedRoute path="/categories"><Categories /></ProtectedRoute>} />
          <Route path="/tariffs" element={<ProtectedRoute path="/tariffs"><Tariffs /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute path="/users"><Users /></ProtectedRoute>} />
          <Route path="/activity-logs" element={<ProtectedRoute path="/activity-logs"><ActivityLogs /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute path="/reports"><Reports /></ProtectedRoute>} />
          <Route path="/fines" element={<ProtectedRoute path="/fines"><Fines /></ProtectedRoute>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

