<<<<<<< HEAD
=======
<<<<<<< HEAD
# membership-system
testing
=======
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
# MemberHub Membership Website

This project contains a member portal and a separate manager portal.

## Manager login

The manager portal uses a separate username/password login. It does **not** use Supabase email authentication or the `manager_roles` table.

- Username: `manager`
- Password: `admin123`

The login is checked by the Netlify Function `netlify/functions/manager-login.js`. The credentials are stored in Netlify environment variables, not in the browser JavaScript. The manager dashboard uses a separate Netlify Function to read and update the Supabase membership database.

## Netlify environment variables

In Netlify, open **Site configuration → Environment variables** and add:

- `MANAGER_USERNAME` = `manager`
- `MANAGER_PASSWORD` = `admin123` (change this before making the site public)
- `MANAGER_SESSION_SECRET` = a long random secret string
- `SUPABASE_URL` = your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` = your Supabase service-role key

Keep `SUPABASE_SERVICE_ROLE_KEY` private. Do not put it in any browser-side JavaScript or commit it to GitHub.

After adding or changing environment variables, redeploy the Netlify site.

## Deploy

1. Upload/push the contents of this `membership-starter` folder to your GitHub repository.
2. Connect the repository to Netlify.
3. Set the Netlify publish directory to `.` and the Functions directory to `netlify/functions` (the included `netlify.toml` already sets these when this folder is the deploy root).
4. Add the environment variables above.
5. Deploy the site.

For local testing with Netlify Functions installed, run `netlify dev` from this folder. Opening the HTML files directly with `file://` will not run the server-side login functions.

## Supabase

Run the SQL migration files in `supabase/` in numerical order in the Supabase SQL Editor. The member portal uses Supabase Auth; the manager portal does not use Supabase Auth.
<<<<<<< HEAD


## Public menu and manager menu tools

- Public menu: `/menu/` (no login required).
- Manager menu tools: open the manager dashboard and choose **Menu management**.
- Menu items are stored in the Supabase `public.menu_items` table. Public visitors can read available items only; writes are performed by the authenticated Netlify manager API.
- Product photos are stored in the public Supabase Storage bucket `menu-images`. The manager API uploads them with the server-side `SUPABASE_SERVICE_ROLE_KEY`; never put that key in browser files.
- The public menu subscribes to Supabase Realtime and reloads when menu rows change.
=======
>>>>>>> 7251fae (1)
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
