import { Link } from 'react-router-dom';
import type { Store } from '../types';

interface Props {
  store: Store;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getTodayHours(store: Store): string {
  const today = new Date().getDay();
  const hours = store.hours?.find((h) => h.day_of_week === today);
  if (!hours || hours.is_closed) return 'Closed today';
  return `Open ${hours.open_time} – ${hours.close_time}`;
}

export default function StoreCard({ store }: Props) {
  return (
    <Link to={`/stores/${store.slug}`} className="card hover:shadow-md transition-shadow block group">
      {/* Store Color Banner */}
      <div
        className="h-3 w-full"
        style={{ backgroundColor: store.primary_color }}
      />

      <div className="p-4">
        {/* Logo + Name */}
        <div className="flex items-center gap-3 mb-3">
          {store.logo_url ? (
            <img
              src={store.logo_url}
              alt={store.name}
              className="w-10 h-10 rounded-full object-cover bg-gray-100"
            />
          ) : (
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
              style={{ backgroundColor: store.primary_color }}
            >
              {store.name[0]}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="font-bold text-gray-900 group-hover:text-brand-700 transition-colors truncate">
              {store.name}
            </h3>
            <p className="text-gray-500 text-sm truncate">{store.address_line1}</p>
          </div>
        </div>

        {/* Hours */}
        <p className="text-sm text-gray-500 mb-3">{getTodayHours(store)}</p>

        {/* Delivery Info */}
        <div className="flex gap-3 text-sm">
          <span className="bg-brand-50 text-brand-700 px-2.5 py-1 rounded-full font-medium">
            ${(store.delivery_fee_cents / 100).toFixed(2)} delivery
          </span>
          <span className="bg-gray-50 text-gray-600 px-2.5 py-1 rounded-full">
            ${(store.minimum_order_cents / 100).toFixed(2)} min
          </span>
        </div>
      </div>
    </Link>
  );
}
