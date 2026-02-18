/**
 * BudHound — Real-Time Delivery Tracking Server
 * Node.js + Socket.io + Redis + PostgreSQL
 *
 * Handles live GPS tracking for active deliveries.
 * Customers subscribe to their order's room to receive driver position updates.
 * Drivers emit their location on a 10-30 second interval.
 */

require('dotenv').config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const logger = require('./services/logger');
const LocationTracker = require('./services/location-tracker');
const EtaCalculator = require('./services/eta-calculator');

// ── Configuration ─────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'change_me_in_production';
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://budhound:password@localhost:5432/budhound_db';

// ── PostgreSQL Pool ───────────────────────────────────────────
const db = new Pool({ connectionString: DATABASE_URL });

// ── Express App ───────────────────────────────────────────────
const app = express();

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:3004'],
  credentials: true,
}));

app.use(express.json());

// Health check endpoint (used by Docker healthcheck)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Internal webhook from Drupal (order status changes)
app.post('/internal/webhook', (req, res) => {
  const secret = req.headers['x-budhound-secret'];
  if (secret !== JWT_SECRET) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { event, data } = req.body;
  logger.info(`Webhook received: ${event}`, data);

  // Broadcast order status change to the order's room
  if (event === 'order:status_changed') {
    io.to(`order:${data.order_id}`).emit('delivery:status', {
      status: data.new_status,
      timestamp: data.timestamp || new Date().toISOString(),
    });
  }

  res.json({ received: true });
});

// ── HTTP + Socket.io Server ───────────────────────────────────
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:3004'],
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

// ── Services ──────────────────────────────────────────────────
const locationTracker = new LocationTracker(db);
const etaCalculator = new EtaCalculator();

// ── Socket.io Auth Middleware ─────────────────────────────────
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) {
    return next(new Error('Authentication required'));
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    socket.user = decoded;
    next();
  } catch (err) {
    next(new Error('Invalid token'));
  }
});

// ── Socket.io Event Handlers ──────────────────────────────────
io.on('connection', (socket) => {
  const { user } = socket;
  logger.info(`Client connected: ${user.id} (${user.role})`);

  // ── Customer: subscribe to order tracking ──────────────────
  socket.on('customer:watch_order', async ({ order_id }) => {
    if (user.role !== 'customer') {
      return socket.emit('error', { message: 'Only customers can watch orders' });
    }

    // Verify this customer owns this order
    try {
      const result = await db.query(
        'SELECT id FROM orders WHERE id = $1 AND user_id = $2',
        [order_id, user.id]
      );
      if (result.rows.length === 0) {
        return socket.emit('error', { message: 'Order not found' });
      }
    } catch (err) {
      logger.error('DB error checking order ownership:', err);
      return socket.emit('error', { message: 'Could not verify order' });
    }

    socket.join(`order:${order_id}`);
    logger.info(`Customer ${user.id} watching order ${order_id}`);

    // Send last known driver position if available
    const lastLocation = await locationTracker.getLastLocation(order_id);
    if (lastLocation) {
      socket.emit('driver:position', lastLocation);
    }
  });

  // ── Driver: emit location update ───────────────────────────
  socket.on('driver:location', async ({ delivery_id, lat, lng, heading, speed, battery_level }) => {
    if (user.role !== 'driver') {
      return socket.emit('error', { message: 'Only drivers can send location updates' });
    }

    // Validate delivery belongs to this driver
    try {
      const result = await db.query(
        'SELECT order_id, delivery_lat, delivery_lng FROM deliveries WHERE id = $1 AND driver_id = $2 AND status IN ($3, $4)',
        [delivery_id, user.id, 'picked_up', 'en_route']
      );

      if (result.rows.length === 0) {
        return socket.emit('error', { message: 'Active delivery not found' });
      }

      const delivery = result.rows[0];

      // Store in Redis (fast) and PostgreSQL (persistent)
      await locationTracker.recordLocation({
        driver_id: user.id,
        delivery_id,
        latitude: lat,
        longitude: lng,
        heading,
        speed_mph: speed,
        battery_level,
      });

      // Calculate ETA
      const eta = await etaCalculator.calculate(
        { lat, lng },
        { lat: delivery.delivery_lat, lng: delivery.delivery_lng }
      );

      const distanceRemaining = etaCalculator.haversineDistance(
        lat, lng,
        parseFloat(delivery.delivery_lat),
        parseFloat(delivery.delivery_lng)
      );

      // Broadcast to customers watching this order
      const positionUpdate = {
        lat,
        lng,
        heading,
        speed,
        eta,
        distance_remaining_meters: distanceRemaining,
        timestamp: new Date().toISOString(),
      };

      io.to(`order:${delivery.order_id}`).emit('driver:position', positionUpdate);

      // "Arriving soon" notification when within 500m
      if (distanceRemaining < 500) {
        io.to(`order:${delivery.order_id}`).emit('delivery:arriving', {
          message: 'Your driver is arriving soon!',
          distance_meters: Math.round(distanceRemaining),
        });
      }

    } catch (err) {
      logger.error('Error processing driver location:', err);
    }
  });

  // ── Driver: update delivery status ─────────────────────────
  socket.on('driver:status', async ({ delivery_id, status }) => {
    if (user.role !== 'driver') {
      return socket.emit('error', { message: 'Only drivers can update delivery status' });
    }

    const validStatuses = ['picked_up', 'en_route', 'arriving', 'delivered'];
    if (!validStatuses.includes(status)) {
      return socket.emit('error', { message: 'Invalid status' });
    }

    try {
      const timestampField = {
        picked_up: 'picked_up_at',
        en_route: 'started_route_at',
        delivered: 'delivered_at',
      }[status];

      const updateQuery = timestampField
        ? `UPDATE deliveries SET status = $1, ${timestampField} = NOW(), updated_at = NOW() WHERE id = $2 AND driver_id = $3 RETURNING order_id`
        : `UPDATE deliveries SET status = $1, updated_at = NOW() WHERE id = $2 AND driver_id = $3 RETURNING order_id`;

      const result = await db.query(updateQuery, [status, delivery_id, user.id]);

      if (result.rows.length === 0) {
        return socket.emit('error', { message: 'Delivery not found' });
      }

      const { order_id } = result.rows[0];

      io.to(`order:${order_id}`).emit('delivery:status', {
        status,
        timestamp: new Date().toISOString(),
      });

      logger.info(`Delivery ${delivery_id} status → ${status}`);

    } catch (err) {
      logger.error('Error updating delivery status:', err);
    }
  });

  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${user.id}`);
  });
});

// ── Start Server ──────────────────────────────────────────────
server.listen(PORT, () => {
  logger.info(`BudHound Socket.io server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received — shutting down gracefully');
  server.close();
  await db.end();
  process.exit(0);
});
