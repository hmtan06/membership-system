
Store manager:
  Username: manager
  Password: admin123

WHAT IS INCLUDED
----------------
MEMBER PORTAL
- New members can register an account.
- Registration asks for name, email, phone, age and password.
- Registration requires age 18 or above and a unique email address.
- Existing members can log in only with an account in the member database.
- Member login.
- Forgot password: verify registered email, phone number and age, then set a new password (demo-only local recovery).
- Shows only the logged-in member's own details.
- Shows their points and membership tier.
- Shows active vouchers created by the manager.
- Member can use a voucher if they have enough points.
- Points are deducted when a voucher is used.
- A member cannot use the same voucher twice in this demo.

STORE MANAGER PORTAL
- Manager login.
- Dashboard statistics.
- Create vouchers with title, description, points cost, quantity and expiry.
- Activate or deactivate vouchers.
- View and search all member information.
- Add or deduct member points.

PROJECT FILES
-------------
index.html                 Portal selection page
member/login.html          Member login
member/register.html       New member registration
member/forgot-password.html Member password recovery
member/index.html          Member dashboard
manager/login.html         Manager login
manager/index.html         Manager dashboard
assets/css/style.css       Website styling
assets/js/database.js      Demo data storage
assets/js/auth.js          Login and role checks
assets/js/member.js        Member page functions
assets/js/manager.js       Manager page functions

IMPORTANT LIMITATIONS
---------------------
This is a front-end prototype using browser localStorage.
Data is shared between the two portals only when opened in the same
browser on the same computer. It does not sync between devices.

The demo passwords are stored in browser data. Password recovery checks the
registered email, phone number and age in browser data; it does not send an
email or SMS verification code. The login checks, recovery flow and role
checks are NOT secure production authentication. A technically
skilled user can inspect or change local browser data.

Before using real customer information, connect a backend such as
Supabase or Firebase, implement secure authentication and role-based
permissions, and validate voucher use on the server. The cashier should
also have a way to verify a voucher redemption.

This prototype does not include online hosting, payment/POS integration,
or QR code scanning.
