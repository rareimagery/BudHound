import { useEffect, useState } from 'react';
import { initBarcodeScanner } from '../services/scanner';
import { usePOSStore } from '../store/usePOSStore';
import type { POSProduct } from '../store/usePOSStore';

interface Props {
  onProductScanned: (sku: string) => Promise<POSProduct | null>;
}

export default function ProductScanner({ onProductScanned }: Props) {
  const [lastScan, setLastScan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const addToCart = usePOSStore((s) => s.addToCart);

  useEffect(() => {
    const cleanup = initBarcodeScanner({
      onScan: async (barcode) => {
        setScanning(true);
        setError(null);
        setLastScan(barcode);

        try {
          const product = await onProductScanned(barcode);
          if (product) {
            addToCart(product);
          } else {
            setError(`Product not found: ${barcode}`);
          }
        } catch {
          setError('Scan error — please try again');
        } finally {
          setScanning(false);
        }
      },
    });

    return cleanup;
  }, [onProductScanned, addToCart]);

  return (
    <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">📷</span>
        <span className="font-medium text-gray-700">Scanner Active</span>
        {scanning && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Scanning…</span>}
      </div>

      {lastScan && (
        <p className="text-sm text-gray-500">Last scan: <code className="bg-gray-200 px-1 rounded">{lastScan}</code></p>
      )}

      {error && (
        <p className="text-sm text-red-500 mt-1">{error}</p>
      )}

      <p className="text-xs text-gray-400 mt-2">
        Scan a barcode or enter SKU manually below
      </p>
    </div>
  );
}
