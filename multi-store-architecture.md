# Multi-Store Architecture for Lompoc Cannabis Dispensaries

> **Project Scope:** Multiple independent dispensaries in Lompoc, CA, each with their own inventory, staff, branding, and delivery operations — all powered by a single Drupal Commerce platform with React frontend.

---

## Architecture Overview

### The Multi-Store Model

```
Platform (Single Drupal Instance)
├── Store: Green Valley Dispensary
│   ├── Admin: John (owner)
│   ├── Employees: Sarah, Mike (budtenders)
│   ├── Drivers: Carlos, Lisa
│   ├── Inventory: 150 products (unique stock)
│   ├── Branding: Logo, colors, hours
│   └── Delivery Zone: Lompoc + 5 mile radius
│
├── Store: Central Coast Cannabis
│   ├── Admin: Maria (owner)
│   ├── Employees: Alex, Jamie
│   ├── Drivers: Tom
│   ├── Inventory: 200 products (unique stock)
│   ├── Branding: Logo, colors, hours
│   └── Delivery Zone: Lompoc city limits
│
└── Store: Pacific Greens
    ├── Admin: David (owner)
    ├── Employees: Emma
    ├── Drivers: Kevin, Ana
    ├── Inventory: 120 products (unique stock)
    ├── Branding: Logo, colors, hours
    └── Delivery Zone: Lompoc + Vandenberg Village
```

### Key Principles

1. **Store Isolation** — Each store's inventory, orders, and staff are completely separate
2. **Shared Product Catalog** — All stores can choose from the same master product catalog (but maintain separate stock)
3. **Independent Branding** — Each store has unique logo, colors, business hours
4. **Role-Based Access** — Store admins only see their own data; platform admin sees everything
5. **Single Customer Account** — Customers can order from any store with one login

---

## Drupal Commerce Store Entity Configuration

### Required Modules

```bash
# Core multi-store functionality
composer require drupal/commerce           # Already included
composer require drupal/commerce_store     # Built into Commerce

# Additional modules for multi-store
composer require drupal/commerce_stock     # Per-store inventory
composer require drupal/commerce_shipping  # Per-store delivery zones
composer require drupal/field_group        # Organize store settings
composer require drupal/group              # Advanced permissions (optional)
composer require drupal/workbench_access   # Store-based content access
```

### Store Entity Structure

Each dispensary is a **Store entity** in Drupal Commerce:

```
Store Entity Fields:
├── Name (e.g., "Green Valley Dispensary")
├── Email (store contact)
├── Phone
├── Address (physical location)
├── Logo (image field)
├── Primary Color (color field, e.g., #2D5F3F)
├── Secondary Color (color field)
├── Business Hours (custom field module or text)
├── Delivery Fee (price field)
├── Minimum Order (price field, e.g., $50)
├── Delivery Radius (integer, miles)
├── Delivery Zones (entity reference to custom zones)
├── License Number (California cannabis license)
├── Tax Configuration (per-store tax rate)
├── Payment Gateway (per-store Stripe/Hypur account)
└── Status (active/inactive)
```

### Creating Store Types

```bash
# Access via Drupal UI
Commerce → Configuration → Stores → Store types → Add store type

# Create "Lompoc Dispensary" store type with custom fields
```

---

## User Roles & Permissions Architecture

### Platform-Level Roles

| Role | Access Level | Capabilities |
|------|-------------|--------------|
| **Platform Administrator** | All stores | Manage all stores, users, products, system config |
| **Customer** | All stores | Browse any store, place orders, track deliveries |

### Store-Level Roles

| Role | Access Level | Capabilities |
|------|-------------|--------------|
| **Store Owner/Admin** | Single store only | Manage own store's inventory, staff, orders, settings |
| **Budtender/Employee** | Single store only | Process orders, update inventory, view customer info |
| **Driver** | Single store only | View assigned deliveries, update delivery status |

### Permission Matrix

