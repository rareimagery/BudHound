import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStores } from '../services/api';
import type { Store } from '../types';
import StoreCard from '../components/StoreCard';

export default function StoreDiscovery() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getStores()
      .then(setStores)
      .catch(() => setError('Could not load stores. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-500">Finding dispensaries near you…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">
          Cannabis Delivery in Lompoc
        </h1>
        <p className="text-gray-500 text-lg">
          Browse {stores.length} local dispensaries. Order from any store with one account.
        </p>
      </div>

      {/* Store Grid */}
      {stores.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-4">🏪</p>
          <p className="text-xl">No dispensaries available right now.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>
      )}
    </div>
  );
}
