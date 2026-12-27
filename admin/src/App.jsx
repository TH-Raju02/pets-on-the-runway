import { createBrowserRouter, RouterProvider, Outlet, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth.jsx';
import Layout from './Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import BookingsList from './pages/BookingsList.jsx';
import BookingDetail from './pages/BookingDetail.jsx';
import ApplicationsList from './pages/ApplicationsList.jsx';
import ApplicationDetail from './pages/ApplicationDetail.jsx';
import ContactContent from './pages/content/ContactContent.jsx';
import TextContent from './pages/content/TextContent.jsx';
import FaqContent from './pages/content/FaqContent.jsx';
import ReviewsContent from './pages/content/ReviewsContent.jsx';
import Account from './pages/Account.jsx';
import { Loading } from './components.jsx';
import './styles.css';

function Protected({ children }) {
  const { admin, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <Loading />;
  if (!admin) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  return children;
}

function Root() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      { path: 'login', element: <Login /> },
      {
        element: (
          <Protected>
            <Layout />
          </Protected>
        ),
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'bookings', element: <BookingsList /> },
          { path: 'bookings/:id', element: <BookingDetail /> },
          { path: 'breeders', element: <ApplicationsList kind="breeders" /> },
          { path: 'breeders/:id', element: <ApplicationDetail kind="breeders" /> },
          { path: 'nannies', element: <ApplicationsList kind="nannies" /> },
          { path: 'nannies/:id', element: <ApplicationDetail kind="nannies" /> },
          { path: 'content', element: <Navigate to="/content/contact" replace /> },
          { path: 'content/contact', element: <ContactContent /> },
          { path: 'content/privacy', element: <TextContent contentKey="privacy" heading="Privacy Policy" /> },
          { path: 'content/terms', element: <TextContent contentKey="terms" heading="Terms & Conditions" /> },
          { path: 'content/faq', element: <FaqContent /> },
          { path: 'content/reviews', element: <ReviewsContent /> },
          { path: 'account', element: <Account /> },
          { path: '*', element: <Navigate to="/" replace /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