```yaml
Platform Administrator:
  - Administer all stores
  - Create/edit/delete stores
  - Manage all users across all stores
  - View financial reports for all stores
  - Configure platform settings

Store Owner/Admin (e.g., "Green Valley Admin"):
  - Edit own store settings (logo, hours, delivery zones)
  - Manage own store's product stock levels
  - Assign employees and drivers to own store
  - View own store's orders and customers
  - Generate own store's reports
  - CANNOT see other stores' data
  - CANNOT edit product catalog (only platform admin)

Budtender/Employee:
  - View own store's orders
  - Update order status (confirmed, preparing, ready)
  - Check inventory levels
  - Add customer notes
  - CANNOT edit prices or store settings
  - CANNOT manage users

Driver:
  - View assigned deliveries for own store
  - Update delivery status (out for delivery, delivered)
  - Mark orders complete
  - Upload delivery photo (proof of delivery)
  - CANNOT see other drivers' assignments
  - CANNOT access inventory or customer data beyond delivery address
```

---

## Implementation: Store-Specific User Assignment

### Custom User Fields

Add these fields to the **User entity**:

```yaml
Field: field_assigned_store
  Type: Entity Reference (to Store)
  Cardinality: 1 (each user assigned to one store)
  Required: Yes (for store-level roles)
  Displayed: On user profile edit form

Field: field_store_role
  Type: List (text)
  Allowed values:
    - store_admin: Store Owner/Administrator
    - budtender: Budtender/Employee
    - driver: Delivery Driver
  Required: Yes (for store-level roles)
```

### Custom Module: `lompoc_multistore`

Create `backend/web/modules/custom/lompoc_multistore/` to handle store-based access control.

#### Key Functionality

**1. Query Alteration — Filter by Store**

```php
// lompoc_multistore/src/QueryAlter/StoreAccessQueryAlter.php

/**
 * Ensures users only see orders/products for their assigned store
 */
function lompoc_multistore_query_commerce_order_access_alter(SelectInterface $query) {
  $user = \Drupal::currentUser();
  
  // Platform admins see everything
  if ($user->hasPermission('administer commerce_store')) {
    return;
  }
  
  // Get user's assigned store
  $user_entity = User::load($user->id());
  $assigned_store = $user_entity->get('field_assigned_store')->target_id;
  
  if ($assigned_store) {
    // Only show orders for this user's store
    $query->condition('stores.target_id', $assigned_store);
  }
  else {
    // No store assigned = no access
    $query->isNull('order_id');
  }
}
```

**2. Store Selection Widget for Customers**

On the React frontend, customers select which store they want to order from:

```typescript
// frontend/src/components/StoreSelector.tsx
// Displays list of Lompoc dispensaries with:
// - Logo
// - Name
// - Distance from customer
// - Delivery fee
// - Minimum order
// - Estimated delivery time
// - Current hours (Open/Closed)
```

**3. Automatic Store Assignment on Order**

```php
// When customer places order, assign it to selected store
function lompoc_multistore_commerce_order_presave(OrderInterface $order) {
  $selected_store_id = $order->getData('selected_store');
  
  if ($selected_store_id) {
    $order->set('stores', [$selected_store_id]);
  }
}
```

---

## Database Schema Extensions

### Store-Specific Tables

```sql
-- Store Employees (link users to stores)
CREATE TABLE store_employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL, -- 'admin' | 'budtender' | 'driver'
  hired_date TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE(store_id, user_id)
);

-- Store Hours
CREATE TABLE store_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL, -- 0=Sunday, 6=Saturday
  open_time TIME NOT NULL,
  close_time TIME NOT NULL,
  is_closed BOOLEAN DEFAULT FALSE, -- For holidays/closures
  UNIQUE(store_id, day_of_week)
);

-- Store Delivery Zones (more granular than radius)
CREATE TABLE store_delivery_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  name VARCHAR(100), -- "Downtown Lompoc", "Vandenberg Village"
  zip_codes TEXT[], -- Array of ZIPs served
  delivery_fee_cents INTEGER NOT NULL,
  min_order_cents INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);

-- Driver Assignments (which drivers work for which stores)
CREATE TABLE driver_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES users(id) ON DELETE CASCADE,
  vehicle_type VARCHAR(50), -- 'car' | 'bike' | 'scooter'
  license_plate VARCHAR(20),
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE(store_id, driver_id)
);

-- Per-Store Product Stock Levels
CREATE TABLE store_product_stock (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  variation_id UUID, -- For different sizes (1g vs 3.5g)
  quantity INTEGER NOT NULL DEFAULT 0,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(store_id, product_id, variation_id)
);
```

---

## Lompoc-Specific Configuration

### Geographic Constraints

