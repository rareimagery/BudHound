/**
 * GPS Location Service — tracks driver during active deliveries.
 * Sends location to Socket.io server every 15 seconds.
 * Queues updates when offline and flushes on reconnect.
 */

import { emitDriverLocation } from './socket-client';

export interface LocationUpdate {
  lat: number;
  lng: number;
  heading: number | null;
  speed: number | null;  // mph
  accuracy: number;
  timestamp: string;
}

interface TrackingOptions {
  delivery_id: string;
  interval_ms?: number;
  onUpdate?: (loc: LocationUpdate) => void;
  onError?: (err: string) => void;
}

const OFFLINE_QUEUE_KEY = 'driver_location_queue';

class LocationService {
  private watchId: number | null = null;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private lastLocation: LocationUpdate | null = null;
  private offlineQueue: Array<LocationUpdate & { delivery_id: string }> = [];

  startTracking(options: TrackingOptions): void {
    const { delivery_id, interval_ms = 15_000, onUpdate, onError } = options;

    if (!('geolocation' in navigator)) {
      onError?.('GPS not available on this device');
      return;
    }

    this.loadOfflineQueue();

    // Watch for position changes
    this.watchId = navigator.geolocation.watchPosition(
      (pos) => {
        this.lastLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          heading: pos.coords.heading,
          speed: pos.coords.speed !== null ? pos.coords.speed * 2.237 : null,
          accuracy: pos.coords.accuracy,
          timestamp: new Date(pos.timestamp).toISOString(),
        };
        onUpdate?.(this.lastLocation);
      },
      (err) => onError?.(`GPS error: ${err.message}`),
      { enableHighAccuracy: true, maximumAge: 10_000, timeout: 30_000 }
    );

    // Emit on interval (throttle to save battery)
    this.intervalId = setInterval(() => {
      if (!this.lastLocation) return;

      if (!navigator.onLine) {
        this.offlineQueue.push({ ...this.lastLocation, delivery_id });
        this.saveOfflineQueue();
        return;
      }

      this.flushOfflineQueue();

      emitDriverLocation({
        delivery_id,
        lat: this.lastLocation.lat,
        lng: this.lastLocation.lng,
        heading: this.lastLocation.heading ?? undefined,
        speed: this.lastLocation.speed ?? undefined,
      });
    }, interval_ms);

    // Flush queue when coming back online
    window.addEventListener('online', () => this.flushOfflineQueue(), { once: false });
  }

  private flushOfflineQueue(): void {
    if (!this.offlineQueue.length) return;
    const queue = [...this.offlineQueue];
    this.offlineQueue = [];
    this.saveOfflineQueue();
    for (const item of queue) {
      emitDriverLocation({
        delivery_id: item.delivery_id,
        lat: item.lat,
        lng: item.lng,
        heading: item.heading ?? undefined,
        speed: item.speed ?? undefined,
      });
    }
  }

  private saveOfflineQueue(): void {
    try { localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(this.offlineQueue)); } catch {}
  }

  private loadOfflineQueue(): void {
    try {
      const stored = localStorage.getItem(OFFLINE_QUEUE_KEY);
      if (stored) this.offlineQueue = JSON.parse(stored);
    } catch {}
  }

  stopTracking(): void {
    if (this.watchId !== null) { navigator.geolocation.clearWatch(this.watchId); this.watchId = null; }
    if (this.intervalId !== null) { clearInterval(this.intervalId); this.intervalId = null; }
    this.lastLocation = null;
  }

  getLastLocation(): LocationUpdate | null { return this.lastLocation; }
}

export const locationService = new LocationService();
