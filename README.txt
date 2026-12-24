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
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7


LOGIN TROUBLESHOOTING
=====================

MEMBER LOGIN
- Member login uses the registered EMAIL ADDRESS and password (not a username).
- The member login page must contain an input with id="email".
- If registration says to check email, open the Supabase confirmation email first, then log in.
- Confirm that migration supabase/005_use_manual_age.sql has been run in the Supabase SQL Editor. The current registration form sends an "age" field, and this migration updates the database trigger to accept it.
- In Supabase Authentication > Users, confirm the registered member exists and its email is confirmed.

MANAGER LOGIN
- The manager page displays only Username and Password.
- Username must be: manager
- Supabase Auth still uses this hidden internal email: manager@memberhub.test
- Create a Supabase Auth user with email manager@memberhub.test and set its password to the manager password you want to use. Confirm the email / mark the user as confirmed in Supabase Dashboard.
- Copy that user's UUID from Authentication > Users, then run this SQL in the SQL Editor:

  INSERT INTO public.manager_roles (user_id, is_active)
  VALUES ('PASTE-MANAGER-USER-UUID-HERE', true)
  ON CONFLICT (user_id) DO UPDATE SET is_active = true;

- Do not create a manager account by registering through the member registration page.
- Manager login will fail until both the Auth user and active manager_roles row exist.

SUPABASE CONFIGURATION
- Check that assets/js/supabase-config.js contains the correct project URL and publishable key for the same Supabase project where the migrations and Auth users were created.
- Never put a Supabase service_role or secret key in frontend files.


NO-EMAIL-VERIFICATION REGISTRATION
==================================

The requested registration flow is immediate signup with no confirmation email.
In the Supabase Dashboard for this project:
1. Open Authentication.
2. Open Sign In / Providers (or the Email provider settings).
3. Keep Email signups enabled.
4. Turn OFF "Confirm email".
5. Save the setting.

With Confirm email disabled, Supabase returns an active session immediately.
The database trigger in supabase/005_use_manual_age.sql creates the member's
public.profiles row and the profile trigger creates the point_accounts row.
The manager dashboard reads the same public.profiles table, so the new member
appears there automatically after successful registration.

IMPORTANT:
- Run all SQL migrations, especially 005_use_manual_age.sql, in the same
  Supabase project configured in assets/js/supabase-config.js.
- Turning off confirmation means Supabase accepts unverified email addresses.
  A user can register using an email address they do not own. Password recovery
  by email may therefore be unreliable and account ownership is not proven.
- This setting is controlled in Supabase Dashboard; frontend code cannot switch
  it off by itself.


SEPARATE MANAGER LOGIN USING NETLIFY (NO SUPABASE MANAGER AUTH)
==============================================================

Manager login is separate from Supabase Auth. Members continue using Supabase
Auth and their member data continues to be stored in the same Supabase project.
Only manager pages/scripts and Netlify Functions were changed.

NETLIFY SITE SETTINGS
1. In Netlify, open Site configuration > Environment variables.
2. Add these variables:
   MANAGER_USERNAME = manager
<<<<<<< HEAD
   MANAGER_PASSWORD = admin123 (your requested initial password; change it before public launch)
=======
   MANAGER_PASSWORD = choose a strong manager password
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
   MANAGER_SESSION_SECRET = a long random secret (at least 32 random characters)
   SUPABASE_URL = https://snfevmqxzwtfuqtayglq.supabase.co
   SUPABASE_SERVICE_ROLE_KEY = the project's service_role/secret key
3. The SUPABASE_SERVICE_ROLE_KEY must ONLY be stored in Netlify environment
   variables. Never put it in HTML, browser JavaScript, or GitHub.
4. In Netlify build settings, set Base directory to membership-starter if the
   repository root contains this folder. The netlify.toml inside that folder
   publishes "." and uses "netlify/functions".
   If you upload the contents of membership-starter as the site root instead,
   leave Base directory blank.
5. Trigger a fresh deploy after setting environment variables.

MANAGER ACCESS
- Manager username is "manager".
<<<<<<< HEAD
- Initial manager password requested for this build: "admin123"; it is configured only as the server-side MANAGER_PASSWORD environment variable, not in browser code. Change it before public launch.
=======
- Set the manager password in Netlify as MANAGER_PASSWORD.
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
- Manager login is checked by a server-side Netlify Function, not Supabase Auth.
- The dashboard calls a token-protected Netlify Function for member lists,
  points, vouchers and redemption reviews. That function uses the Supabase
  service role key on the server only.
- Manager sessions expire after 8 hours, and the browser signs out after
  5 minutes of inactivity.
- The manager portal refreshes data every 15 seconds.

IMPORTANT DATABASE REQUIREMENTS
- Keep the existing Supabase schema and migrations.
- The manager API calls the existing RPC functions:
  review_voucher_redemption and adjust_member_points.
- Confirm those RPC functions exist in the deployed Supabase project and that
  the deployed profiles table has the age column from the manual-age migration.
- No manager_roles Auth user is required for this separate manager login.
- Do not expose or paste the service_role/secret key in public files or chat.


REQUIRED ONE-TIME SQL FOR SEPARATE MANAGER BACKEND
==================================================
Before manager dashboard actions (points adjustment and redemption approval)
can work, open the Supabase SQL Editor for the same project and run the full
contents of:
  supabase/006_manager_service_functions.sql

This creates two narrowly scoped functions that accept calls only from the
server-side service_role backend. They preserve atomic points/stock updates.
Do not grant service_role or the service key to any browser client.
<<<<<<< HEAD


PUBLIC MENU
- Public menu URL path: /menu/ (no login required).
- Manager dashboard now includes Menu management to add, edit, hide, and delete products, update prices/categories/descriptions, and upload JPG/PNG/WEBP photos (max 3.5 MB).
- Menu rows live in Supabase public.menu_items. Product photos live in the public menu-images Storage bucket. Public visitors can only read available menu rows; all changes use the protected Netlify manager API.
- The public menu listens for Supabase Realtime changes, so manager edits appear without a redeploy or manual page refresh.
=======
>>>>>>> 7251fae (1)
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
