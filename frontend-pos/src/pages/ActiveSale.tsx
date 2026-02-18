import { useState } from 'react';
import { usePOSStore } from '../store/usePOSStore';
import ProductScanner from '../components/ProductScanner';
import PaymentModal from '../components/PaymentModal';
import CashDrawer from '../components/CashDrawer';
import { printReceipt } from '../services/printer';
import axios from 'axios';

export default function ActiveSale() {
  const { cart, employeeName, storeId, cartSubtotal, clearCart, removeFromCart, updateQuantity } = usePOSStore();
  const [showPayment, setShowPayment] = useState(false);

  const subtotal = cartSubtotal();
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + tax;

  async function lookupBySku(sku: string) {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
      const token = localStorage.getItem('pos_token');
      const response = await axios.get(`${apiUrl}/api/v1/products?sku=${sku}&store_id=${storeId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data.data?.[0] ?? null;
    } catch {
      return null;
    }
  }

  async function handlePaymentSuccess(method: string, transactionId?: string) {
    setShowPayment(false);
    // Print receipt
    await printReceipt({
      store_name: 'BudHound Store',
      store_address: 'Lompoc, CA 93436',
      receipt_number: transactionId ?? `CASH-${Date.now()}`,
      employee_name: employeeName ?? 'Staff',
      items: cart.map((i) => ({ name: i.product.name, quantity: i.quantity, price_cents: i.product.price_cents })),
      subtotal_cents: subtotal,
      tax_cents: tax,
      total_cents: total,
      payment_method: method,
      timestamp: new Date().toISOString(),
    });
    clearCart();
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Left: Cart */}
      <div className="flex-1 flex flex-col p-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-900">Active Sale</h1>
          <div className="flex items-center gap-2">
            <CashDrawer />
            <span className="text-sm text-gray-500">{employeeName}</span>
          </div>
        </div>

        <ProductScanner onProductScanned={lookupBySku} />

        {/* Cart Items */}
        <div className="flex-1 bg-white rounded-xl mt-4 divide-y divide-gray-50 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <p className="text-3xl mb-2">🛒</p>
              <p>Scan a product to begin</p>
            </div>
          ) : (
            cart.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center gap-3 p-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{product.name}</p>
                  <p className="text-sm text-gray-400">{product.sku}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQuantity(product.id, quantity - 1)} className="w-6 h-6 rounded border text-sm flex items-center justify-center">−</button>
                  <span className="w-6 text-center text-sm font-medium">{quantity}</span>
                  <button onClick={() => updateQuantity(product.id, quantity + 1)} className="w-6 h-6 rounded border text-sm flex items-center justify-center">+</button>
                </div>
                <p className="font-semibold w-16 text-right">${((product.price_cents * quantity) / 100).toFixed(2)}</p>
                <button onClick={() => removeFromCart(product.id)} className="text-gray-300 hover:text-red-400 ml-1">✕</button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right: Totals + Checkout */}
      <div className="w-64 bg-white border-l border-gray-200 flex flex-col p-4">
        <div className="flex-1">
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex justify-between"><span>Subtotal</span><span>${(subtotal / 100).toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Tax (10%)</span><span>${(tax / 100).toFixed(2)}</span></div>
            <div className="flex justify-between font-bold text-lg text-gray-900 pt-2 border-t"><span>Total</span><span>${(total / 100).toFixed(2)}</span></div>
          </div>
        </div>
        <button
          onClick={() => setShowPayment(true)}
          disabled={cart.length === 0}
          className="btn-primary w-full mt-4 disabled:opacity-40"
        >
          Charge ${(total / 100).toFixed(2)}
        </button>
        <button onClick={clearCart} className="text-gray-400 text-sm mt-2 hover:text-red-500 transition-colors">
          Clear Sale
        </button>
      </div>

      {showPayment && (
        <PaymentModal
          totalCents={total}
          onSuccess={handlePaymentSuccess}
          onClose={() => setShowPayment(false)}
        />
      )}
    </div>
  );
}
