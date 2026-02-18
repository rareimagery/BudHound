import { useState } from 'react';
import { processCardPayment, openCashDrawer, calculateChange } from '../services/payment';
import { usePOSStore } from '../store/usePOSStore';

interface Props {
  totalCents: number;
  onSuccess: (method: string, transactionId?: string) => void;
  onClose: () => void;
}

export default function PaymentModal({ totalCents, onSuccess, onClose }: Props) {
  const [method, setMethod] = useState<'cash' | 'card' | 'canpay'>('cash');
  const [tendered, setTendered] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tenderedCents = Math.round(parseFloat(tendered || '0') * 100);
  const changeCents = calculateChange(totalCents, tenderedCents);

  async function handleProcess() {
    setProcessing(true);
    setError(null);

    try {
      if (method === 'cash') {
        if (tenderedCents < totalCents) {
          setError('Insufficient cash tendered');
          return;
        }
        await openCashDrawer();
        onSuccess('cash');
      } else if (method === 'card') {
        const result = await processCardPayment(totalCents);
        if (!result.success) {
          setError(result.error || 'Card payment failed');
          return;
        }
        onSuccess('card', result.transaction_id);
      } else {
        // CanPay — redirect/QR flow
        onSuccess('canpay');
      }
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-1">Payment</h2>
        <p className="text-3xl font-bold text-brand-700 mb-6">${(totalCents / 100).toFixed(2)}</p>

        {/* Method Selector */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          {(['cash', 'card', 'canpay'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={`py-3 rounded-xl font-semibold capitalize transition-colors ${
                method === m ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {m === 'canpay' ? 'CanPay' : m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>

        {/* Cash: tendered input */}
        {method === 'cash' && (
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700 block mb-1">Cash Tendered</label>
            <input
              type="number"
              step="0.01"
              value={tendered}
              onChange={(e) => setTendered(e.target.value)}
              placeholder="0.00"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-xl font-mono focus:outline-none focus:ring-2 focus:ring-brand-400"
              autoFocus
            />
            {tenderedCents >= totalCents && (
              <p className="text-green-600 font-semibold mt-2">
                Change: ${(changeCents / 100).toFixed(2)}
              </p>
            )}
          </div>
        )}

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 btn-secondary">Cancel</button>
          <button
            onClick={handleProcess}
            disabled={processing}
            className="flex-1 btn-primary"
          >
            {processing ? 'Processing…' : 'Charge'}
          </button>
        </div>
      </div>
    </div>
  );
}
