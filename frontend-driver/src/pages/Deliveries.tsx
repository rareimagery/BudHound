import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

interface DeliveryItem {
  id: string;
  order_id: string;
  status: string;
  delivery_address: { street: string; city: string };
  estimated_arrival_at: string | null;
}

export default function Deliveries() {
  const navigate = useNavigate();
  const [deliveries, setDeliveries] = useState<DeliveryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    const token = localStorage.getItem('driver_token');
    axios
      .get(`${apiUrl}/api/v1/driver/deliveries`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((r) => setDeliveries(r.data.data ?? []))
      .catch(() => setDeliveries([]))
      .finally(() => setLoading(false));
  }, []);

  function signOut() {
    localStorage.removeItem('driver_token');
    navigate('/login');
  }

  const statusColor: Record<string, string> = {
    assigned: 'bg-amber-50 text-amber-700',
    picked_up: 'bg-blue-50 text-blue-700',
    en_route: 'bg-brand-50 text-brand-700',
    delivered: 'bg-green-50 text-green-700',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-brand-700 text-white px-4 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Today's Deliveries</h1>
          <p className="text-brand-200 text-sm">{deliveries.length} assigned</p>
        </div>
        <button onClick={signOut} className="text-brand-200 text-sm hover:text-white">Sign Out</button>
      </header>

      <div className="p-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : deliveries.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-5xl mb-3">📦</p>
            <p className="text-lg">No deliveries assigned yet</p>
            <p className="text-sm mt-1">Check back soon or contact dispatch</p>
          </div>
        ) : (
          <div className="space-y-3">
            {deliveries.map((d) => (
              <Link
                key={d.id}
                to={`/active?id=${d.id}`}
                className="card p-4 flex items-center gap-4 hover:shadow-md transition-shadow block"
              >
                <div className="w-12 h-12 bg-brand-50 rounded-full flex items-center justify-center text-2xl flex-shrink-0">
                  📦
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">
                    {d.delivery_address?.street ?? 'Address unavailable'}
                  </p>
                  <p className="text-gray-500 text-sm">{d.delivery_address?.city}</p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0 ${statusColor[d.status] ?? 'bg-gray-50 text-gray-600'}`}>
                  {d.status.replace('_', ' ')}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
