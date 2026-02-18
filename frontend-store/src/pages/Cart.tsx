import { Link } from 'react-router-dom';

// Cart state is managed by Zustand (same pattern as frontend-central).
// For brevity, this page shows the empty state — full cart integration follows
// the same pattern as frontend-central/src/pages/Cart.tsx.

export default function Cart() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <p className="text-5xl mb-4">🛒</p>
      <h2 className="text-2xl font-bold text-gray-700 mb-2">Your cart is empty</h2>
      <p className="text-gray-400 mb-6">Browse our products to get started.</p>
      <Link to="/products" className="btn-primary inline-block">Shop Now</Link>
    </div>
  );
}
