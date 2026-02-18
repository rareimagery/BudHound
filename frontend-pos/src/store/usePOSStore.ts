/**
 * Zustand POS store — manages active sale, cart, and shift state.
 */

import { create } from 'zustand';

export interface POSProduct {
  id: string;
  name: string;
  sku: string;
  price_cents: number;
  category: string;
  thc_percentage: number | null;
  image_url: string | null;
}

export interface POSCartItem {
  product: POSProduct;
  quantity: number;
}

export interface Shift {
  id: string;
  employee_id: string;
  store_id: string;
  register_id: string;
  opened_at: string;
  opening_cash_cents: number;
}

interface POSState {
  // Auth
  employeeId: string | null;
  employeeName: string | null;
  storeId: string | null;
  token: string | null;

  // Active shift
  activeShift: Shift | null;

  // Active sale cart
  cart: POSCartItem[];

  // Customer being served (looked up by phone/email)
  currentCustomerId: string | null;
  currentCustomerName: string | null;

  // Actions
  setEmployee: (id: string, name: string, storeId: string, token: string) => void;
  logout: () => void;
  setShift: (shift: Shift) => void;
  clearShift: () => void;
  addToCart: (product: POSProduct) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  setCustomer: (id: string, name: string) => void;
  clearCustomer: () => void;
  cartSubtotal: () => number;
}

export const usePOSStore = create<POSState>((set, get) => ({
  employeeId: null,
  employeeName: null,
  storeId: null,
  token: null,
  activeShift: null,
  cart: [],
  currentCustomerId: null,
  currentCustomerName: null,

  setEmployee: (id, name, storeId, token) => {
    localStorage.setItem('pos_token', token);
    set({ employeeId: id, employeeName: name, storeId, token });
  },

  logout: () => {
    localStorage.removeItem('pos_token');
    set({ employeeId: null, employeeName: null, storeId: null, token: null, activeShift: null, cart: [] });
  },

  setShift: (shift) => set({ activeShift: shift }),
  clearShift: () => set({ activeShift: null }),

  addToCart: (product) => {
    const { cart } = get();
    const existing = cart.find((i) => i.product.id === product.id);
    if (existing) {
      set({ cart: cart.map((i) => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) });
    } else {
      set({ cart: [...cart, { product, quantity: 1 }] });
    }
  },

  removeFromCart: (productId) =>
    set((state) => ({ cart: state.cart.filter((i) => i.product.id !== productId) })),

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) { get().removeFromCart(productId); return; }
    set((state) => ({
      cart: state.cart.map((i) => i.product.id === productId ? { ...i, quantity } : i),
    }));
  },

  clearCart: () => set({ cart: [], currentCustomerId: null, currentCustomerName: null }),

  setCustomer: (id, name) => set({ currentCustomerId: id, currentCustomerName: name }),
  clearCustomer: () => set({ currentCustomerId: null, currentCustomerName: null }),

  cartSubtotal: () => get().cart.reduce((sum, i) => sum + i.product.price_cents * i.quantity, 0),
}));
