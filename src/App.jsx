import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NewScan from './pages/NewScan';
import ScanHistory from './pages/ScanHistory';
import ScanDetails from './pages/ScanDetails';
import RiskAnalysis from './pages/RiskAnalysis';
import ActionCentre from './pages/ActionCentre';
import Profile from './pages/Profile';
import Alerts from './pages/Alerts';
import Monitor from './pages/Monitor';
import EmailExposure from './pages/EmailExposure';
import UrlSafety from './pages/UrlSafety';
import BrowserSecurity from './pages/BrowserSecurity';
import Landing from './pages/Landing';
import Layout from './components/layout/Layout';
import LoadingScreen from './components/ui/LoadingScreen';
import { AuthProvider, useAuth } from './context/AuthContext';

function Protected({ children }) {
  const { token, isReady } = useAuth();
  const location = useLocation();
  if (!isReady) return <LoadingScreen />;
  return token ? children : <Navigate to="/login" replace state={{ from: location }} />;
}

function PublicOnly({ children }) {
  const { token, isReady } = useAuth();
  if (!isReady) return <LoadingScreen />;
  return token ? <Navigate to="/dashboard" replace /> : children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
      <Route
        element={<Protected><Layout /></Protected>}
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="scan" element={<NewScan />} />
        <Route path="history" element={<ScanHistory />} />
        <Route path="scan/:scanId" element={<ScanDetails />} />
        <Route path="risk" element={<RiskAnalysis />} />
        <Route path="actions" element={<ActionCentre />} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="monitor" element={<Monitor />} />
        <Route path="email-exposure" element={<EmailExposure />} />
        <Route path="url-safety" element={<UrlSafety />} />
        <Route path="browser-security" element={<BrowserSecurity />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}
