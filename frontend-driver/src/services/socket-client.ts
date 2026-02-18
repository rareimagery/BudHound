import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

let socket: Socket | null = null;

export function getDriverSocket(): Socket {
  if (!socket) {
    const token = localStorage.getItem('driver_token');
    socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
    });
    socket.on('connect', () => console.log('[Socket] Driver connected'));
    socket.on('disconnect', (r) => console.log('[Socket] Driver disconnected:', r));
  }
  return socket;
}

export function emitDriverLocation(data: {
  delivery_id: string;
  lat: number;
  lng: number;
  heading?: number;
  speed?: number;
  battery_level?: number;
}): void {
  getDriverSocket().emit('driver:location', data);
}

export function emitDriverStatus(delivery_id: string, status: string): void {
  getDriverSocket().emit('driver:status', { delivery_id, status });
}

export function disconnectDriver(): void {
  if (socket) { socket.disconnect(); socket = null; }
}
