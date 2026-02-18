# API Contracts

## Authentication

All API calls require a Bearer token obtained from Drupal's OAuth endpoint.

```
POST /oauth/token
Content-Type: application/x-www-form-urlencoded

grant_type=password
&client_id={DRUPAL_CLIENT_ID}
&client_secret={DRUPAL_CLIENT_SECRET}
&username={email}
&password={password}

→ { access_token, token_type, expires_in }
```

## Stores

```
GET  /api/v1/stores               → Store[]
GET  /api/v1/stores/:slug         → Store
```

## Products

Uses Drupal JSON:API format.

```
GET  /jsonapi/commerce_product/default
     ?filter[stores.id]=<uuid>
     &filter[field_category]=flower
     &page[limit]=20
     &page[offset]=0
     → { data: Product[], meta: { total } }

GET  /jsonapi/commerce_product/default/:uuid  → Product
```

## Orders

```
POST /api/v1/orders
     Body: { store_id, address_id, items: [{ product_id, quantity }], notes? }
     → Order

GET  /api/v1/orders          → Order[]  (current user's orders)
GET  /api/v1/orders/:id      → Order
```

## Addresses

```
GET  /api/v1/addresses       → Address[]
POST /api/v1/addresses       → Address
```

## ID Verification

```
POST /api/v1/id-verification
     Content-Type: multipart/form-data
     Body: { document: File, document_type: 'drivers_license' | 'state_id' | 'passport' }
     → { status: 'submitted' }
```

## Driver Endpoints

```
GET  /api/v1/driver/deliveries           → Delivery[]  (assigned to current driver)
GET  /api/v1/deliveries/:id             → Delivery
POST /api/v1/deliveries/:id/photo       → { url: string }  (proof of delivery)
```

## Error Responses

```json
{
  "message": "Human-readable error",
  "code": "MACHINE_CODE",
  "field": "field_name"   // for validation errors
}
```

## Common HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Validation error |
| 401 | Not authenticated |
| 403 | Not authorized (e.g., wrong store) |
| 404 | Not found |
| 422 | Business rule violation (e.g., under 21, purchase limit) |
| 500 | Server error |
