import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { usePOSStore } from './store/usePOSStore';
import Login from './pages/Login';
import ActiveSale from './pages/ActiveSale';
import CloseShift from './pages/CloseShift';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const employeeId = usePOSStore((s) => s.employeeId);
  if (!employeeId) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/active-sale"
          element={
            <RequireAuth>
              <ActiveSale />
            </RequireAuth>
          }
        />
        <Route
          path="/close-shift"
          element={
            <RequireAuth>
              <CloseShift />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