```yaml
# Lompoc, CA Boundaries
City Limits:
  - Zip Codes: 93436, 93437, 93438
  - Coordinates: 34.6391° N, 120.4579° W
  
Delivery Coverage:
  - Primary: Lompoc city limits
  - Secondary: Vandenberg Space Force Base (with base access verification)
  - Tertiary: Mission Hills, Vandenberg Village (within 5-10 mile radius)

Legal Restrictions:
  - No delivery to federal property (confirm Vandenberg Village vs Base)
  - No delivery outside city limits without proper licensing
  - Check Santa Barbara County regulations for unincorporated areas
```

### Store Locations (Example Seed Data)

```json
[
  {
    "name": "Green Valley Dispensary",
    "address": "123 H Street, Lompoc, CA 93436",
    "phone": "(805) 555-0100",
    "license": "C9-0000001-LIC",
    "delivery_radius_miles": 5,
    "min_order_cents": 5000,
    "delivery_fee_cents": 500,
    "hours": {
      "monday": "9:00 AM - 9:00 PM",
      "tuesday": "9:00 AM - 9:00 PM",
      "wednesday": "9:00 AM - 9:00 PM",
      "thursday": "9:00 AM - 9:00 PM",
      "friday": "9:00 AM - 10:00 PM",
      "saturday": "9:00 AM - 10:00 PM",
      "sunday": "10:00 AM - 8:00 PM"
    }
  },
  {
    "name": "Central Coast Cannabis",
    "address": "456 Ocean Avenue, Lompoc, CA 93436",
    "phone": "(805) 555-0200",
    "license": "C9-0000002-LIC",
    "delivery_radius_miles": 3,
    "min_order_cents": 3000,
    "delivery_fee_cents": 0,
    "hours": {
      "monday": "10:00 AM - 8:00 PM",
      "tuesday": "10:00 AM - 8:00 PM",
      "wednesday": "10:00 AM - 8:00 PM",
      "thursday": "10:00 AM - 8:00 PM",
      "friday": "10:00 AM - 9:00 PM",
      "saturday": "10:00 AM - 9:00 PM",
      "sunday": "Closed"
    }
  }
]
```

---

## Frontend (React) Multi-Store Experience

### Store Discovery Page

**Route:** `/stores`

```typescript
// Display all Lompoc dispensaries
// Features:
// - Map view with pins for each store
// - List view with store cards showing:
//   - Logo
//   - Name
//   - Distance from user (requires geolocation)
//   - Current status (Open/Closed)
//   - Delivery fee
//   - Average delivery time
//   - Star rating (future feature)
// - Filter by: Open Now, Free Delivery, Closest to Me
// - Sort by: Distance, Rating, Delivery Fee
```

### Store Selection Flow

```
User Journey:
1. Land on app → Prompted to enable location (or enter ZIP)
2. See list of Lompoc stores sorted by distance
3. Click "Shop at Green Valley Dispensary"
4. Store context saved to session:
   - localStorage: selectedStoreId
   - React Context: <StoreProvider>
5. Product catalog filtered to show only Green Valley's in-stock items
6. Branding applied (logo, colors, store name in header)
7. Checkout shows Green Valley's delivery fee and min order
8. Order submitted to Green Valley's order queue
```

### Store-Specific Product Catalog

```typescript
// frontend/src/services/products.ts

export async function getProducts(storeId: string, filters?: ProductFilters) {
  const params = new URLSearchParams({
    'filter[stores.id]': storeId, // Only products available at this store
    'filter[status]': '1', // Published
    'include': 'field_images,variations,stores',
    ...filters
  });
  
  const response = await fetch(
    `${API_URL}/jsonapi/commerce_product/flower?${params}`,
    { headers: { 'Accept': 'application/vnd.api+json' } }
  );
  
  return response.json();
}
```

### Store Branding in React

```typescript
// frontend/src/contexts/StoreContext.tsx

interface Store {
  id: string;
  name: string;
  logo: string;
  primaryColor: string;
  secondaryColor: string;
  phone: string;
  deliveryFee: number;
  minimumOrder: number;
  hours: StoreHours;
}

export const StoreProvider = ({ children }) => {
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  
  // Apply CSS variables when store changes
  useEffect(() => {
    if (selectedStore) {
      document.documentElement.style.setProperty(
        '--store-primary', 
        selectedStore.primaryColor
      );
      document.documentElement.style.setProperty(
        '--store-secondary', 
        selectedStore.secondaryColor
      );
    }
  }, [selectedStore]);
  
  return (
    <StoreContext.Provider value={{ selectedStore, setSelectedStore }}>
      {children}
    </StoreContext.Provider>
  );
};
```

