# Connect the AC portal to Supabase

This connects the public GitHub Pages website to one shared database. Keep the Supabase **publishable key** in the browser configuration; never use a secret or service-role key in the website.

## 1. Create a Supabase project

Create a project in Supabase under the Comfort Lanka account. After it finishes creating, open **Connect** or **Settings → API Keys** and copy the **Project URL** and **Publishable key**.

## 2. Create the database tables and access rules

In Supabase, open **SQL Editor → New query**. Paste the complete contents of `supabase-schema.sql` and run it. It creates the AC, service, staff and booking tables, plus the QR-only customer functions and row-level access rules.

## 3. Add the first staff account

In **Authentication → Users**, add the staff email and set its password. In SQL Editor, allow that same email to use the office dashboard:

```sql
insert into public.staff_members (email)
values (lower('your-staff-email@example.com'));
```

Replace the example with the exact staff email. Repeat for each staff member who should manage the portal.

## 4. Connect the website

In `supabase-config.js`, set the two values from step 1:

```js
window.CL_SUPABASE_CONFIG = {
  url: 'https://your-project-ref.supabase.co',
  publishableKey: 'sb_publishable_...',
};
```

Commit the updated file to the GitHub repository. GitHub Pages will redeploy. Open the site and sign in with the staff email and password. Do not paste a `sb_secret_...`, `service_role`, or database password into this file.

## 5. Register units and print QR stickers

After signing in, add each real AC unit. The database makes a unique QR token for each one. Download its QR image and attach it to that unit. Scanning the code opens only that unit's service history and booking form. New service records and customer booking requests then appear on all devices connected to the same database.

The customer booking form sends the request to the database and prepares a WhatsApp message addressed to the business number configured in `app.js`.
