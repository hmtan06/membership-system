MEMBERHUB WEBSITE — START HERE

For online hosting, follow ONLINE-DEPLOYMENT.md.
Deploy the membership-starter folder to Netlify with netlify.toml at its root.
Configure all five server environment variables listed in that guide.
Never place SUPABASE_SERVICE_ROLE_KEY in browser code.

Pages:
- Member: /member/login.html
- Manager: /manager/login.html
- Public menu: /menu/

The manager login is username + password only. Netlify Functions validate it
server-side and perform privileged manager operations. The public browser uses
the Supabase publishable key and relies on database Row Level Security.

For the Windows desktop manager app and its build instructions, see README.md.
