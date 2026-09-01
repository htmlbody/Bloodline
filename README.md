<div align="center">

<p align="center">
  <img src="assets/banner.svg" alt="BloodLine — Every Drop Saves Lives" width="100%"/>
</p>

[![Live Demo](https://img.shields.io/badge/Live_Demo-bloodline--web.vercel.app-e63946?style=for-the-badge&logo=vercel&logoColor=white)](https://bloodline-web.vercel.app)
[![JavaScript](https://img.shields.io/badge/Vanilla_JS-ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#-tech-stack)
[![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](#-tech-stack)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://bloodline-web.vercel.app)
[![License](https://img.shields.io/badge/License-MIT-e63946?style=for-the-badge)](#-license)

<br>

**BloodLine** is a real-time blood donation campaign platform built for India —
create campaigns, enroll donors, verify organizers, and watch every drop of impact
flow through a live analytics dashboard.

[Live Demo](https://bloodline-web.vercel.app) · [Report a Bug](https://github.com/http-localhost3000/Bloodline/issues) · [Request a Feature](https://github.com/http-localhost3000/Bloodline/issues)

</div>

---

<p align="center">
  <img src="assets/divider.svg" alt="" width="60%"/>
</p>

## ✨ What is BloodLine?

Every two seconds, someone in India needs blood — yet finding a live donation drive
near you is still a maze of phone calls and notice boards. **BloodLine** turns that
maze into a dashboard: organizers launch campaigns in seconds, donors discover and
join them with one tap, and everything — enrollments, state-wise reach, blood-group
distribution, lives saved — updates in real time.

No frameworks. No build step. No bloat. Just pure, hand-crafted JavaScript speaking
directly to Supabase, wrapped in a cinematic dark-crimson interface.

| | |
|:---:|:---:|
| 🩸 **Zero Frameworks** — hand-crafted vanilla JS, zero build step | ⚡ **Offline-First** — localStorage fallback keeps it alive anywhere |
| 🇮🇳 **Pan-India Ready** — every state & city baked into the filters | 🛡 **Three Roles** — Donor · Organizer · Super Admin, fully guarded |
| 📊 **Live Analytics** — custom Canvas chart engine, no libraries | 🤖 **Smart Assistant** — quizzes, eligibility checks & voice replies |

<p align="center">
  <img src="assets/divider.svg" alt="" width="60%"/>
</p>

## 📸 Inside the App

### 🏠 Home — *Every Drop Saves Lives*

The landing hero greets you with drifting blood drops, live campaign tracking and
real-time counters for campaigns, donors enrolled and lives saved.

<p align="center">
  <img src="assets/screenshots/home.png" alt="BloodLine home page with live stats" width="100%"/>
  <br>
  <sub><b>— Live hero · animated drop rain · real-time impact counters —</b></sub>
</p>

### 🔎 Campaigns — *Find a Drive Near You*

A pan-India campaign browser with cascading **State → City → Status** filters and
visual **Campaign Strength** meters that show each drive's progress against its goal.

<p align="center">
  <img src="assets/screenshots/campaigns.png" alt="Campaign browser with filters and strength meter" width="100%"/>
  <br>
  <sub><b>— State / city / status filters · strength meters · one-tap enrollment —</b></sub>
</p>

### 📊 Analytics — *Impact, Quantified*

A full analytics command deck: KPI cards with trend deltas, monthly campaign and
enrollment charts, blood-group distribution, state-wise reach and a global
leaderboard of top campaigns — all rendered by a custom Canvas 2D engine.

<p align="center">
  <img src="assets/screenshots/analytics-overview.png" alt="Analytics KPIs and charts" width="100%"/>
  <br>
  <sub><b>— KPI trends · monthly campaigns · blood-group distribution donut —</b></sub>
</p>

<p align="center">
  <img src="assets/screenshots/analytics-impact.png" alt="Analytics state-wise distribution and leaderboard" width="100%"/>
  <br>
  <sub><b>— State-wise reach · global top campaigns · monthly donor enrollments —</b></sub>
</p>

<p align="center">
  <img src="assets/divider.svg" alt="" width="60%"/>
</p>

## 🤖 BloodLine Assistant

A built-in companion that turns a donation website into a conversation. It answers
with intent detection — no LLM keys required — and can even talk out loud.

- 🧠 **Eligibility quiz** — "Am I eligible?" walks donors through India's criteria
- 🎯 **Trivia mode** — gamified blood-facts quiz with scoring
- 🔊 **Voice replies** — optional text-to-speech via the Web Speech API
- ⚡ **Quick actions** — stock levels, campaign finder, prep tips, system stats

<p align="center">
  <img src="assets/screenshots/assistant.png" alt="BloodLine Assistant chatbot" width="100%"/>
  <br>
  <sub><b>— Intent-based chat · trivia & eligibility quizzes · voice output —</b></sub>
</p>

## 🛡 Command Center — *Admin HQ*

Behind `/admin` sits a super-admin console for the people holding the system
together: organizer verification, donor monitoring and full campaign control.

- ✅ **Approve or reject** organizer requests with one click
- 🎖 **Verified organizers** — grant or revoke access anytime
- 👥 **Donor activity** — last-seen tracking with live presence dots
- 🗂 **Central Command** — edit/delete campaigns, inspect donors, live sync status
- 📤 **Excel export** — one-click `.xlsx` donor reports via ExcelJS

<p align="center">
  <img src="assets/screenshots/admin-hq.png" alt="Admin HQ organizer approvals and donor activity" width="100%"/>
  <br>
  <sub><b>— Organizer approval queue · verified organizers · donor activity monitor —</b></sub>
</p>

<p align="center">
  <img src="assets/screenshots/admin-command.png" alt="Super admin central command" width="100%"/>
  <br>
  <sub><b>— Central Command · campaign & donor management · live sync indicator —</b></sub>
</p>

<p align="center">
  <img src="assets/divider.svg" alt="" width="60%"/>
</p>

## ➕ More Screenshots — *paste slots (for me to fill)*

> **📌 HOW TO USE THIS SECTION — read me!**
> Each row below is an **empty image slot**. Capture the screen described, save it
> with the **exact filename** shown, drop it into `assets/screenshots/`, then
> uncomment the matching `<img>` block underneath the table. Done — the README
> renders it automatically.

| # | What to capture | Where in the app | Save as |
|:---:|---|---|---|
| 1️⃣ | **Create Campaign** form (organizer view, state/city dropdowns) | Navbar → *Create Campaign* | `assets/screenshots/create-campaign.png` |
| 2️⃣ | **Campaign Details** page (strength meter + donor list + enroll flow) | Campaigns → *View Details →* | `assets/screenshots/campaign-details.png` |
| 3️⃣ | **Auth portal** (role cards: Donor / Organizer, login + signup) | Logout → `#/auth` | `assets/screenshots/auth-portal.png` |
| 4️⃣ | **Mobile / responsive view** (browser ≤ 480px wide) | Any page, narrow window | `assets/screenshots/mobile.png` |

<!-- ══════ SLOT 1 · CREATE CAMPAIGN ══════
     📸 Capture the "Create Campaign" form page ·
     💾 Save as assets/screenshots/create-campaign.png ·
     ▶️ Then remove the comment markers around the img tag below

<p align="center">
  <img src="assets/screenshots/create-campaign.png" alt="Create Campaign form" width="100%"/>
  <br>
  <sub><b>— Create Campaign · pan-India location picker · goal setting —</b></sub>
</p>
-->

<!-- ══════ SLOT 2 · CAMPAIGN DETAILS ══════
     📸 Capture a campaign's detail page with donor list ·
     💾 Save as assets/screenshots/campaign-details.png ·
     ▶️ Then remove the comment markers around the img tag below

<p align="center">
  <img src="assets/screenshots/campaign-details.png" alt="Campaign details page" width="100%"/>
  <br>
  <sub><b>— Campaign details · strength meter · donor enrollment —</b></sub>
</p>
-->

<!-- ══════ SLOT 3 · AUTH PORTAL ══════
     📸 Capture the login/signup portal with role cards ·
     💾 Save as assets/screenshots/auth-portal.png ·
     ▶️ Then remove the comment markers around the img tag below

<p align="center">
  <img src="assets/screenshots/auth-portal.png" alt="Authentication portal" width="100%"/>
  <br>
  <sub><b>— Role-based portal · Donor / Organizer · secure Supabase auth —</b></sub>
</p>
-->

<!-- ══════ SLOT 4 · MOBILE VIEW ══════
     📸 Capture a narrow-window (mobile) view of any page ·
     💾 Save as assets/screenshots/mobile.png ·
     ▶️ Then remove the comment markers around the img tag below

<p align="center">
  <img src="assets/screenshots/mobile.png" alt="BloodLine on mobile" width="45%"/>
  <br>
  <sub><b>— Fully responsive · dark crimson theme on every screen —</b></sub>
</p>
-->

<p align="center">
  <img src="assets/divider.svg" alt="" width="60%"/>
</p>

## 🧭 Feature Highlights

| | |
|:---|:---|
| 🩸 **Live Campaign Tracking** | Animated hero with drifting drops and counters that tick in real time |
| 🗺 **Pan-India Campaign Browser** | Cascading state → city → status filters powered by a full India dataset |
| 💪 **Campaign Strength Meters** | Every drive shows enrollment progress against its goal at a glance |
| 📊 **Real-time Analytics Deck** | KPI deltas, monthly charts, blood-group donut, leaderboards — Canvas 2D, zero chart libraries |
| 🤖 **BloodLine Assistant** | Intent chatbot with eligibility & trivia quizzes, quick actions and voice replies |
| 🛡 **Admin HQ** | Organizer approvals, access revocation, donor monitoring, Excel export |
| 🔐 **Role-Based Auth** | Supabase authentication with Donor / Organizer / Super Admin portals and password reset |
| ⚡ **Offline-First Core** | A localStorage fallback layer keeps every page working without a network |

## 🏗 Architecture

```text
┌───────────────────────────────── BROWSER ─────────────────────────────────┐
│                                                                           │
│   index.html (main app)                        admin.html  (/admin)       │
│   ┌───────────┐    ┌───────────────────┐    ┌───────────────────────┐    │
│   │  Router   │───▶│      Pages        │───▶│        Store          │    │
│   │ (#/ hash) │    │ home · campaigns  │    │ state · cache · sync  │    │
│   └───────────┘    │ analytics · auth  │    └──────────┬────────────┘    │
│                    │ admin · enroll …  │               │                 │
│                    └───────────────────┘               │                 │
│   ┌──────────────────────────┐   ┌─────────────────────┴───────────────┐ │
│   │ Charts · Canvas 2D       │   │ BloodLine Assistant · intents · TTS │ │
│   └──────────────────────────┘   └─────────────────────────────────────┘ │
└──────────────────────────────────────┬────────────────────────────────────┘
                                       │
                    ┌──────────────────┴──────────────────┐
                    ▼                                     ▼
         ┌─────────────────────┐              ┌─────────────────────┐
         │      SUPABASE       │◀───sync────▶ │    localStorage     │
         │  Postgres · Auth ·  │              │  offline fallback · │
         │  Realtime           │              │  instant first load │
         └─────────────────────┘              └─────────────────────┘
```

**The flow:** the hash router guards every route by session and role, pages render
from `Store` (a state layer that talks to Supabase), and if the network drops, the
same store silently swaps to a localStorage mirror — so donors never hit a dead end.

## ⚙️ Tech Stack

| Layer | Technology | Why it's here |
|---|---|---|
| **Frontend** | Vanilla JavaScript (ES6+) | Zero frameworks, zero build step, instant loads |
| **Routing** | Custom hash-based SPA router | Auth-guarded routes, portal layouts, modal cleanup |
| **Design** | Custom CSS design system (5,600+ lines) | Signature dark-crimson theme, Inter + Outfit typography |
| **Data & Auth** | Supabase (Postgres · Auth · Realtime) | Managed backend with live sync and role gates |
| **Charts** | Hand-rolled Canvas 2D engine | Bar, donut & trend charts with zero dependencies |
| **Assistant** | Intent engine + Web Speech API | Quizzes, quick actions and spoken replies — no API keys |
| **Export** | ExcelJS | One-click `.xlsx` donor reports from Admin HQ |
| **Identity** | India states & cities dataset | Every location filter works out of the box |
| **Hosting** | Vercel | SPA rewrites, preview deploys, global CDN |

## 🚀 Run It Locally

**Prerequisites** — a browser, any static file server, and a free
[Supabase](https://supabase.com) account.

```bash
# 1 · Clone
git clone https://github.com/http-localhost3000/Bloodline.git
cd Bloodline

# 2 · Serve (pick one)
npx serve .                 # Node
python -m http.server 5173  # Python
vercel dev                  # Vercel CLI

# 3 · Open
# http://localhost:3000  (or the port your server prints)
```

<details>
<summary><b>🔑 Connect your own Supabase backend (click to expand)</b></summary>

<br>

1. Create a project at [supabase.com](https://supabase.com) (free tier is enough).
2. In the SQL editor / table editor, create the four tables the app uses:
   `campaigns`, `donors`, `profiles`, `password_resets` — match the column names
   to the payloads in [`src/store.js`](src/store.js).
3. Enable **Email authentication** under *Authentication → Providers*.
4. Open `src/store.js` and point the constants at your project:

   ```js
   const SUPABASE_URL = 'https://<your-project>.supabase.co';
   const SUPABASE_ANON_KEY = '<your-anon-key>';
   ```

5. *(Optional)* Enable **Realtime** on `profiles` to get live presence in Admin HQ.

> No keys configured? The app still runs fully offline against localStorage —
> perfect for demos and UI work.

</details>

**Super Admin console:** navigate to **`/admin`** after serving.

## 🗂 Project Structure

```text
Bloodline/
├── index.html                  # Main app shell — SPA entry point
├── admin.html                  # Super-Admin console entry (/admin)
├── favicon.svg                 # Animated pulsing blood-drop favicon
├── vercel.json                 # SPA rewrites for Vercel
├── assets/                     # README media — banner, dividers, screenshots
└── src/
    ├── main.js                 # Bootstrap: navbar, chatbot, router, watchers
    ├── router.js               # Hash router + session/role guards
    ├── store.js                # State layer · Supabase client · offline mirror
    ├── style.css               # Core design system (dark + crimson)
    ├── custom-styles.css       # Page-level styling extensions
    ├── animatedFavicon.js      # Pulsing favicon animation loop
    ├── data/
    │   └── india.js            # States & cities dataset for all location filters
    ├── components/
    │   ├── navbar.js           # Session-aware navigation
    │   ├── chatbot.js          # BloodLine Assistant — intents, quizzes, voice
    │   ├── charts.js           # Custom Canvas 2D chart engine
    │   └── animations.js       # Drifting drops, count-up effects
    └── pages/
        ├── home.js             # Hero + live counters
        ├── campaigns.js        # Filterable campaign browser
        ├── campaignDetail.js   # Detail view · strength meter · enrollment
        ├── enroll.js           # Donor enrollment flow
        ├── createCampaign.js   # Organizer campaign builder
        ├── analytics.js        # Full analytics dashboard
        ├── auth-v2.js          # Role-based login / signup portal
        ├── requestOrganizer.js # Organizer verification request
        ├── requestReset.js     # Password reset flow
        ├── admin.js            # Admin HQ + Central Command
        └── inventory.js        # Legacy module (no longer linked in navigation)
```

## 🗺 Roadmap

- [x] Real-time analytics deck with a custom Canvas chart engine
- [x] Role-based access — Donor · Organizer · Super Admin
- [x] Organizer verification workflow with admin approvals
- [x] BloodLine Assistant — quizzes, quick actions, voice replies
- [x] One-click Excel export of donor data
- [ ] Email / SMS reminders for eligible donors near a campaign
- [ ] "Campaigns near me" with geolocation
- [ ] PWA support — installable, works fully offline
- [ ] Multilingual UI (Hindi + regional languages)
- [ ] Blood-bank inventory heatmaps per city

## 🤝 Contributing

Contributions keep the blood flowing.

1. **Fork** the repository
2. Create your branch — `git checkout -b feature/AmazingFeature`
3. Commit — `git commit -m "Add some AmazingFeature"`
4. Push — `git push origin feature/AmazingFeature`
5. Open a **Pull Request**

Smaller ideas are welcome too — pick anything unchecked from the
[roadmap](#-roadmap) or [open an issue](https://github.com/http-localhost3000/Bloodline/issues).

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for details — every drop of
this code is free to use, remix and build upon.

---

<div align="center">

<p align="center">
  <img src="assets/divider.svg" alt="" width="45%"/>
</p>

<p align="center">
  <img src="favicon.svg" alt="BloodLine" width="56"/>
</p>

### 🩸 **BloodLine** — *Every Drop Saves Lives*

Made with 🩸 &nbsp;and&nbsp; ❤️ &nbsp;in India

**Crafted by [Nitin](https://github.com/http-localhost3000)**

[Live Demo](https://bloodline-web.vercel.app) · [Issues](https://github.com/http-localhost3000/Bloodline/issues) · [Pull Requests](https://github.com/http-localhost3000/Bloodline/pulls) · [⬆ Back to Top](#-what-is-bloodline)

</div>
