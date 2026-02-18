import { useState } from 'react';
import { usePOSStore } from '../store/usePOSStore';
import { useNavigate } from 'react-router-dom';

export default function CloseShift() {
  const navigate = useNavigate();
  const { activeShift, clearShift, logout } = usePOSStore();
  const [cashCount, setCashCount] = useState('');
  const [closing, setClosing] = useState(false);

  async function handleCloseShift() {
    setClosing(true);
    // TODO: POST shift close to API with cash count
    await new Promise((r) => setTimeout(r, 500));
    clearShift();
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Close Shift</h1>
        <p className="text-gray-500 text-sm mb-6">Count your cash drawer and close out for the day.</p>

        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 block mb-1">Final Cash Count</label>
          <input
            type="number"
            step="0.01"
            value={cashCount}
            onChange={(e) => setCashCount(e.target.value)}
            placeholder="0.00"
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-xl font-mono focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
        </div>

        <button
          onClick={handleCloseShift}
          disabled={closing || !cashCount}
          className="btn-primary w-full"
        >
          {closing ? 'Closing Shift…' : 'Close Shift & Sign Out'}
        </button>
      </div>
    </div>
  );
}
