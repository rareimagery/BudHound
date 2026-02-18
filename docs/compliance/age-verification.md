# Age Verification

California requires all cannabis purchasers to be **21 years of age or older**.
BudHound enforces this at multiple layers.

## Layer 1 — Frontend Age Gate

All customer-facing apps (central marketplace, store apps) show an age gate on first visit:

- User must click "I am 21 or older"
- Confirmation stored in **`sessionStorage`** (key: `age_confirmed`)
  - Session storage resets when the browser tab is closed
  - This is intentional — never use `localStorage` for age gate
- No cannabis product content is rendered until confirmed

## Layer 2 — ID Verification Upload

Before placing a first order, customers must upload a government-issued ID:

- Accepted documents: Driver's License, State ID, Passport
- Front and back of ID uploaded via `POST /api/v1/id-verification`
- Files stored encrypted in AWS S3 (encryption key: `ENCRYPTION_KEY` env var)
- Status: `pending` → `approved` | `rejected`
- Store admin reviews via Drupal admin: `/admin/cannabis/id-verification/queue`

## Layer 3 — Backend Enforcement

`cannabis_compliance` Drupal module checks `age_verified = TRUE` on the user record before allowing order creation. If not verified, the API returns HTTP 422.

## Layer 4 — Delivery Driver Verification

At time of delivery, drivers must visually verify customer ID. If customer cannot produce valid ID:
- Driver marks delivery as "ID Check Failed" in driver app
- Order is returned to store
- Customer is flagged for review

## ID Storage & Privacy

- ID documents encrypted at rest (AES-256) in S3
- Documents deleted after **7 years** per CA record retention requirements
- Employees can view masked status only; full document access restricted to compliance officers
- GDPR/CCPA: Customers may request document deletion — compliance team must review before deletion (CA law may require retention)

## Testing

- Test with seed user `customer@test.com` (pre-approved: `age_verified = TRUE`)
- Test rejection flow: create user, attempt order without verification → expect 422
