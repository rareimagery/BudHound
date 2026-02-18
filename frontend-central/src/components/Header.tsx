import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useStore } from '../store/useStore';

export default function Header() {
  const { isAuthenticated, cartCount, user } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const count = cartCount();

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-brand-700 flex-shrink-0">
          <span className="text-2xl">🐾</span>
          <span>BudHound</span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-6 flex-1 ml-6">
          <Link to="/stores" className="text-gray-600 hover:text-brand-700 font-medium transition-colors">
            Stores
          </Link>
          <Link to="/search" className="text-gray-600 hover:text-brand-700 font-medium transition-colors">
            Search
          </Link>
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3 ml-auto">
          {/* Cart */}
          <Link to="/cart" className="relative p-2 rounded-xl hover:bg-gray-50 transition-colors">
            <span className="text-xl">🛒</span>
            {count > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {count > 9 ? '9+' : count}
              </span>
            )}
          </Link>

          {/* Account */}
          {isAuthenticated ? (
            <Link to="/account" className="flex items-center gap-2 py-1.5 px-3 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-7 h-7 bg-brand-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                {user?.first_name?.[0] ?? '?'}
              </div>
              <span className="hidden md:block text-sm font-medium text-gray-700">{user?.first_name}</span>
            </Link>
          ) : (
            <Link to="/login" className="btn-primary py-2 px-4 text-sm">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
