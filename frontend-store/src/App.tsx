import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { storeConfig } from './config/store-config';
import AgeGate from './pages/AgeGate';
import Home from './pages/Home';
import ProductList from './pages/ProductList';
import Cart from './pages/Cart';
import Account from './pages/Account';
import Header from './components/Header';

// Session-based age gate (resets when browser closes)
function useAgeConfirmed() {
  return sessionStorage.getItem('age_confirmed') === 'true';
}

function RequireAge({ children }: { children: React.ReactNode }) {
  if (!useAgeConfirmed()) return <AgeGate storeName={storeConfig.storeName} />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <RequireAge>
        <div className="min-h-screen bg-gray-50">
          <Header storeName={storeConfig.storeName} />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/account" element={<Account />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </RequireAge>
    </BrowserRouter>
  );
}
