/**
 * BudHound API Service — all HTTP calls to Drupal JSON:API backend.
 * Components must NEVER call fetch/axios directly; use this module.
 */

import axios from 'axios';
import type { Store, Product, Order, User, Address, ApiResponse } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Attach auth token to every request if available
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('budhound_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 — clear token and redirect to login
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('budhound_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────

export interface LoginPayload {
  email: string;
  password: string;
}

export interface OAuthTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
}

export interface AuthResult {
  token: OAuthTokenResponse;
  user: User;
}

/**
 * Two-step login: obtain OAuth token, then fetch the authenticated user profile.
 * Drupal Simple OAuth only returns token data — user info requires a separate call.
 */
export async function login(payload: LoginPayload): Promise<AuthResult> {
  const tokenResponse = await axios.post<OAuthTokenResponse>(
    `${BASE_URL}/oauth/token`,
    new URLSearchParams({
      grant_type: 'password',
      client_id: import.meta.env.VITE_DRUPAL_CLIENT_ID ?? '',
      client_secret: import.meta.env.VITE_DRUPAL_CLIENT_SECRET ?? '',
      username: payload.email,
      password: payload.password,
    }),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
  );

  localStorage.setItem('budhound_token', tokenResponse.data.access_token);

  const user = await getMe();
  return { token: tokenResponse.data, user };
}

export async function register(payload: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
}): Promise<AuthResult> {
  const response = await client.post<{ data: { id: string } }>(
    '/jsonapi/user/user',
    {
      data: {
        type: 'user--user',
        attributes: {
          name: payload.email,
          mail: payload.email,
          pass: { value: payload.password },
          field_first_name: payload.first_name,
          field_last_name: payload.last_name,
          ...(payload.phone ? { field_phone: payload.phone } : {}),
        },
      },
    },
  );

  if (!response.data?.data?.id) {
    throw new Error('Registration failed');
  }

  return login({ email: payload.email, password: payload.password });
}

export async function getMe(): Promise<User> {
  const response = await client.get<{ data: User }>('/api/v1/me');
  return response.data.data;
}

// ── Stores ────────────────────────────────────────────────────

export async function getStores(): Promise<Store[]> {
  const response = await client.get<ApiResponse<Store[]>>('/api/v1/stores');
  return response.data.data;
}

export async function getStore(slug: string): Promise<Store> {
  const response = await client.get<ApiResponse<Store>>(`/api/v1/stores/${slug}`);
  return response.data.data;
}

// ── Products ──────────────────────────────────────────────────

export interface ProductFilters {
  store_slug?: string;
  category?: string;
  search?: string;
  page?: number;
  per_page?: number;
}

export async function getStoreProducts(storeSlug: string, category?: string): Promise<Product[]> {
  const response = await client.get<ApiResponse<Product[]>>(`/api/v1/stores/${storeSlug}/products`, {
    params: { category },
  });
  return response.data.data;
}

export async function searchProducts(query: string): Promise<Product[]> {
  const response = await client.get<ApiResponse<Product[]>>('/api/v1/products/search', {
    params: { q: query },
  });
  return response.data.data;
}

// ── Orders ────────────────────────────────────────────────────

export interface CreateOrderPayload {
  store_id: string;
  address_id: string;
  items: Array<{ product_id: string; quantity: number }>;
  notes?: string;
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const response = await client.post<ApiResponse<Order>>('/api/v1/orders', payload);
  return response.data.data;
}

export async function getOrder(id: string): Promise<Order> {
  const response = await client.get<ApiResponse<Order>>(`/api/v1/orders/${id}`);
  return response.data.data;
}

export async function getMyOrders(): Promise<Order[]> {
  const response = await client.get<ApiResponse<Order[]>>('/api/v1/orders');
  return response.data.data;
}

// ── Addresses ─────────────────────────────────────────────────

export async function getAddresses(): Promise<Address[]> {
  const response = await client.get<ApiResponse<Address[]>>('/api/v1/addresses');
  return response.data.data;
}

export async function createAddress(payload: Omit<Address, 'id' | 'user_id'>): Promise<Address> {
  const response = await client.post<ApiResponse<Address>>('/api/v1/addresses', payload);
  return response.data.data;
}

// ── ID Verification ───────────────────────────────────────────

export async function uploadIdDocument(file: File, documentType: string): Promise<void> {
  const formData = new FormData();
  formData.append('document', file);
  formData.append('document_type', documentType);

  await client.post('/api/v1/id-verification', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}
