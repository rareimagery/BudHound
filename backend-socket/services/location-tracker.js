/**
 * LocationTracker — Redis-backed driver location storage.
 *
 * Stores the latest driver position in Redis for fast reads.
 * Also persists all locations to PostgreSQL for compliance/history.
 */

const Redis = require('ioredis');
const logger = require('./logger');

class LocationTracker {
  constructor(db) {
    this.db = db;
    this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      lazyConnect: true,
      retryStrategy: (times) => Math.min(times * 100, 3000),
    });

    this.redis.on('connect', () => logger.info('Redis connected'));
    this.redis.on('error', (err) => logger.error('Redis error:', err));
  }

  /**
   * Records a driver's location update.
   * Writes to Redis (latest position) and PostgreSQL (history).
   *
   * @param {Object} locationData
   */
  async recordLocation(locationData) {
    const { driver_id, delivery_id, latitude, longitude, heading, speed_mph, battery_level } = locationData;

    // Write to Redis — TTL of 5 minutes (active delivery data only)
    const redisKey = `driver:${driver_id}:location`;
    const payload = JSON.stringify({
      lat: latitude,
      lng: longitude,
      heading,
      speed: speed_mph,
      battery_level,
      delivery_id,
      timestamp: new Date().toISOString(),
    });

    try {
      await this.redis.set(redisKey, payload, 'EX', 300); // 5 min TTL
    } catch (err) {
      logger.warn('Redis write failed, falling back to DB only:', err.message);
    }

    // Write to PostgreSQL — driver_locations table (current)
    try {
      await this.db.query(
        `INSERT INTO driver_locations (driver_id, delivery_id, latitude, longitude, heading, speed_mph, battery_level)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [driver_id, delivery_id, latitude, longitude, heading, speed_mph, battery_level]
      );
    } catch (err) {
      logger.error('Failed to write driver_locations:', err);
    }

    // Write to location_history for compliance (90-day retention)
    try {
      await this.db.query(
        `INSERT INTO location_history (delivery_id, driver_id, latitude, longitude)
         VALUES ($1, $2, $3, $4)`,
        [delivery_id, driver_id, latitude, longitude]
      );
    } catch (err) {
      logger.error('Failed to write location_history:', err);
    }
  }

  /**
   * Gets the last known location for a delivery (order).
   * Checks Redis first, falls back to PostgreSQL.
   *
   * @param {string} order_id - The order UUID.
   * @returns {Object|null} Location data or null.
   */
  async getLastLocation(order_id) {
    try {
      // Look up driver_id for this order via deliveries table
      const result = await this.db.query(
        'SELECT driver_id FROM deliveries WHERE order_id = $1',
        [order_id]
      );

      if (!result.rows.length) return null;

      const { driver_id } = result.rows[0];
      const redisKey = `driver:${driver_id}:location`;

      // Try Redis first
      try {
        const cached = await this.redis.get(redisKey);
        if (cached) return JSON.parse(cached);
      } catch (_) {}

      // Fallback to PostgreSQL
      const dbResult = await this.db.query(
        `SELECT latitude AS lat, longitude AS lng, heading, speed_mph AS speed, timestamp
         FROM driver_locations
         WHERE driver_id = $1
         ORDER BY timestamp DESC
         LIMIT 1`,
        [driver_id]
      );

      return dbResult.rows[0] || null;
    } catch (err) {
      logger.error('getLastLocation error:', err);
      return null;
    }
  }

  /**
   * Clears driver location from Redis on delivery completion.
   *
   * @param {string} driver_id
   */
  async clearLocation(driver_id) {
    try {
      await this.redis.del(`driver:${driver_id}:location`);
    } catch (err) {
      logger.warn('Could not clear Redis location key:', err.message);
    }
  }
}

module.exports = LocationTracker;
