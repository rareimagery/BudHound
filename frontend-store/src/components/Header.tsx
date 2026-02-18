import { Link } from 'react-router-dom';
import { storeConfig } from '../config/store-config';

interface Props { storeName: string; }

export default function Header({ storeName }: Props) {
  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-4">
        <Link to="/" className="font-bold text-xl" style={{ color: storeConfig.primaryColor }}>
          {storeName}
        </Link>
        <nav className="hidden md:flex items-center gap-6 flex-1 ml-6">
          <Link to="/products" className="text-gray-600 hover:text-gray-900 font-medium">Products</Link>
          <Link to="/account" className="text-gray-600 hover:text-gray-900 font-medium">Account</Link>
        </nav>
        <Link to="/cart" className="ml-auto p-2 rounded-xl hover:bg-gray-50">
          <span className="text-xl">🛒</span>
        </Link>
      </div>
    </header>
  );
}
