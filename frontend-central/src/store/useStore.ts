/**
 * Global Zustand store for BudHound Central Marketplace.
 * Manages auth state, shopping cart, and active delivery tracking.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, CartItem, Product, Store, DriverPosition } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  ageConfirmed: boolean; // sessionStorage-based
}

interface CartState {
  items: CartItem[];
  storeId: string | null; // Cart is always single-store
}

interface TrackingState {
  activeOrderId: string | null;
  driverPosition: DriverPosition | null;
  deliveryStatus: string | null;
}

interface BudHoundStore extends AuthState, CartState, TrackingState {
  // Auth actions
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  setAgeConfirmed: () => void;

  // Cart actions
  addToCart: (product: Product, storeId: string) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: () => number;
  cartCount: () => number;

  // Tracking actions
  setActiveOrder: (orderId: string) => void;
  updateDriverPosition: (position: DriverPosition) => void;
  updateDeliveryStatus: (status: string) => void;
  clearTracking: () => void;
}

export const useStore = create<BudHoundStore>()(
  persist(
    (set, get) => ({
      // Auth initial state
      user: null,
      token: null,
      isAuthenticated: false,
      ageConfirmed: false,

      // Cart initial state
      items: [],
      storeId: null,

      // Tracking initial state
      activeOrderId: null,
      driverPosition: null,
      deliveryStatus: null,

      // ── Auth Actions ────────────────────────────────────────
      setAuth: (token, user) => {
        localStorage.setItem('budhound_token', token);
        set({ token, user, isAuthenticated: true });
      },

      logout: () => {
        localStorage.removeItem('budhound_token');
        set({ token: null, user: null, isAuthenticated: false, items: [], storeId: null });
      },

      setAgeConfirmed: () => {
        sessionStorage.setItem('age_confirmed', 'true');
        set({ ageConfirmed: true });
      },

      // ── Cart Actions ────────────────────────────────────────
      addToCart: (product, storeId) => {
        const { items, storeId: currentStoreId } = get();

        // Clear cart if switching stores
        if (currentStoreId && currentStoreId !== storeId) {
          if (!confirm('Your cart contains items from another store. Start a new cart?')) {
            return;
          }
          set({ items: [], storeId });
        }

        const existing = items.find((i) => i.product.id === product.id);
        if (existing) {
          set({
            items: items.map((i) =>
              i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
            ),
          });
        } else {
          set({ items: [...items, { product, quantity: 1 }], storeId });
        }
      },

      removeFromCart: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.product.id !== productId),
          storeId: state.items.length === 1 ? null : state.storeId,
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.product.id === productId ? { ...i, quantity } : i
          ),
        }));
      },

      clearCart: () => set({ items: [], storeId: null }),

      cartTotal: () =>
        get().items.reduce((sum, item) => sum + item.product.price_cents * item.quantity, 0),

      cartCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),

      // ── Tracking Actions ────────────────────────────────────
      setActiveOrder: (orderId) => set({ activeOrderId: orderId }),

      updateDriverPosition: (position) => set({ driverPosition: position }),

      updateDeliveryStatus: (status) => set({ deliveryStatus: status }),

      clearTracking: () => set({ activeOrderId: null, driverPosition: null, deliveryStatus: null }),
    }),
    {
      name: 'budhound-storage',
      partialize: (state) => ({
        // Only persist auth and cart; tracking is ephemeral
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        items: state.items,
        storeId: state.storeId,
      }),
    }
  )
);

// Re-check age confirmation from sessionStorage on load
if (sessionStorage.getItem('age_confirmed') === 'true') {
  useStore.setState({ ageConfirmed: true });
}
