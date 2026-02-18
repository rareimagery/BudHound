/**
 * Thermal receipt printer service.
 * Uses the Web USB API (Chrome only) or network printing fallback.
 */

export interface ReceiptData {
  store_name: string;
  store_address: string;
  receipt_number: string;
  employee_name: string;
  items: Array<{ name: string; quantity: number; price_cents: number }>;
  subtotal_cents: number;
  tax_cents: number;
  total_cents: number;
  payment_method: string;
  tendered_cents?: number;
  change_cents?: number;
  timestamp: string;
}

/**
 * Formats a receipt as plain text for thermal printing (58mm/80mm paper).
 */
function formatReceipt(data: ReceiptData): string {
  const line = '─'.repeat(32);
  const center = (text: string, width = 32) => text.padStart(Math.floor((width + text.length) / 2)).padEnd(width);
  const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
  const row = (left: string, right: string, width = 32) =>
    left + right.padStart(width - left.length);

  const lines: string[] = [
    center(data.store_name),
    center(data.store_address),
    '',
    line,
    `Receipt: ${data.receipt_number}`,
    `Date: ${new Date(data.timestamp).toLocaleString()}`,
    `Server: ${data.employee_name}`,
    line,
    ...data.items.map((item) =>
      `${item.quantity}x ${item.name.substring(0, 22)}\n  ${money(item.price_cents * item.quantity)}`
    ),
    line,
    row('Subtotal', money(data.subtotal_cents)),
    row('Tax', money(data.tax_cents)),
    row('TOTAL', money(data.total_cents)),
    '',
    `Payment: ${data.payment_method.toUpperCase()}`,
    ...(data.payment_method === 'cash' ? [
      row('Tendered', money(data.tendered_cents ?? 0)),
      row('Change', money(data.change_cents ?? 0)),
    ] : []),
    line,
    '',
    center('For use by persons 21+ only.'),
    center('Keep out of reach of children.'),
    '',
    center('Thank you!'),
  ];

  return lines.join('\n');
}

/**
 * Sends receipt to the configured printer.
 * In production, this would use WebUSB or a network print server.
 */
export async function printReceipt(data: ReceiptData): Promise<void> {
  const receiptText = formatReceipt(data);

  // Development: open in new window for testing
  if (import.meta.env.DEV) {
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(`<pre style="font-family:monospace;font-size:12px">${receiptText}</pre>`);
      win.print();
    }
    return;
  }

  // Production: POST to local print server or WebUSB
  const printServerUrl = import.meta.env.VITE_PRINT_SERVER_URL || 'http://localhost:8888/print';
  try {
    await fetch(printServerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: receiptText }),
    });
  } catch {
    console.error('Printer not available — receipt saved to console:\n', receiptText);
  }
}
