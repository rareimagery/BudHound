# POS Hardware Requirements

## Minimum Hardware Per Register

| Component | Requirement | Recommended |
|---|---|---|
| Tablet / Computer | Chrome browser, 8GB RAM | iPad Pro 12.9" or Surface Pro |
| Receipt Printer | ESC/POS compatible, 80mm thermal | Epson TM-T88VI |
| Barcode Scanner | HID keyboard emulation USB | Honeywell Voyager 1250g |
| Cash Drawer | RJ11 trigger via printer | MMF Val-u Line |
| Card Reader | Stripe Terminal | Stripe BBPOS WisePOS E |
| Network | Ethernet or WiFi 802.11ac | Wired Ethernet preferred |

## Printer Setup

The BudHound POS uses the **Web USB API** or a local print server (Node.js) to communicate with ESC/POS printers.

### Local Print Server (Recommended for production)

Install on the POS computer:

```bash
# Install thermal-printer-node
npm install -g thermal-printer-node
thermal-printer-server --port 8888 --printer-type epson
```

Set in `.env`:
```
VITE_PRINT_SERVER_URL=http://localhost:8888/print
```

## Barcode Scanner Setup

HID keyboard-emulation scanners work out-of-the-box. The `scanner.ts` service listens for rapid keystrokes (< 100ms between characters) and interprets them as barcode scans.

**Supported formats:** Code 128, UPC-A, UPC-E, EAN-13, QR Code

## Stripe Terminal Setup

1. Log in to Stripe Dashboard
2. Create a Terminal location for the store
3. Register the BBPOS WisePOS E reader to the location
4. Set `STRIPE_TERMINAL_LOCATION_ID` in `.env`
5. The POS app will discover and connect to the reader automatically

## Offline Mode

The POS app supports limited offline operation:

- **Available offline:** Product lookup (cached), cash transactions
- **Requires connectivity:** Card payments, inventory sync, order submission
- Offline orders queue and sync when connectivity restored

## Network Requirements

- Minimum: 10 Mbps symmetric
- POS tablets and printers on same LAN segment
- Separate VLAN from customer WiFi recommended
