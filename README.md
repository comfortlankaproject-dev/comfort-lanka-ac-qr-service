# Comfort Lanka Engineering — AC Care QR Portal

Sinhala-first AC care portal with QR service history, maintenance checklists, office booking management and WhatsApp booking requests.

## Live data setup

The website can use Supabase for shared customer, service and booking records. GitHub Pages serves the front end; Supabase provides the database and staff sign-in. Follow [SUPABASE-SETUP.md](SUPABASE-SETUP.md), run [supabase-schema.sql](supabase-schema.sql), and add the project URL and **publishable key** in `supabase-config.js`.

The database rules allow a QR token to read only its AC's customer-safe service history and to submit booking requests. Only signed-in staff emails added to `staff_members` can manage units, service records and bookings. Never put a Supabase secret key in this public repository.

Until Supabase is configured, the site stays in demo mode: its sample records are stored in the current browser and do not sync between devices. Existing demo data is not migrated automatically.

## GitHub Pages

The published website is at <https://comfortlankaproject-dev.github.io/comfort-lanka-ac-qr-service/>. It deploys from the `main` branch root. QR stickers should be generated only after the final site URL and Supabase configuration are in place.

## Included

- Staff sign-in and shared AC unit, service-history and booking screens.
- Unit-specific QR stickers with customer-safe service/checklist history.
- Public booking form that records the request and opens WhatsApp to the business number.
- Supplied Comfort Lanka logo and mobile-friendly layout.
