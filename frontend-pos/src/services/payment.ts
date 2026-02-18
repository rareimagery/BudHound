/**
 * Payment processing service — Stripe Terminal + cash handling.
 */

import { loadStripe } from '@stripe/stripe-js';

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';

export type PaymentMethod = 'cash' | 'card' | 'canpay';

export interface PaymentResult {
  success: boolean;
  transaction_id?: string;
  error?: string;
}

/**
 * Process a card payment via Stripe Terminal.
 * In production this would use the Stripe Terminal SDK.
 */
export async function processCardPayment(amount_cents: number): Promise<PaymentResult> {
  try {
    // TODO: Initialize Stripe Terminal reader and collect payment
    // const stripe = await loadStripe(stripePublishableKey);
    // const terminal = await stripe.terminal.create(...);
    // const result = await terminal.collectPaymentMethod(...);

    // Stub for development
    console.log(`[Payment] Processing card payment: $${(amount_cents / 100).toFixed(2)}`);

    return {
      success: true,
      transaction_id: `pi_test_${Date.now()}`,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Payment failed',
    };
  }
}

/**
 * Calculate change for a cash transaction.
 */
export function calculateChange(total_cents: number, tendered_cents: number): number {
  return Math.max(0, tendered_cents - total_cents);
}

/**
 * Opens the cash drawer via the printer's cash drawer kick signal.
 * In production this would send a specific ESC/POS command.
 */
export async function openCashDrawer(): Promise<void> {
  const printServerUrl = import.meta.env.VITE_PRINT_SERVER_URL || 'http://localhost:8888/cash-drawer';
  try {
    await fetch(printServerUrl, { method: 'POST' });
  } catch {
    console.log('[POS] Cash drawer open signal sent (printer may be offline)');
  }
}
