/**
 * Store configuration — read from environment variables.
 * Each dispensary deploys this app with their own .env file.
 */

export interface StoreConfig {
  storeId: string;
  storeName: string;
  primaryColor: string;
  secondaryColor: string;
  domain: string;
  apiUrl: string;
  socketUrl: string;
  googleMapsKey: string;
}

function getConfig(): StoreConfig {
  const storeId = import.meta.env.VITE_STORE_ID;
  if (!storeId) {
    console.warn('VITE_STORE_ID not set — using default store configuration');
  }

  return {
    storeId: storeId || 'default',
    storeName: import.meta.env.VITE_STORE_NAME || 'Cannabis Dispensary',
    primaryColor: import.meta.env.VITE_PRIMARY_COLOR || '#2D5F3F',
    secondaryColor: import.meta.env.VITE_SECONDARY_COLOR || '#F5E6D3',
    domain: import.meta.env.VITE_DOMAIN || 'localhost',
    apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:8080',
    socketUrl: import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001',
    googleMapsKey: import.meta.env.VITE_GOOGLE_MAPS_KEY || '',
  };
}

export const storeConfig = getConfig();

/**
 * Applies store branding as CSS custom properties on :root.
 * Call this once at app startup.
 */
export function applyStoreBranding(config: StoreConfig = storeConfig): void {
  const root = document.documentElement;
  root.style.setProperty('--color-primary', config.primaryColor);
  root.style.setProperty('--color-secondary', config.secondaryColor);
  document.title = config.storeName;

  // Update favicon color (SVG)
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (link) {
    link.href = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='${encodeURIComponent(config.primaryColor)}'/><text y='.9em' font-size='80' x='10'>🌿</text></svg>`;
  }
}
