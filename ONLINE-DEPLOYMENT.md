# MemberHub — publish the website online

This package is configured for the existing Supabase project:
- Project URL: `https://snfevmqxzwtfuqtayglq.supabase.co`
- Browser key: Supabase publishable key in `assets/js/supabase-config.js` (safe for browser use; database access still depends on RLS).

## What is included
- Member website: `/member/login.html` (register, login, member points and vouchers, password recovery)
- Manager website: `/manager/login.html` (username + password only; member directory, points, vouchers, redemption approvals and menu management)
- Public menu: `/menu/` (public, no login required)
- Netlify server functions: manager login and privileged manager operations
- Supabase SQL scripts: `supabase/`

## Publish it on Netlify

1. Extract this ZIP. The folder you deploy is **`membership-starter`**. Make sure `netlify.toml` is at the root of the folder you deploy.
2. Create a new site in Netlify by importing the extracted folder from a GitHub repository, or drag the `membership-starter` folder into Netlify Drop. For ongoing updates, GitHub deployment is recommended.
3. In Netlify, open **Site configuration → Environment variables** and add all five variables below. Do not put the service-role/secret key into any HTML or browser JavaScript.

   | Variable | Value |
   |---|---|
   | `SUPABASE_URL` | `https://snfevmqxzwtfuqtayglq.supabase.co` |
   | `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase **secret/service_role** key (server-side Netlify variable only) |
   | `MANAGER_USERNAME` | `manager` (or your preferred username) |
   | `MANAGER_PASSWORD` | Choose a new, strong manager password (do not use a sample password) |
   | `MANAGER_SESSION_SECRET` | A long random secret, at least 32 random bytes |

4. Trigger a new deploy after setting the variables. Netlify Functions read these variables on the server; they are not shipped to the browser.
5. Open your Netlify site URL and test the three portals:
   - `https://YOUR-SITE.netlify.app/member/login.html`
   - `https://YOUR-SITE.netlify.app/manager/login.html`
   - `https://YOUR-SITE.netlify.app/menu/`

## Supabase settings to check before public launch

1. In Supabase **Authentication → URL Configuration**, set **Site URL** to your exact Netlify HTTPS URL.
2. Add `https://YOUR-SITE.netlify.app/member/forgot-password.html` (and your custom-domain equivalent, if used) to the allowed Redirect URLs.
3. Confirm the SQL migrations already applied to this project match the scripts in `supabase/`. Do not blindly rerun scripts against production; inspect each script and the live schema first.
4. For the registration flow to sign in immediately, turn off email confirmation in Supabase Authentication's Email provider settings. If you keep confirmation enabled, members must confirm their email before signing in.
5. Confirm the `menu-images` bucket is public-read for product photos, while uploads/changes remain manager-only through the Netlify function.
6. Keep RLS enabled on exposed tables. The browser uses only the publishable key. Never expose the service-role/secret key.

## Local testing

Install Node.js LTS, open a terminal in this folder, then run:

```bash
npm install
npx netlify dev
```

Use the local URL printed by Netlify CLI. Plain Live Server is not enough for manager login because it does not run the Netlify Functions.

## Important notes

- The online website is hosted by Netlify and shares its database with the existing Supabase project. Publishing this folder does not automatically configure your Netlify account or Supabase dashboard; complete the steps above.
- Do not use `manager` with a weak/default password on a public website.
- Password recovery sends an email recovery link; the member must open that link to verify account ownership before the new password can be saved.
- Test registration, sign-in, password recovery, voucher redemption approval, points adjustment, and menu photo upload on the deployed URL before inviting customers.