```css
/* Use CSS variables for store branding */
.btn-primary {
  background-color: var(--store-primary, #2D5F3F);
}

.store-header {
  border-bottom: 3px solid var(--store-secondary, #8BC34A);
}
```

---

## Store Admin Dashboard

### Drupal Views for Store Admins

Create custom Views that auto-filter by user's assigned store:

#### Orders Dashboard (`/admin/store/orders`)

```yaml
View: Store Orders
  Display: Page
  Path: /admin/store/orders
  Access: Role - Store Admin, Budtender
  Contextual Filter:
    - Stores (from current user's field_assigned_store)
  Fields:
    - Order Number
    - Customer Name
    - Total
    - Status
    - Placed Date
    - Actions (Edit, Fulfill, Cancel)
  Filters:
    - Status (exposed): All, Pending, Confirmed, Preparing, Out for Delivery
    - Date range (exposed)
  Sort: Placed Date DESC
```

#### Inventory Management (`/admin/store/inventory`)

```yaml
View: Store Inventory
  Display: Page
  Path: /admin/store/inventory
  Access: Role - Store Admin, Budtender
  Contextual Filter:
    - Stores (from current user's field_assigned_store)
  Fields:
    - Product Name
    - SKU
    - Category
    - Stock Quantity (editable)
    - Price
    - Last Updated
  Filters:
    - Category (exposed): Flower, Edibles, Concentrates, etc.
    - Stock Status (exposed): In Stock, Low Stock (<10), Out of Stock
  Bulk Operations:
    - Update stock levels
    - Mark as out of stock
```

#### Staff Management (`/admin/store/staff`)

```yaml
View: Store Staff
  Display: Page
  Path: /admin/store/staff
  Access: Role - Store Admin only
  Contextual Filter:
    - Store ID (from current user's field_assigned_store)
  Relationships:
    - User → Store Employees
  Fields:
    - Employee Name
    - Role (Admin, Budtender, Driver)
    - Email
    - Phone
    - Hire Date
    - Status (Active/Inactive)
    - Actions (Edit, Deactivate)
  Exposed Form:
    - Add New Employee button (opens user creation form with store pre-selected)
```

---

## Driver Assignment & Delivery Workflow

### Driver Mobile App (Future Phase)

While the main app is React-based for customers and web dashboards for store admins, drivers need a mobile-optimized interface:

```
Driver App Features:
├── Login (store-specific credentials)
├── Today's Deliveries List
│   ├── Pending assignments
│   ├── Active delivery (current route)
│   └── Completed deliveries
├── Delivery Detail View
│   ├── Customer name (first name only for privacy)
│   ├── Delivery address with map
│   ├── Order items (for verification)
│   ├── Special instructions
│   ├── "Start Delivery" button → GPS tracking starts
│   ├── "Mark Delivered" button
│   └── Photo upload (proof of delivery)
├── Earnings Dashboard (daily/weekly totals)
└── Chat with store (support)
```

### Order Assignment Logic

```php
// lompoc_multistore/src/Service/DriverAssignment.php

public function assignDriver(OrderInterface $order) {
  $store_id = $order->get('stores')->target_id;
  
  // Get all active drivers for this store
  $query = \Drupal::entityTypeManager()
    ->getStorage('user')
    ->getQuery()
    ->condition('field_assigned_store', $store_id)
    ->condition('field_store_role', 'driver')
    ->condition('status', 1);
  
  $driver_ids = $query->execute();
  
  // Algorithm options:
  // 1. Round-robin (simple, fair)
  // 2. Fewest active deliveries (load balancing)
  // 3. Closest to delivery address (efficiency)
  // 4. Manual assignment by store admin
  
  // For now: Manual assignment via admin UI
  // Future: Auto-assign to driver with fewest active deliveries
}
```

---

## Store Settings Configuration UI

### Custom Form: Store Settings

Create a custom form at `/admin/store/settings` for store admins:

