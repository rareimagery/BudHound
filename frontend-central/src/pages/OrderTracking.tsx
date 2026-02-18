import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getOrder } from '../services/api';
import { watchOrder } from '../services/socket';
import type { Order, DriverPosition } from '../types';

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'preparing', label: 'Being Prepared' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

function formatEta(eta: string | null): string {
  if (!eta) return 'Calculating…';
  const date = new Date(eta);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)}m away`;
  return `${(meters / 1609.34).toFixed(1)} miles away`;
}

export default function OrderTracking() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [driverPos, setDriverPos] = useState<DriverPosition | null>(null);
  const [liveStatus, setLiveStatus] = useState<string | null>(null);
  const [isArriving, setIsArriving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getOrder(id).then(setOrder);

    const cleanup = watchOrder(
      id,
      (pos: DriverPosition) => setDriverPos(pos),
      (status) => setLiveStatus(status),
      () => setIsArriving(true)
    );

    return cleanup;
  }, [id]);

  const status = (liveStatus ?? order?.status) as string;
  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === status);

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Tracking Your Order</h1>
      <p className="text-gray-500 mb-8">Order #{order.id.slice(0, 8).toUpperCase()}</p>

      {/* Arriving Soon Banner */}
      {isArriving && (
        <div className="bg-brand-50 border-2 border-brand-400 rounded-xl p-4 mb-6 text-center animate-pulse">
          <p className="text-brand-800 font-bold text-lg">🐾 Your driver is arriving soon!</p>
        </div>
      )}

      {/* Driver Position Card */}
      {driverPos && (
        <div className="card p-4 mb-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-2xl">🚗</span>
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900">Driver is on the way</p>
            <p className="text-brand-600 font-medium">
              ETA: {formatEta(driverPos.eta)}
            </p>
            <p className="text-gray-500 text-sm">
              {formatDistance(driverPos.distance_remaining_meters)}
            </p>
          </div>
        </div>
      )}

      {/* Status Progress Bar */}
      <div className="card p-6 mb-6">
        <h2 className="font-semibold text-gray-700 mb-4">Order Status</h2>
        <div className="space-y-4">
          {STATUS_STEPS.map((step, index) => {
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;
            return (
              <div key={step.key} className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold ${
                    isCompleted
                      ? 'bg-brand-600 text-white'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {isCompleted ? '✓' : index + 1}
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${isCurrent ? 'text-brand-700' : isCompleted ? 'text-gray-700' : 'text-gray-400'}`}>
                    {step.label}
                  </p>
                </div>
                {isCurrent && (
                  <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Items */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Order Summary</h2>
        {order.items?.map((item) => (
          <div key={item.id} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
            <span className="text-gray-700">{item.product?.name ?? 'Item'} × {item.quantity}</span>
            <span className="font-medium">${(item.line_total_cents / 100).toFixed(2)}</span>
          </div>
        ))}
        <div className="flex justify-between pt-3 font-bold text-lg">
          <span>Total</span>
          <span>${(order.total_cents / 100).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
