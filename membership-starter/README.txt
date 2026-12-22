MEMBERHUB — SUPABASE CONNECTED MEMBERSHIP WEBSITE
=================================================

SUPABASE PROJECT
----------------
Project: membership
Project URL: https://snfevmqxzwtfuqtayglq.supabase.co
The public publishable key is configured in assets/js/supabase-config.js.
It is safe for browser use when Row Level Security policies remain enabled.
NEVER add a Supabase secret/service_role key to frontend files.

HOW TO RUN
----------
1. Extract the ZIP.
2. Upload the folder to an HTTPS static host (Netlify, Vercel, GitHub Pages, etc.).
3. Configure the same production URL under Supabase Authentication > URL Configuration > Site URL and Redirect URLs.
4. Test registration and login using the published HTTPS address.

MEMBER FEATURES
---------------
- Register at any age with name, email, phone, age (0–150) and password.
- Supabase Auth handles passwords; passwords are never stored in application tables.
- Member profile and points account are created automatically by database triggers.
- Members see their own profile, points, vouchers and redemption status.
- Voucher use creates a pending request; points and stock change only after manager approval.
- Forgot password sends a secure email reset link. The member sets the new password after opening that link.
- Age is entered directly by the member and stored in Supabase. Members can update their age only through a future manager/admin workflow; it does not automatically increase each year.

MANAGER FEATURES
----------------
- Manager signs in with an email and password.
- Manager role must be granted manually in SQL Editor (see below).
- View member directory, ages, points and tiers.
- Create/deactivate vouchers. Expiry must be tomorrow or later (also enforced by a database trigger).
- Review pending voucher requests. Approval deducts points and stock in one database transaction.
- Adjust member points with a required reason and transaction history.
- Dashboard subscribes to Supabase Realtime for cross-device updates.

FIRST MANAGER SETUP
-------------------
1. In Supabase Dashboard > Authentication > Users, create the manager account using the email/password you want to use.
2. Copy that manager user's UUID.
3. Open SQL Editor and run (replace the UUID):

   insert into public.manager_roles (user_id, is_active)
   values ('PASTE-MANAGER-USER-UUID-HERE', true);

4. The manager can now sign in at /manager/login.html. Do not expose manager role assignment to public signup.

AUTH SETTINGS
-------------
- In Authentication > URL Configuration, set Site URL to your published HTTPS URL.
- Add https://YOUR-DOMAIN/member/reset-password.html to Redirect URLs.
- Keep email confirmation enabled for member registration.
- Configure custom SMTP before public launch for reliable password recovery/confirmation emails.

IMPORTANT
---------
- Existing localStorage demo users are NOT imported. They must register again or be imported through a secure admin process.
- This ZIP contains the frontend integration. The database schema, triggers, RLS policies and RPC functions have already been created in the Supabase project.
- The browser key is a publishable key, not a secret. All private operations are protected by RLS and manager role checks.
- Migration 005_use_manual_age.sql adds a numeric age field and updates the signup trigger to accept ages from 0 to 150. Apply this migration to the connected Supabase project before deploying the updated website.
- Do not enable public INSERT/UPDATE on manager_roles. Only the project owner should assign managers in SQL Editor.
- Test in a staging environment before using real customer records.
