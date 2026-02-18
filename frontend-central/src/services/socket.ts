/**
 * Socket.io client for real-time delivery tracking.
 * Manages connection lifecycle and event subscriptions.
 */

import { io, Socket } from 'socket.io-client';
import type { DriverPosition, DeliveryStatus } from '../types';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

let socket: Socket | null = null;

function getSocket(): Socket {
  if (!socket) {
    const token = localStorage.getItem('budhound_token');
    socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => console.log('[Socket] Connected'));
    socket.on('disconnect', (reason) => console.log('[Socket] Disconnected:', reason));
    socket.on('connect_error', (err) => console.error('[Socket] Connection error:', err.message));
  }
  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

// ── Customer: watch an order's delivery tracking ──────────────

type PositionCallback = (position: DriverPosition) => void;
type StatusCallback = (status: DeliveryStatus) => void;
type ArrivingCallback = (data: { message: string; distance_meters: number }) => void;

export function watchOrder(
  order_id: string,
  onPosition: PositionCallback,
  onStatus: StatusCallback,
  onArriving: ArrivingCallback
): () => void {
  const s = getSocket();

  s.emit('customer:watch_order', { order_id });
  s.on('driver:position', onPosition);
  s.on('delivery:status', ({ status }) => onStatus(status as DeliveryStatus));
  s.on('delivery:arriving', onArriving);

  // Return cleanup function
  return () => {
    s.off('driver:position', onPosition);
    s.off('delivery:status');
    s.off('delivery:arriving', onArriving);
  };
}

// ── Driver: emit location updates ─────────────────────────────

export function emitDriverLocation(data: {
  delivery_id: string;
  lat: number;
  lng: number;
  heading?: number;
  speed?: number;
  battery_level?: number;
}): void {
  getSocket().emit('driver:location', data);
}

export function emitDriverStatus(delivery_id: string, status: string): void {
  getSocket().emit('driver:status', { delivery_id, status });
}
