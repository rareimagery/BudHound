# POS Shift Procedures

## Opening a Shift

1. Navigate to http://pos.lompoc-cannabis.com (or localhost:3002 in dev)
2. Log in with employee email and password
3. Count the cash drawer starting balance
4. Enter the opening cash amount when prompted
5. The shift opens — you are now on the Active Sale screen

## Processing a Sale

1. Scan product barcode OR type SKU into the search box
2. Product added to cart automatically
3. Verify quantities and prices
4. Ask customer for ID (verify 21+)
5. Click **Charge** to proceed to payment
6. Select payment method: Cash / Card / CanPay
7. For cash: enter amount tendered — system calculates change
8. For card: terminal prompts customer to tap/insert
9. Receipt prints automatically
10. Cash drawer opens for cash transactions

## Refunds

Refunds must be processed by a store admin:

1. Look up the original receipt number
2. Go to `/admin/commerce/orders` in Drupal
3. Find the order and initiate a refund
4. For cash refunds: open drawer manually via the cash drawer button
5. Log the refund reason

## Closing a Shift

1. Click the menu → **Close Shift**
2. Count all cash in the drawer
3. Enter the final cash count
4. System calculates: Opening Cash + Cash Sales - Refunds = Expected Balance
5. Note any variance
6. Click **Close Shift & Sign Out**
7. Print the shift report
8. Secure the cash drawer

## Offline Mode

If internet is unavailable:

- **Cash transactions:** Continue normally — queue offline, sync on reconnect
- **Card transactions:** Declined (require connectivity)
- **Inventory:** Uses last cached stock levels
- Reconnect ASAP to sync offline sales

## Emergency Procedures

**Power failure:** Cash drawer can be opened manually by inserting a key into the drawer lock.

**Terminal unresponsive:** Hard refresh the browser (Ctrl+Shift+R). If still unresponsive, close browser and reopen. All in-progress sales are cleared — re-ring the sale.

**Printer offline:** Receipts can be emailed to the customer instead. Toggle in settings.
