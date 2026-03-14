import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login            from './pages/Login';
import Signup           from './pages/Signup';
import Dashboard        from './pages/Dashboard';
import CodeInterview    from './pages/CodeInterview';
import VideoInterview   from './pages/VideoInterview';
import PerformanceReport from './pages/PerformanceReport';

const Protected = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader">Loading...</div>;
  return user ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
        <Routes>
          <Route path="/login"  element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/"       element={<Protected><Dashboard /></Protected>} />
          <Route path="/code"   element={<Protected><CodeInterview /></Protected>} />
          <Route path="/video"  element={<Protected><VideoInterview /></Protected>} />
          <Route path="/report" element={<Protected><PerformanceReport /></Protected>} />
          <Route path="*"       element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
