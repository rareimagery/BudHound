/**
 * EtaCalculator — Google Maps Directions API integration.
 *
 * Calculates real-time ETAs using traffic data.
 * Falls back to Haversine distance estimate if API unavailable.
 */

const { Client, TravelMode } = require('@googlemaps/google-maps-services-js');
const logger = require('./logger');

const AVERAGE_SPEED_MPH = 25; // Used for fallback ETA calculation

class EtaCalculator {
  constructor() {
    this.mapsClient = new Client({});
    this.apiKey = process.env.GOOGLE_MAPS_API_KEY;
    this.enabled = !!this.apiKey;

    if (!this.enabled) {
      logger.warn('GOOGLE_MAPS_API_KEY not set — using Haversine fallback for ETAs');
    }
  }

  /**
   * Calculates ETA from driver's current position to delivery address.
   *
   * @param {{ lat: number, lng: number }} origin - Driver's current position.
   * @param {{ lat: number, lng: number }} destination - Delivery address.
   * @returns {string|null} ISO 8601 datetime string of estimated arrival, or null.
   */
  async calculate(origin, destination) {
    if (this.enabled) {
      try {
        const response = await this.mapsClient.directions({
          params: {
            origin: `${origin.lat},${origin.lng}`,
            destination: `${destination.lat},${destination.lng}`,
            mode: TravelMode.driving,
            departure_time: 'now',
            traffic_model: 'best_guess',
            key: this.apiKey,
          },
          timeout: 5000,
        });

        const route = response.data.routes?.[0];
        if (route) {
          const leg = route.legs[0];
          const durationSeconds = leg.duration_in_traffic?.value ?? leg.duration.value;
          const arrivalTime = new Date(Date.now() + durationSeconds * 1000);
          return arrivalTime.toISOString();
        }
      } catch (err) {
        logger.warn('Google Maps API failed, using fallback ETA:', err.message);
      }
    }

    // Fallback: Haversine distance ÷ average city speed
    const distanceMeters = this.haversineDistance(
      origin.lat, origin.lng,
      destination.lat, destination.lng
    );
    const distanceMiles = distanceMeters / 1609.34;
    const durationHours = distanceMiles / AVERAGE_SPEED_MPH;
    const durationMs = durationHours * 3600 * 1000;
    return new Date(Date.now() + durationMs).toISOString();
  }

  /**
   * Calculates straight-line distance between two GPS coordinates.
   * Uses the Haversine formula.
   *
   * @param {number} lat1
   * @param {number} lng1
   * @param {number} lat2
   * @param {number} lng2
   * @returns {number} Distance in meters.
   */
  haversineDistance(lat1, lng1, lat2, lng2) {
    const R = 6371000; // Earth radius in meters
    const toRad = (deg) => (deg * Math.PI) / 180;

    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}

module.exports = EtaCalculator;
