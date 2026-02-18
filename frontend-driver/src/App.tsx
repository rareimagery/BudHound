import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Deliveries from './pages/Deliveries';
import ActiveDelivery from './pages/ActiveDelivery';
import Complete from './pages/Complete';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('driver_token');
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/deliveries" element={<RequireAuth><Deliveries /></RequireAuth>} />
        <Route path="/active" element={<RequireAuth><ActiveDelivery /></RequireAuth>} />
        <Route path="/complete" element={<RequireAuth><Complete /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
