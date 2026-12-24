<<<<<<< HEAD
# MemberHub — Desktop + Online System
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
# membership-system
testing
=======
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
# MemberHub Membership Website
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e

MemberHub contains three browser portals (member, manager, public menu) plus a Windows desktop manager application. The online portals use Supabase and Netlify Functions. The desktop app runs a private local Express service that adapts the same manager Netlify Functions, so manager credentials and the Supabase service-role key remain server-side.

## Windows desktop app

### Build a Windows installer

A Windows `.exe` installer must be built on Windows. This repository includes `.github/workflows/build-windows.yml` to build it automatically with GitHub Actions:

1. Push this project to a GitHub repository.
2. Open **Actions → Build MemberHub for Windows → Run workflow**.
3. Download the `MemberHub-Windows-Installer` artifact from the completed run. It contains the setup installer and portable build.

To build locally on Windows:

```powershell
npm install
npm run check
npm run dist:win
```

The installer is written to `release/`.

### First launch

1. Install and open MemberHub.
2. The first-run setup screen asks for your existing Supabase project URL and service-role/secret key, plus a manager username and password.
3. The key is saved in the current Windows user's application-data folder, outside the installed program directory. It is never put in frontend JavaScript or the installer.
4. After setup, sign in at the manager portal. The desktop app talks to the same Supabase database as the online member website.

The desktop app requires an internet connection to access Supabase. Do not share the Windows account or machine with untrusted users because the local manager app has privileged database access.

## Online member and public menu websites

The online portals remain hosted separately and are not served by the desktop app. Deploy this folder to Netlify with `netlify.toml` at the deploy root. Configure these Netlify environment variables:

- `MANAGER_USERNAME`
- `MANAGER_PASSWORD` (use a strong unique password)
- `MANAGER_SESSION_SECRET` (long random secret)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only)

Deploy the Netlify site after setting variables. Member pages use Supabase Auth; public menu is `/menu/`; manager website is `/manager/login.html`.

## Supabase

<<<<<<< HEAD
This project expects the existing MemberHub schema and manager RPCs from the SQL scripts in `supabase/`. Apply any not-yet-applied SQL files in numerical order using the Supabase SQL Editor. Do not rerun schema scripts blindly on a production database. The public browser uses only the Supabase publishable key in `assets/js/supabase-config.js`; never place the service-role key there.

## Local website development

For the website plus Netlify Functions, install dependencies and run:

```bash
npm install
npx netlify dev
```

Open the URL shown by Netlify CLI. The desktop app is launched with `npm start` after dependencies are installed.
=======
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
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
