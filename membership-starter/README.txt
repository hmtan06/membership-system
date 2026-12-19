MEMBERHUB - TWO-PORTAL MEMBERSHIP WEBSITE
==========================================

HOW TO RUN
----------
1. Extract member-manager-portal.zip.
2. Open the extracted folder.
3. Double-click index.html.
4. Choose Member Portal or Store Manager Portal.
5. Sign in using the demo accounts below.

DEMO ACCOUNTS
-------------
Member:
  Email: jamie@example.com
  Password: member123

Other sample members:
  daniel@example.com / member123
  sarah@example.com / member123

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


VOUCHER MANAGER APPROVAL
------------------------
Members do not redeem vouchers immediately. They submit a request from the member page.
The manager can review pending requests in the "Redemption requests" section.
Approving a request deducts the member's points, reduces voucher quantity, and marks
the voucher as used. Rejecting a request does not deduct points or reduce quantity.
A member cannot submit another request for the same voucher while one is pending.

This remains a browser localStorage demo. Member and manager pages must use the same
browser storage to see the same requests. It is not secure enough for real-world use.


LATEST UPDATES
- Forgot password now asks only for the registered email and a new password.
- Member registration collects date of birth. Age is calculated from the date of birth and updates automatically on each birthday in both the manager member list and member profile.
- Existing older demo records without a date of birth receive an approximate birth date based on their saved age the first time they are loaded. Please verify these dates before using real member data.
- This is still a localStorage demo: password reset checks only that the email exists and does not send an email verification code. Do not use this recovery method for a public production website.

Recent updates:
- Forgot Password asks only for the registered email address and a new password.
- Member age is recalculated from the saved date of birth whenever member records are loaded, so the manager list stays current.
- New vouchers require an expiry date of tomorrow or later. The date picker blocks earlier dates and the form validates the date before saving.

Reminder: this is a localStorage demonstration. Forgot Password does not send an email verification code; production use requires secure server-side identity verification and authentication.
