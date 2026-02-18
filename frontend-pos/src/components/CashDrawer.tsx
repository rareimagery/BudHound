import { useState } from 'react';
import { openCashDrawer } from '../services/payment';

export default function CashDrawer() {
  const [opening, setOpening] = useState(false);

  async function handleOpen() {
    setOpening(true);
    await openCashDrawer();
    setTimeout(() => setOpening(false), 1000);
  }

  return (
    <button
      onClick={handleOpen}
      disabled={opening}
      className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-2 rounded-xl font-medium hover:bg-amber-100 transition-colors disabled:opacity-50"
    >
      <span className="text-lg">🗄️</span>
      {opening ? 'Opening…' : 'Open Drawer'}
    </button>
  );
}
