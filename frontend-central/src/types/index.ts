// ── Core Domain Types for BudHound Platform ─────────────────

export interface Store {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone: string;
  address_line1: string;
  city: string;
  state: string;
  zip: string;
  latitude: number;
  longitude: number;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  delivery_fee_cents: number;
  minimum_order_cents: number;
  delivery_radius_miles: number;
  is_active: boolean;
  hours?: StoreHours[];
  distance_miles?: number;
}

export interface StoreHours {
  day_of_week: number; // 0=Sunday, 6=Saturday
  open_time: string;   // "09:00"
  close_time: string;  // "21:00"
  is_closed: boolean;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  thc_percentage: number | null;
  cbd_percentage: number | null;
  price_cents: number;
  image_url: string | null;
  description: string;
  strain_type: 'indica' | 'sativa' | 'hybrid' | null;
  brand: string | null;
  weight_grams: number | null;
  is_active: boolean;
  // Per-store fields (when fetched in store context)
  quantity?: number;
  price_override_cents?: number | null;
}

export type ProductCategory =
  | 'flower'
  | 'edibles'
  | 'concentrates'
  | 'tinctures'
  | 'topicals'
  | 'vapes'
  | 'accessories';

export interface User {
  id: string;
  email: string;
  phone: string | null;
  first_name: string;
  last_name: string;
  age_verified: boolean;
  id_verification_status: 'pending' | 'submitted' | 'approved' | 'rejected';
}

export interface Address {
  id: string;
  user_id: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  store_id: string;
  user_id: string;
  address_id: string;
  status: OrderStatus;
  order_type: 'online' | 'pos' | 'pickup';
  subtotal_cents: number;
  delivery_fee_cents: number;
  tax_cents: number;
  total_cents: number;
  notes: string | null;
  placed_at: string;
  delivered_at: string | null;
  items: OrderItem[];
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  unit_price_cents: number;
  line_total_cents: number;
  product?: Product;
}

export interface Delivery {
  id: string;
  order_id: string;
  driver_id: string;
  status: DeliveryStatus;
  pickup_address: Record<string, string>;
  delivery_address: Record<string, string>;
  pickup_lat: number;
  pickup_lng: number;
  delivery_lat: number;
  delivery_lng: number;
  route_distance_meters: number | null;
  route_duration_seconds: number | null;
  estimated_arrival_at: string | null;
}

export type DeliveryStatus =
  | 'pending'
  | 'assigned'
  | 'picked_up'
  | 'en_route'
  | 'arriving'
  | 'delivered'
  | 'cancelled';

export interface DriverPosition {
  lat: number;
  lng: number;
  heading: number | null;
  speed: number | null;
  eta: string | null;
  distance_remaining_meters: number;
  timestamp: string;
}

// API response wrappers
export interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    page: number;
    per_page: number;
  };
}

export interface ApiError {
  message: string;
  code?: string;
  field?: string;
}
