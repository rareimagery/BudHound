/**
 * Barcode scanner service.
 * Listens for rapid keyboard input (scanners emulate keyboard HID).
 * Typical scanners send barcode characters + Enter within 50ms.
 */

type ScanCallback = (barcode: string) => void;

interface ScannerOptions {
  onScan: ScanCallback;
  minLength?: number;
  timeoutMs?: number;
}

export function initBarcodeScanner({ onScan, minLength = 4, timeoutMs = 100 }: ScannerOptions): () => void {
  let buffer = '';
  let timeout: ReturnType<typeof setTimeout> | null = null;

  function handleKeydown(event: KeyboardEvent) {
    // Ignore modifier keys
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    if (event.key === 'Enter') {
      if (buffer.length >= minLength) {
        onScan(buffer.trim());
      }
      buffer = '';
      if (timeout) clearTimeout(timeout);
      return;
    }

    if (event.key.length === 1) {
      buffer += event.key;

      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        // Timeout — not a scanner (too slow), clear buffer
        buffer = '';
      }, timeoutMs);
    }
  }

  document.addEventListener('keydown', handleKeydown);

  // Return cleanup function
  return () => {
    document.removeEventListener('keydown', handleKeydown);
    if (timeout) clearTimeout(timeout);
  };
}
