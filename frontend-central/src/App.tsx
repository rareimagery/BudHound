import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store/useStore';

// Pages
import AgeGate from './pages/AgeGate';
import Login from './pages/Login';
import StoreDiscovery from './pages/StoreDiscovery';
import StoreDetail from './pages/StoreDetail';
import CrossStoreSearch from './pages/CrossStoreSearch';
import Cart from './pages/Cart';
import Account from './pages/Account';
import OrderTracking from './pages/OrderTracking';

// Components
import Header from './components/Header';

function RequireAge({ children }: { children: React.ReactNode }) {
  const ageConfirmed = useStore((s) => s.ageConfirmed);
  if (!ageConfirmed) return <AgeGate />;
  return <>{children}</>;
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <RequireAge>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<StoreDiscovery />} />
              <Route path="/login" element={<Login />} />
              <Route path="/stores" element={<StoreDiscovery />} />
              <Route path="/stores/:slug" element={<StoreDetail />} />
              <Route path="/search" element={<CrossStoreSearch />} />
              <Route
                path="/cart"
                element={
                  <RequireAuth>
                    <Cart />
                  </RequireAuth>
                }
              />
              <Route
                path="/account"
                element={
                  <RequireAuth>
                    <Account />
                  </RequireAuth>
                }
              />
              <Route
                path="/orders/:id"
                element={
                  <RequireAuth>
                    <OrderTracking />
                  </RequireAuth>
                }
              />
            </Routes>
          </main>
        </div>
      </RequireAge>
    </BrowserRouter>
  );
}
