import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from './Navbar';

/**
 * Layout for all logged-in app routes.
 * - Shows the auth-aware feature navbar (Dashboard, Shipments, Tracking,
 *   Documents, Wallet, Profile, Contact + Logout).
 * - Redirects unauthenticated users to /auth (no white screen / no 404).
 */
export default function ProtectedLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="animate-spin inline-block h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}
