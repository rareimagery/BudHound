import { useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { locationService, type LocationUpdate } from '../services/location-service';
import { emitDriverStatus } from '../services/socket-client';
import { Loader } from '@googlemaps/js-api-loader';
import axios from 'axios';

interface DeliveryDetail {
  id: string;
  order_id: string;
  status: string;
  delivery_address: Record<string, string>;
  delivery_lat: number;
  delivery_lng: number;
  delivery_instructions: string | null;
  customer_phone?: string;
}

const STATUS_FLOW: Record<string, { label: string; next: string; nextLabel: string }> = {
  assigned:  { label: 'Assigned',   next: 'picked_up', nextLabel: '✓ Picked Up' },
  picked_up: { label: 'Picked Up',  next: 'en_route',  nextLabel: '🚗 Start Route' },
  en_route:  { label: 'En Route',   next: 'delivered',  nextLabel: '✓ Delivered' },
  arriving:  { label: 'Arriving',   next: 'delivered',  nextLabel: '✓ Delivered' },
};

export default function ActiveDelivery() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const deliveryId = searchParams.get('id') ?? '';
  const mapRef = useRef<HTMLDivElement>(null);
  const [delivery, setDelivery] = useState<DeliveryDetail | null>(null);
  const [status, setStatus] = useState('assigned');
  const [location, setLocation] = useState<LocationUpdate | null>(null);
  const [mapReady, setMapReady] = useState(false);

  // Load delivery details
  useEffect(() => {
    if (!deliveryId) return;
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    const token = localStorage.getItem('driver_token');
    axios
      .get(`${apiUrl}/api/v1/deliveries/${deliveryId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((r) => {
        setDelivery(r.data.data);
        setStatus(r.data.data.status);
      })
      .catch(console.error);
  }, [deliveryId]);

  // Start GPS tracking
  useEffect(() => {
    if (!deliveryId) return;
    locationService.startTracking({
      delivery_id: deliveryId,
      interval_ms: 15_000,
      onUpdate: setLocation,
      onError: (e) => console.error('[GPS]', e),
    });
    return () => locationService.stopTracking();
  }, [deliveryId]);

  // Load Google Maps
  useEffect(() => {
    const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_KEY;
    if (!mapsKey || !mapRef.current || !delivery) return;

    const loader = new Loader({ apiKey: mapsKey, version: 'weekly' });
    loader.load().then((google) => {
      if (!mapRef.current) return;
      new google.maps.Map(mapRef.current, {
        center: { lat: delivery.delivery_lat, lng: delivery.delivery_lng },
        zoom: 14,
        disableDefaultUI: true,
        zoomControl: true,
      });
      setMapReady(true);
    }).catch(() => setMapReady(false));
  }, [delivery]);

  async function advanceStatus() {
    const flow = STATUS_FLOW[status];
    if (!flow) return;

    emitDriverStatus(deliveryId, flow.next);
    setStatus(flow.next);

    if (flow.next === 'delivered') {
      locationService.stopTracking();
      navigate(`/complete?id=${deliveryId}`);
    }
  }

  const flow = STATUS_FLOW[status];

  return (
    <div className="h-screen flex flex-col">
      {/* Map */}
      <div ref={mapRef} className="flex-1 bg-gray-200 relative">
        {!mapReady && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <p className="text-4xl mb-2">🗺️</p>
              <p className="font-medium text-sm">
                {import.meta.env.VITE_GOOGLE_MAPS_KEY
                  ? 'Loading map…'
                  : 'Add VITE_GOOGLE_MAPS_KEY to enable maps'}
              </p>
              {location && (
                <p className="text-xs text-gray-400 mt-1">
                  GPS: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Delivery Info Panel */}
      <div className="bg-white shadow-2xl rounded-t-2xl p-4 space-y-3">
        {/* Address */}
        {delivery && (
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Delivering to</p>
            <p className="font-semibold text-gray-900">
              {delivery.delivery_address?.street}
            </p>
            <p className="text-gray-500 text-sm">{delivery.delivery_address?.city}</p>
            {delivery.delivery_instructions && (
              <p className="text-amber-700 text-sm mt-1 bg-amber-50 rounded-lg px-3 py-2">
                📋 {delivery.delivery_instructions}
              </p>
            )}
          </div>
        )}

        {/* GPS status */}
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className={`w-2 h-2 rounded-full ${location ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
          {location ? `GPS active — ${location.accuracy.toFixed(0)}m accuracy` : 'Acquiring GPS…'}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-1">
          <Link to="/deliveries" className="btn-secondary flex-none px-4 py-3 text-sm">
            ← Back
          </Link>
          {flow && (
            <button onClick={advanceStatus} className="btn-primary flex-1">
              {flow.nextLabel}
            </button>
          )}
          {!flow && (
            <div className="flex-1 text-center text-green-600 font-semibold py-3">
              ✓ Delivered
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
