# Delivery Tracking & Maps

## Architecture Overview

```
Driver App  →  Socket.io Server  →  Customer App
   (GPS)         (Node.js)           (Live Map)
     │                │
     ▼                ▼
  Redis           PostgreSQL
 (latest)         (history)
```

## Location Update Flow

1. Driver app acquires GPS via `navigator.geolocation.watchPosition()`
2. Every **15 seconds**, driver app emits `driver:location` event to Socket.io server
3. Server stores position in **Redis** (TTL 5 min) for fast reads
4. Server persists to **`driver_locations`** table (current position)
5. Server persists to **`location_history`** table (compliance, 90-day retention)
6. Server calculates ETA via **Google Directions API** (with traffic)
7. Server broadcasts `driver:position` event to all customers in `order:{id}` room
8. Customer app updates map marker with new position + ETA

## Google Maps Integration

### Customer Map (frontend-central)
```typescript
// Load Google Maps
const loader = new Loader({ apiKey: VITE_GOOGLE_MAPS_KEY, version: 'weekly' });
const google = await loader.load();
const map = new google.maps.Map(mapElement, { center, zoom: 14 });

// Driver marker (updates on each 'driver:position' event)
const marker = new google.maps.Marker({ map, icon: '🚗' });
socket.on('driver:position', ({ lat, lng, heading }) => {
  marker.setPosition({ lat, lng });
});
```

### Driver Map (frontend-driver)
- Uses Google Maps for navigation display
- Turn-by-turn directions provided by linking out to Google Maps / Apple Maps app
- Driver submits location via Socket.io, not by modifying the map

## ETA Calculation

- **Primary:** Google Directions API with `departure_time: 'now'` and `traffic_model: 'best_guess'`
- **Fallback:** Haversine distance ÷ 25 mph average city speed
- Recalculated on every driver position update
- ETA pushed to customer via `driver:position` event payload

## Privacy & Compliance

- GPS tracking **only** during active deliveries (status `picked_up` or `en_route`)
- Driver location cleared from Redis on delivery completion
- `location_history` rows deleted after **90 days** (cron job)
- Customers can only see location for **their own orders** (enforced via Socket.io room auth)

## Cost Estimates

| Provider | Free Tier | Estimated Monthly Cost |
|---|---|---|
| Google Maps (Map loads) | $200/month credit | ~$50-200 for small ops |
| Google Directions API | $200/month credit | ~$100-500 for 100+ deliveries/day |
| Mapbox (alternative) | 50,000 loads/month | $5 per 1,000 after |

## Offline Mode

If driver loses connectivity:
1. GPS continues via `navigator.geolocation` (device-level)
2. Location updates queued in `localStorage` (key: `driver_location_queue`)
3. On reconnect, queue flushed to Socket.io server in order
4. Max queue size: 50 entries (~12 minutes of offline tracking)