```php
// lompoc_multistore/src/Form/StoreSettingsForm.php

public function buildForm(array $form, FormStateInterface $form_state) {
  $user = \Drupal::currentUser();
  $user_entity = User::load($user->id());
  $store_id = $user_entity->get('field_assigned_store')->target_id;
  $store = Store::load($store_id);
  
  $form['branding'] = [
    '#type' => 'details',
    '#title' => $this->t('Branding'),
    '#open' => TRUE,
  ];
  
  $form['branding']['logo'] = [
    '#type' => 'managed_file',
    '#title' => $this->t('Store Logo'),
    '#upload_location' => 'public://store-logos/',
    '#default_value' => $store->get('field_logo')->target_id,
  ];
  
  $form['branding']['primary_color'] = [
    '#type' => 'color',
    '#title' => $this->t('Primary Brand Color'),
    '#default_value' => $store->get('field_primary_color')->value,
  ];
  
  $form['hours'] = [
    '#type' => 'details',
    '#title' => $this->t('Business Hours'),
  ];
  
  $days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  foreach ($days as $index => $day) {
    $form['hours'][$day] = [
      '#type' => 'fieldset',
      '#title' => $day,
    ];
    
    $form['hours'][$day]['open'] = [
      '#type' => 'time',
      '#title' => $this->t('Open'),
    ];
    
    $form['hours'][$day]['close'] = [
      '#type' => 'time',
      '#title' => $this->t('Close'),
    ];
    
    $form['hours'][$day]['closed'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('Closed'),
    ];
  }
  
  $form['delivery'] = [
    '#type' => 'details',
    '#title' => $this->t('Delivery Settings'),
  ];
  
  $form['delivery']['delivery_fee'] = [
    '#type' => 'commerce_price',
    '#title' => $this->t('Delivery Fee'),
    '#default_value' => $store->get('field_delivery_fee')->getValue(),
  ];
  
  $form['delivery']['minimum_order'] = [
    '#type' => 'commerce_price',
    '#title' => $this->t('Minimum Order'),
    '#default_value' => $store->get('field_minimum_order')->getValue(),
  ];
  
  $form['submit'] = [
    '#type' => 'submit',
    '#value' => $this->t('Save Settings'),
  ];
  
  return $form;
}
```

---

## API Endpoints for Multi-Store

### Store Listing

```http
GET /api/stores?filter[city]=Lompoc&filter[status]=active

Response:
{
  "data": [
    {
      "type": "commerce_store--dispensary",
      "id": "uuid-1",
      "attributes": {
        "name": "Green Valley Dispensary",
        "address": {
          "address_line1": "123 H Street",
          "locality": "Lompoc",
          "administrative_area": "CA",
          "postal_code": "93436"
        },
        "field_phone": "(805) 555-0100",
        "field_delivery_fee": { "number": "5.00", "currency_code": "USD" },
        "field_minimum_order": { "number": "50.00", "currency_code": "USD" },
        "field_delivery_radius": 5,
        "field_primary_color": "#2D5F3F",
        "field_hours": {
          "monday": { "open": "09:00", "close": "21:00", "closed": false },
          ...
        }
      },
      "relationships": {
        "field_logo": { ... }
      }
    }
  ]
}
```

### Store-Specific Product Catalog

```http
GET /api/products?filter[stores.id]=uuid-1&filter[in_stock]=true

Response:
{
  "data": [
    {
      "type": "commerce_product--flower",
      "id": "product-uuid",
      "attributes": {
        "title": "Blue Dream",
        "sku": "FLW-BD-3.5G",
        "field_thc_percentage": 22.5,
        "price": { "number": "45.00", "currency_code": "USD" }
      },
      "relationships": {
        "stores": {
          "data": [{ "type": "commerce_store--dispensary", "id": "uuid-1" }]
        }
      },
      "meta": {
        "stock_quantity": 15 // From store_product_stock table
      }
    }
  ]
}
```

---

## Compliance for Multi-Store in Lompoc

### California-Specific Requirements

```yaml
License Requirements (Per Store):
  - Each store needs separate Type 9 Retail Non-Storefront license
  - Each store's license displayed on storefront and website
  - Track-and-trace via METRC (shared platform login, per-store manifests)
  
Age Verification:
  - Must verify 21+ for recreational
  - Medical patients 18+ with valid card
  - ID scan required on first order (store-agnostic, platform-wide)
  - Re-verify every 6 months or on suspicious activity

Purchase Limits (Per Store Per Day):
  - Recreational: 28g flower, 8g concentrate, 800mg edibles
  - Medical: 70g flower, 20g concentrate, 2000mg edibles
  - Limits enforced PER STORE (customer can't circumvent by ordering from multiple stores same day)
  
Delivery Requirements:
  - Driver must have valid California driver's license
  - Vehicle must display no cannabis-related branding (law changed in 2023)
  - Orders sealed in child-resistant, opaque packaging
  - Manifest required for each delivery (printed receipt)
  - No deliveries to federal property (Vandenberg Space Force Base)
```

