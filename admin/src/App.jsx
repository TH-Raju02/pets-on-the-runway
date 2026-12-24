import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth.jsx';
import Layout from './Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import BookingsList from './pages/BookingsList.jsx';
import BookingDetail from './pages/BookingDetail.jsx';
import ApplicationsList from './pages/ApplicationsList.jsx';
import ApplicationDetail from './pages/ApplicationDetail.jsx';
import { Loading } from './components.jsx';
import './styles.css';

function Protected({ children }) {
  const { admin, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <Loading />;
  if (!admin) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            element={
              <Protected>
                <Layout />
              </Protected>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="bookings" element={<BookingsList />} />
            <Route path="bookings/:id" element={<BookingDetail />} />
            <Route path="breeders" element={<ApplicationsList kind="breeders" />} />
            <Route path="breeders/:id" element={<ApplicationDetail kind="breeders" />} />
            <Route path="nannies" element={<ApplicationsList kind="nannies" />} />
            <Route path="nannies/:id" element={<ApplicationDetail kind="nannies" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
