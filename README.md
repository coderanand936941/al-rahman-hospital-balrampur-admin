# Al-Rahman Hospital, Balrampur (UP) — Admin Live Chat & Emergency Command Center

Dedicated separate **Admin Website** connected to **Firebase (`spsir-6f634`)** for real-time cross-device patient live chat, emergency ambulance alerts, and live hospital settings.

## Live Links
- **Admin Portal Website:** https://coderanand936941.github.io/al-rahman-hospital-balrampur-admin/
- **Main Hospital Website:** https://coderanand936941.github.io/al-rahman-hospital-balrampur/
- **Emergency & Ambulance Page:** https://coderanand936941.github.io/al-rahman-hospital-balrampur/emergency.html

## First-Time Admin Access
1. Enable **Email/Password**, **Google**, and **Anonymous** in **Firebase Console (`spsir-6f634`) → Authentication → Sign-in method**.
2. Add `coderanand936941.github.io` in **Authentication → Settings → Authorized domains**.
3. Publish `firestore.rules` in **Firestore Database → Rules**.
4. Sign in on this Admin Portal, click **Copy My UID**, and create `admins/{YOUR_UID}` with field `role: "admin"` in Firestore.
5. Click **Re-check Admin Access** → **Verified Admin Live Sync** activates!
6. Inside **Settings & Firebase**, click **Seed Sample Data to Firestore** to optionally load demo records.