### Multi-Store Purchase Limit Enforcement

```php
// Prevent customer from exceeding daily limits across ALL Lompoc stores

public function validateDailyLimits(OrderInterface $order) {
  $customer = $order->getCustomer();
  $order_date = $order->getPlacedTime();
  
  // Get ALL orders from customer today across ALL stores
  $query = \Drupal::entityTypeManager()
    ->getStorage('commerce_order')
    ->getQuery()
    ->condition('uid', $customer->id())
    ->condition('placed', strtotime('today'), '>=')
    ->condition('state', 'completed');
  
  $order_ids = $query->execute();
  
  // Calculate total THC purchased today (all stores combined)
  $total_thc_mg = 0;
  $total_flower_g = 0;
  
  foreach (Order::loadMultiple($order_ids) as $existing_order) {
    // Sum up THC and flower quantities
    // ...
  }
  
  // Check against limits
  $customer_type = $customer->get('field_customer_type')->value;
  $limits = $customer_type === 'medical' 
    ? ['thc' => 2000, 'flower' => 70]
    : ['thc' => 800, 'flower' => 28];
  
  if ($total_thc_mg > $limits['thc']) {
    throw new \Exception('Daily THC limit exceeded across all stores');
  }
}
```

---

## Documentation Updates Required

### Update `CLAUDE.md`

Add this section to the existing CLAUDE.md:

```markdown
## Multi-Store Architecture

This platform serves **multiple independent cannabis dispensaries in Lompoc, CA**. Each store has:
- Separate inventory and stock levels
- Own staff (admins, budtenders, drivers)
- Unique branding (logo, colors)
- Independent delivery zones and fees

Key multi-store principles:
- Store isolation: Admins only see their own store's data
- Shared product catalog: All stores choose from same master catalog
- Single customer account: Customers order from any store with one login
- Cross-store compliance: Daily purchase limits enforced platform-wide

See `docs/architecture/multi-store.md` for complete details.
```

### Create `docs/architecture/multi-store.md`

Save this entire document as `docs/architecture/multi-store.md` in your repo.

### Create `docs/drupal/store-configuration.md`

```markdown
# Store Configuration Guide

## Adding a New Dispensary

1. **Create Store Entity**
   - Commerce → Configuration → Stores → Add store
   - Fill in: Name, Address, Phone, License #
   - Upload logo (min 400x400px, PNG with transparent background)
   - Set colors (use brand guidelines)
   - Configure hours, delivery fee, minimum order

2. **Assign Store Admin**
   - People → Add user
   - Username: owner's email
   - Assign role: "Store Admin"
   - Set field_assigned_store: [New Store]
   - Set field_store_role: "store_admin"

3. **Configure Delivery Zones**
   - Admin → Store → Delivery Zones → Add zone
   - Set ZIP codes served
   - Set delivery fee and minimum order per zone

4. **Add Products to Store Inventory**
   - Products → Select products from catalog
   - Click "Add to Store" → Select store
   - Set initial stock levels per product

5. **Test Order Flow**
   - Create test customer account
   - Place order as customer
   - Verify store admin can see order in dashboard
   - Assign driver and complete test delivery
```

---

## Future Enhancements

### Phase 2 Features

- **Loyalty Programs (Per Store)** — Each store can offer points/rewards
- **Store-Specific Promotions** — Daily deals, happy hours
- **Multi-Store Comparison** — Show customers price differences across stores
- **Store Ratings & Reviews** — Customer feedback per store
- **Franchise Reporting** — If one owner runs multiple stores, consolidated reporting
- **Store Analytics Dashboard** — Sales trends, popular products, peak hours
- **Inventory Sync** — Transfer stock between stores (with compliance logging)

---

**Remember:** Each store is independent but shares the platform infrastructure. This allows rapid onboarding of new Lompoc dispensaries without rebuilding the tech stack.
