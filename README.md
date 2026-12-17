# Comfort Lanka Engineering — AC Care QR Portal

A responsive, Sinhala-first static website for AC service histories, inspection checklists, unit QR codes and customer booking requests.

## Run it on GitHub Pages

1. Create a GitHub repository for the website and upload `index.html`, `styles.css`, `app.js`, `README.md`, and `comfort-lanka-logo.jpg`.
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the `main` branch and `/ (root)`, then save.
4. GitHub will provide the published website address. Open it once before creating QR stickers so each QR points to the published address.

The QR sticker URL is the published site address plus `?unit=CLC-1024` (each unit has its own ID). Scan it from another phone to open that unit's customer page.

## Included

- Customer page with AC details, service history and completed checklist items.
- Customer booking form that prepares a WhatsApp message, and an office booking list.
- Office dashboard for registering AC units, recording service checklists, viewing QR codes and downloading QR images.
- Mobile-friendly layout and the supplied Comfort Lanka logo.

## Important data setup

This version is a GitHub Pages demo. GitHub Pages only serves static files, so its demo units, service entries and bookings are saved in the current browser's local storage. Changes made on the office computer do **not** automatically appear on a customer's phone or another office device. The sample entries are marked as demo data.

Before using it for real customer records, connect it to a shared database and protect office actions with staff sign-in. That requires a backend/database project (for example, Supabase or Firebase) and its access policies; GitHub Pages by itself cannot securely store or share service records. The booking form opens WhatsApp with the request filled in and addressed to the business number configured as `COMPANY_WHATSAPP` near the top of `app.js`.

QR generation uses the QRCode.js library from cdnjs, and the optional fonts load from Google Fonts. Those two presentation features need an internet connection; the site can still show saved pages if the font service is unavailable.
