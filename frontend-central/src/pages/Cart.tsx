import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { createOrder } from '../services/api';

export default function Cart() {
  const navigate = useNavigate();
  const { items, storeId, cartTotal, updateQuantity, removeFromCart, clearCart, setActiveOrder } = useStore();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = cartTotal();
  const deliveryFee = 500; // TODO: fetch from store
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + deliveryFee + tax;

  async function handlePlaceOrder() {
    if (!storeId || items.length === 0) return;
    setPlacing(true);
    setError(null);

    try {
      const order = await createOrder({
        store_id: storeId,
        address_id: 'default', // TODO: address selection
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      });
      setActiveOrder(order.id);
      clearCart();
      navigate(`/orders/${order.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-5xl mb-4">🛒</p>
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Your cart is empty</h2>
        <p className="text-gray-400 mb-6">Browse dispensaries to add items.</p>
        <a href="/stores" className="btn-primary inline-block">Browse Stores</a>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Cart</h1>

      {/* Cart Items */}
      <div className="card divide-y divide-gray-50 mb-6">
        {items.map(({ product, quantity }) => (
          <div key={product.id} className="p-4 flex items-center gap-4">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} className="w-14 h-14 rounded-lg object-cover bg-gray-100" />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-brand-50 flex items-center justify-center text-2xl">🌿</div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">{product.name}</p>
              <p className="text-gray-500 text-sm capitalize">{product.category}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(product.id, quantity - 1)}
                className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
              >
                −
              </button>
              <span className="w-6 text-center font-medium">{quantity}</span>
              <button
                onClick={() => updateQuantity(product.id, quantity + 1)}
                className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
              >
                +
              </button>
            </div>
            <p className="font-semibold text-gray-900 w-16 text-right">
              ${((product.price_cents * quantity) / 100).toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <div className="card p-6 mb-6">
        <h2 className="font-semibold text-gray-700 mb-4">Order Summary</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span><span>${(subtotal / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Delivery fee</span><span>${(deliveryFee / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Tax (10%)</span><span>${(tax / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-100">
            <span>Total</span><span>${(total / 100).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <button
        onClick={handlePlaceOrder}
        disabled={placing}
        className="btn-primary w-full text-lg"
      >
        {placing ? 'Placing Order…' : `Place Order — $${(total / 100).toFixed(2)}`}
      </button>
    </div>
  );
}
