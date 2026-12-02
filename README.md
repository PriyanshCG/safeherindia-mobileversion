<div align="center">

<img src="./mobile/assets/splash-icon.png" alt="SafeHer India Logo" width="110" />

# SafeHer India

**Empowering Every Journey Across India — Personal Safety & Emergency Companion**

A full-stack React Native (Android) women's safety application with one-tap SOS alerts, Guardian Network management, Safe Map with nearby hospitals and police stations within 5 km, Evidence Camera with multi-select gallery sharing, Fake Call, Wellness Hub, and live Current Affairs.

<p>
  <img src="https://img.shields.io/badge/React%20Native-0.88.1-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo-~58.1.0-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo" />
  <img src="https://img.shields.io/badge/Node.js-Express%205.3-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js Express" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas%20%2F%20Mongoose%209-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Auth-JWT%20%2B%20SecureStore-8B4668?style=for-the-badge" alt="JWT" />
  <img src="https://img.shields.io/badge/Platform-Android-3DDC84?style=for-the-badge&logo=android&logoColor=white" alt="Android" />
  <img src="https://img.shields.io/badge/License-MIT-C94A7D?style=for-the-badge" alt="License" />
</p>

<p>
  <a href="https://drive.google.com/file/d/1kEEALurRFwvmullYBHm8qRNeHJWeH-UQ/view?usp=sharing">Download APK (Google Drive)</a> •
  <a href="https://expo.dev/artifacts/eas/TA9wBD4tVwlDJZWb7lLxrWw14AvVDOY09I6R2OPr0Q4.apk">EAS APK Build</a> •
  <a href="https://safeherindia-mobileversion.onrender.com/">Live Backend API</a> •
  <a href="https://youtu.be/ei3hGYKMxFc">Demo Video (YouTube)</a> •
  <a href="https://lnkd.in/p/e767Td7F">LinkedIn Post</a> •
  <a href="https://github.com/PriyanshCG/safeherindia-mobileversion/issues">Report a Bug</a>
</p>

</div>

---

## 📑 Table of Contents

1. [About the Project](#-about-the-project)
2. [Features](#-features)
3. [Screenshots](#-screenshots)
4. [Tech Stack](#-tech-stack)
5. [System Architecture](#-system-architecture)
6. [Database Design](#-database-design)
7. [Folder Structure](#-folder-structure)
8. [API Documentation](#-api-documentation)
9. [Security](#-security)
10. [How the Safe Map & Crowd Label Work](#-how-the-safe-map--crowd-label-work)
11. [Getting Started](#-getting-started)
12. [Deployment](#-deployment)
13. [Usage Guide](#-usage-guide)
14. [Testing](#-testing)
15. [Troubleshooting](#-troubleshooting)
16. [FAQ](#-faq)
17. [Roadmap](#-roadmap)
18. [Known Limitations](#-known-limitations)
19. [Contributing, License & Acknowledgements](#-contributing-license--acknowledgements)
20. [Author](#-author)

---

## 🛡️ About the Project

**The Problem:** Women commuting alone—especially late at night or in unfamiliar areas—often face delays in reaching trusted contacts, finding the nearest police station or hospital, or discreetly exiting uncomfortable situations.

**The Solution:** **SafeHer India** brings emergency SOS alerts, a trusted Guardian Network, 5 km nearby safety-place discovery, evidence capture with multi-item sharing, a realistic fake call, helplines, safety guides, and live women's safety news into one mobile app.

**Target Users:** Women commuters, college students, solo travelers, and working professionals across India.

**Why this project?** Built as a complete college-level React Native + Node.js/MongoDB project to demonstrate how mobile sensors (GPS, Camera, Contacts, Vibration, Audio, SMS) and a secure REST API can work together in a practical personal-safety companion.

### Key Highlights
- 2-step onboarding with live password strength meter (Weak blocked; Medium/Good/Strong allowed) and duplicate-free Guardian setup.
- 5-second cancelable SOS countdown that logs GPS coordinates to MongoDB and opens the device SMS composer pre-filled with a Google Maps link.
- Zero-cost interactive Safe Map (OpenStreetMap + Leaflet in WebView) with nearby hospitals & police stations strictly within **5 km** (Photon + Nominatim) and free Google News RSS feed.
- Cloud-hosted Express API on Render and standalone Android `.apk` built with Expo EAS.

---

## ✨ Features

| Feature | Description | Tech Used |
|---|---|---|
| **Animated Splash & Portrait Login** | 2–3s animated Midnight Plum SVG logo splash screen, portrait backdrop with swipe-up login sheet, and red-highlighted validation errors | `react-native-svg`, `Animated`, `PanResponder`, `expo-linear-gradient` |
| **2-Step Registration** | Step 1: Name, email, `+91` phone, password strength bars (Red/Yellow/Light Green/Dark Green), confirm-password check, terms. Step 2: Add primary emergency contact with relationship pill chips (or skip), plus back-to-Step-1 navigation | `express-validator`, `bcryptjs` |
| **SOS Button & 5s Countdown** | Guards against 0-guardian state (prompts to add guardian or call 112); 5s cancelable countdown fetches GPS, saves alert to backend, and opens SMS with Google Maps link | `expo-location`, `expo-sms`, `POST /api/alerts` |
| **Guardian Network** | Add up to 5 emergency contacts with themed relationship pill chips (`Mother`, `Father`, etc.), primary contact toggle, phone contact picker, and duplicate phone prevention | `expo-contacts/legacy`, `Guardian` model, `/api/guardians` |
| **Safe Map (5 km Radius)** | Interactive OpenStreetMap/Leaflet map with your live location dot, Hospital & Police pins within 5 km, tap-list-to-zoom sync, approximate crowd badge (`Busy`/`Moderate`/`Quiet`), and Google Maps directions | `react-native-webview`, Leaflet.js, Photon + Nominatim, `GET /api/places/nearby` |
| **Fast Share Live Location** | Uses last-known GPS (or balanced GPS with 4.5s timeout) to quickly open SMS with a live Google Maps link | `expo-location`, `expo-sms` |
| **Evidence Camera & Gallery** | Photo/video capture with flash/torch toggle, `1.0x–4.0x` zoom controls, structured 2-column gallery (`All`/`Photos`/`Videos`), multi-select & **Share Selected (N)**, video playback, and SMS alert to selected guardians | `expo-camera`, `expo-video`, `expo-sharing`, `expo-sms`, `AsyncStorage` |
| **Fake Call** | Configurable caller name and timer (`Now`, `10s`, `30s`, `1 min`), looping ringtone + vibration, and active call screen with continuous `MM:SS` timer, mute/speaker toggles, and hang up | `expo-audio`, `expo-asset`, `Vibration` |
| **Emergency Helplines** | One-tap dialing for `112`, `1091`, `181`, and `100` | `Linking` (`tel:`) |
| **Wellness Hub** | 5 safety guide categories (`Self Defence`, `Travel Safety`, `Mental Health`, `Safety Tips`, `Purse Essentials`) with bookmarks and related YouTube video links | `expo-linking`, `WellnessHubScreen.jsx` |
| **Current Affairs** | Live Indian women's safety news from Google News RSS (15 latest items, 1-hour server cache, pull-to-refresh) | `axios`, `rss-parser`, `GET /api/news` |
| **Alert History** | Redesigned timeline with summary card, relative timestamps, formatted GPS coordinates, **Open in Google Maps**, and **Safe Map** links | `GET /api/alerts`, `expo-linking` |
| **Profile & Settings** | Editable profile photo (also shown in More Tools), editable birthday, dynamic `Member since` date, real guardian/alert counts, and logout | `expo-image-picker`, `PUT /api/auth/profile`, `expo-secure-store` |

---

## 📱 Screenshots

| Splash | Login (Backdrop & Sheet) | Register Step 1 | Register Step 2 |
| :---: | :---: | :---: | :---: |
| <!-- ADD SCREENSHOT HERE --> | <!-- ADD SCREENSHOT HERE --> | <!-- ADD SCREENSHOT HERE --> | <!-- ADD SCREENSHOT HERE --> |

| Home / SOS | Safe Map | Guardians | More Tools |
| :---: | :---: | :---: | :---: |
| <!-- ADD SCREENSHOT HERE --> | <!-- ADD SCREENSHOT HERE --> | <!-- ADD SCREENSHOT HERE --> | <!-- ADD SCREENSHOT HERE --> |

| Evidence Camera & Gallery | Fake Call | Wellness Hub | Current Affairs |
| :---: | :---: | :---: | :---: |
| <!-- ADD SCREENSHOT HERE --> | <!-- ADD SCREENSHOT HERE --> | <!-- ADD SCREENSHOT HERE --> | <!-- ADD SCREENSHOT HERE --> |

| Alert History | Profile |
| :---: | :---: |
| <!-- ADD SCREENSHOT HERE --> | <!-- ADD SCREENSHOT HERE --> |

---

## 🧰 Tech Stack

### Frontend (`mobile/package.json`)
| Package | Version | Purpose |
|---|---|---|
| `react` / `react-native` | `19.3.0` / `0.88.1` | Core mobile UI framework |
| `expo` | `~58.1.0` | Managed React Native runtime & build tooling |
| `@react-navigation/native`, `native-stack`, `bottom-tabs` | `^7.5.2`, `^7.21.1`, `^7.22.0` | Stack and bottom-tab navigation |
| `axios` | `^1.21.1` | HTTP client with JWT request interceptor |
| `expo-secure-store` | `~58.0.3` | Encrypted storage for JWT auth token |
| `@react-native-async-storage/async-storage` | `2.2.0` | Local storage for evidence gallery, profile photo URI, birthday |
| `expo-location` | `~58.0.23` | GPS coordinates for SOS, Safe Map, and Live Location |
| `expo-sms` | `~58.0.3` | Pre-filled emergency SMS composer |
| `expo-contacts` | `~58.0.11` | Reading phone contacts via `expo-contacts/legacy` |
| `expo-camera`, `expo-video`, `expo-audio`, `expo-asset`, `expo-image-picker`, `expo-sharing` | `~58.0.x` | Evidence capture, video playback, ringtone + assets, avatar picker, multi-file sharing |
| `react-native-webview` | `14.0.1` | Renders interactive Leaflet / OpenStreetMap map with zero API key |
| `expo-build-properties` | `~58.0.12` | Configures release APK build (`enableMinifyInReleaseBuilds: false` + ProGuard rules) |
| `react-native-svg`, `expo-linear-gradient`, `@expo/vector-icons`, `@expo-google-fonts/noto-serif` | `15.16.0`, `~58.0.4`, `^15.0.2`, `^0.4.2` | SVG logo, gradients, Ionicons, Noto Serif typography |

### Backend (`backend/package.json`)
| Package | Version | Purpose |
|---|---|---|
| `express` | `^5.3.0` | REST API server |
| `mongoose` | `^9.13.1` | MongoDB ODM and schemas |
| `bcryptjs` | `^3.0.3` | Password hashing (10 salt rounds) |
| `jsonwebtoken` | `^9.0.3` | Stateless JWT authentication (7-day expiry) |
| `express-validator` | `^7.3.2` | Request body and query parameter validation |
| `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize` | `^8.3.0`, `^2.8.6`, `^8.7.5`, `^2.2.0` | Security headers, CORS, rate limiting, NoSQL injection protection |
| `axios`, `rss-parser`, `dotenv` | `^1.21.1`, `^3.13.0`, `^18.0.10` | Photon/Nominatim HTTP calls, Google News RSS XML parsing, env config |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    A["Mobile App (React Native / Expo)"] -->|HTTPS + JWT| B["REST API (Express on Render)"]
    B -->|Mongoose| C[("MongoDB Atlas")]
    B -->|Bounded 5 km Search| D["Photon + Nominatim (OSM)"]
    B -->|RSS XML Feed| E["Google News RSS"]
    A -->|Leaflet Tiles| F["OpenStreetMap"]
```

### SOS Flow Sequence

```mermaid
sequenceDiagram
    actor User
    participant App as Mobile App
    participant GPS as Device GPS
    participant API as Express API
    participant DB as MongoDB Atlas
    participant SMS as Device SMS App

    User->>App: Tap SOS button
    App->>App: Check guardians.length > 0
    App->>User: Start 5s cancelable countdown
    User-->>App: Does not cancel
    App->>GPS: Request high-accuracy coordinates
    GPS-->>App: Return lat, lng
    App->>API: POST /api/alerts (lat, lng + JWT)
    API->>DB: Save Alert document
    DB-->>API: Saved alert
    API-->>App: 201 Created
    App->>API: GET /api/guardians
    API-->>App: Guardian phone numbers
    App->>SMS: Open SMS composer with Google Maps link
```

---

## 🗄️ Database Design

```mermaid
erDiagram
    USER ||--o{ GUARDIAN : has
    USER ||--o{ ALERT : triggers

    USER {
        ObjectId _id
        string name
        string email
        string phone
        string passwordHash
        boolean onboardingDone
        string birthday
        string profilePic
        number failedLoginAttempts
        date lockUntil
        date createdAt
    }
    GUARDIAN {
        ObjectId _id
        ObjectId user
        string name
        string phone
        string relationship
        boolean isPrimary
        date createdAt
    }
    ALERT {
        ObjectId _id
        ObjectId user
        number lat
        number lng
        date createdAt
    }
```

| Collection | Key Fields & Constraints |
|---|---|
| **User** (`backend/src/models/User.js`) | `name` (required), `email` (required, unique, lowercase), `phone` (required), `passwordHash` (required), `onboardingDone` (default `false`), `birthday`, `profilePic`, `failedLoginAttempts` (default `0`), `lockUntil` (default `null`), `createdAt` |
| **Guardian** (`backend/src/models/Guardian.js`) | `user` (ObjectId ref `User`, required), `name`, `phone`, `relationship` (enum: `Mother`, `Father`, `Sister`, `Brother`, `Spouse`, `Friend`, `Relative`, `Other`), `isPrimary` (default `false`), `createdAt` |
| **Alert** (`backend/src/models/Alert.js`) | `user` (ObjectId ref `User`, required), `lat` (Number, required), `lng` (Number, required), `createdAt` |

---

## 📁 Folder Structure

```text
reactnative-safeherindia/
├── .gitignore                             # Ignores .env, node_modules, .expo, and local tool configs
├── safeher_india_app_logo.svg             # Primary SafeHer India SVG logo
├── safeher_india_apk_icon_midnight_plum.svg # Midnight Plum APK launcher icon SVG
├── backend/
│   ├── .env.example                       # Environment variable template (no real secrets)
│   ├── package.json                       # Backend dependencies and scripts
│   ├── server.js                          # Express entry point, middleware, routes, startup checks
│   └── src/
│       ├── config/db.js                   # MongoDB Atlas connection setup
│       ├── controllers/
│       │   ├── alertController.js         # Create SOS alert & fetch 50 most recent alerts
│       │   ├── authController.js          # Register, login (with lockout), getMe, updateProfile, onboarding
│       │   ├── guardianController.js      # List, add (max 5, no duplicates), and delete guardians
│       │   ├── newsController.js          # Returns cached Google News RSS items
│       │   └── placesController.js        # Returns nearby hospitals & police stations
│       ├── middleware/
│       │   ├── auth.js                    # JWT Bearer verification (`protect`)
│       │   └── errorHandler.js            # Global error handler (no stack trace leaks)
│       ├── models/                        # Mongoose schemas: User.js, Guardian.js, Alert.js
│       ├── routes/                        # Express routes: auth, guardians, alerts, places, news
│       └── services/
│           ├── newsService.js             # Fetches & caches Google News RSS for 1 hour (8s timeout)
│           └── placesService.js           # Queries Photon + Nominatim within 5 km & estimates crowd level
└── mobile/
    ├── App.jsx                            # Root navigation (Auth stack, Onboarding, MainTabs, Screens)
    ├── app.json                           # Expo config, Android permissions, Midnight Plum icons, EAS projectId
    ├── eas.json                           # EAS Build config (`preview` builds `.apk`)
    ├── index.js                           # Expo root registration
    ├── package.json                       # Mobile dependencies
    ├── assets/                            # Midnight Plum icons, splash, login portrait backdrop, ringtone.wav
    └── src/
        ├── api/
        │   ├── client.js                  # Axios instance with SecureStore JWT interceptor
        │   └── config.js                  # Backend API_BASE_URL
        ├── components/
        │   ├── ContactPickerModal.jsx     # Searchable phone contact picker (`expo-contacts/legacy`)
        │   └── SafeHerLogo.jsx            # Reusable Midnight Plum SVG logo component
        ├── context/AuthContext.jsx        # Global auth state, login, register, profile update, logout
        ├── screens/                       # 19 screens (Splash, Login, Register 1&2, Home, Map, Guardians, More, Profile, EvidenceCamera, FakeCall, Helplines, WellnessHub, ArticleDetail, CurrentAffairs, AlertHistory, SOSCountdown, SOSSent, Legal)
        └── utils/theme.js                 # Shared colors, fonts, spacing, and shadows
```

---

## 📡 API Documentation

Base URL: `https://safeherindia-mobileversion.onrender.com/api` (local: `http://localhost:5000/api`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/` | No | Health check (`SafeHer India API is running`) |
| `POST` | `/api/auth/register` | No | Register a new user (rate-limited: 10 req / 15 min) |
| `POST` | `/api/auth/login` | No | Login and receive 7-day JWT (rate-limited + 5-fail lockout) |
| `GET` | `/api/auth/me` | Yes | Get logged-in user profile, `createdAt`, and guardian/alert counts |
| `PUT` | `/api/auth/profile` | Yes | Update optional `birthday` and `profilePic` URI |
| `PUT` | `/api/auth/onboarding-complete` | Yes | Mark Step 2 onboarding as finished |
| `GET` | `/api/guardians` | Yes | List user's guardians (primary first) |
| `POST` | `/api/guardians` | Yes | Add a guardian (max 5, duplicate phone blocked) |
| `DELETE` | `/api/guardians/:id` | Yes | Remove a guardian owned by the user |
| `POST` | `/api/alerts` | Yes | Log an SOS alert with `lat` and `lng` |
| `GET` | `/api/alerts` | Yes | Get up to 50 most recent SOS alerts |
| `GET` | `/api/places/nearby` | Yes | Get nearby hospitals & police stations within 5 km (`?lat=&lng=`) |
| `GET` | `/api/news` | Yes | Get 15 latest India women's safety news items (1h cache) |

<details>
<summary><strong>POST /api/auth/register — Sample Request & Responses</strong></summary>

```json
// Request
{
  "name": "Priya Sharma",
  "email": "priya@example.com",
  "phone": "9876543210",
  "password": "MyPassword1"
}
```
```json
// 201 Created
{
  "token": "<jwt_token>",
  "user": {
    "id": "665f...",
    "name": "Priya Sharma",
    "email": "priya@example.com",
    "phone": "9876543210",
    "onboardingDone": false,
    "birthday": "",
    "profilePic": "",
    "createdAt": "2026-11-29T18:00:00.000Z"
  }
}
```
**Errors:** `400` `"Full name is required"`, `"Please enter a valid email"`, `"Phone must be a valid 10-digit Indian mobile number"`, `"Password is too weak. Please choose a medium, good, or strong password."`, `"An account with this email already exists"`.
</details>

<details>
<summary><strong>POST /api/auth/login — Sample Request & Responses</strong></summary>

```json
// Request
{ "email": "priya@example.com", "password": "MyPassword1" }
```
```json
// 200 OK
{ "token": "<jwt_token>", "user": { "id": "...", "name": "Priya Sharma", "onboardingDone": true } }
```
**Errors:** `401` `"Invalid email or password"`, `423` `"Account temporarily locked after 5 failed attempts. Please try again in 15 minutes."`.
</details>

<details>
<summary><strong>GET /api/auth/me & PUT /api/auth/profile — Sample Request & Responses</strong></summary>

```json
// PUT /api/auth/profile Request
{ "birthday": "15/08/2003", "profilePic": "file:///data/user/0/.../photo.jpg" }
```
**Errors:** `401` `"Not authorized, token missing"`, `400` `"Birthday must be 30 characters or fewer"`, `"Invalid profile picture URI"`.
</details>

<details>
<summary><strong>GET / POST / DELETE /api/guardians — Sample Request & Responses</strong></summary>

```json
// POST /api/guardians Request
{ "name": "Mom", "phone": "9876543210", "relationship": "Mother", "isPrimary": true }
```
```json
// 201 Created
{ "guardian": { "_id": "...", "name": "Mom", "phone": "9876543210", "relationship": "Mother", "isPrimary": true } }
```
**Errors:** `400` `"Maximum 5 guardians allowed"`, `"This contact is already added to your network"`, `"Please select a valid relationship"`, `404` `"Guardian not found"`.
</details>

<details>
<summary><strong>POST / GET /api/alerts — Sample Request & Responses</strong></summary>

```json
// POST /api/alerts Request
{ "lat": 23.0987, "lng": 72.5440 }
```
```json
// 201 Created
{ "alert": { "_id": "...", "lat": 23.0987, "lng": 72.544, "createdAt": "2026-11-30T08:34:00.000Z" } }
```
**Errors:** `400` `"Valid latitude is required"`, `"Valid longitude is required"`.
</details>

<details>
<summary><strong>GET /api/places/nearby & GET /api/news — Sample Responses</strong></summary>

```json
// GET /api/places/nearby?lat=23.0987&lng=72.5440
{
  "places": [
    {
      "id": "hospital-12345",
      "name": "City Hospital",
      "address": "Nearby area",
      "lat": 23.101,
      "lng": 72.546,
      "type": "hospital",
      "distanceMeters": 568,
      "crowdLevel": "Moderate"
    }
  ]
}
```
```json
// GET /api/news
{
  "news": [
    {
      "title": "Headline here",
      "source": "The Indian Express",
      "link": "https://news.google.com/rss/articles/...",
      "pubDate": "Mon, 28 Sep 2026 07:00:00 GMT"
    }
  ]
}
```
**Errors:** `502` `"Unable to fetch nearby safety places right now. Please try again."`, `503` `"Unable to fetch safety news at the moment. Please try again later."`.
</details>

---

## 🔒 Security

| Control | Implementation in Code |
|---|---|
| **Password Hashing** | `bcryptjs` with 10 salt rounds (`authController.js`) |
| **JWT & Encrypted Storage** | 7-day signed JWT verified by `protect` middleware; stored in `expo-secure-store` on device |
| **Startup Secret Check** | `server.js` refuses to start if `JWT_SECRET` is missing or `< 32` chars |
| **Brute-Force & Rate Limiting** | 5 wrong passwords lock account for 15 minutes (`423`); `authLimiter` (10 req/15m) & `apiLimiter` (100 req/15m) |
| **Input & NoSQL Sanitization** | `express-validator` on all inputs + `express-mongo-sanitize` on `req.body` and `req.params` |
| **Headers, CORS & Size Limits** | `helmet()`, `cors()`, `express.json({ limit: '10kb' })`, generic `500` error handler |
| **Per-User Data Isolation** | All guardian and alert queries filter by `user: req.user._id` |
| **Safe External Links** | `CurrentAffairsScreen.jsx` validates `^https?://` before calling `Linking.openURL` |
| **Secrets Protection** | `.gitignore` excludes `.env`, `backend/.env`, `mobile/.env`, `node_modules/`, and `.expo/` |

> **Honest Note:** This is a college-level academic project. It has not undergone formal penetration testing, evidence media is stored locally without at-rest file encryption, and `CORS_ORIGIN=*` is used for student demo convenience.

---

## 🗺️ How the Safe Map & Crowd Label Work

- **Interactive Map (`MapScreen.jsx`):** Uses `react-native-webview` with **Leaflet.js** and **OpenStreetMap** tiles (no paid Google Maps API key required, zero native crash in standalone APKs). Tapping any hospital or police station in the list smoothly flies the map to that pin and opens its popup.
- **Nearby Hospitals & Police Stations (Max 5 km):** `backend/src/services/placesService.js` queries **Nominatim** and **Photon** in parallel inside a strict `0.045°` (~5 km) bounding box, deduplicates results, filters `distanceMeters <= 5000`, and sorts closest first.
- **Turn-by-Turn Directions:** Tapping **Directions** opens Google Maps navigation directly for the selected place.
- **Approximate Crowd Label (`Busy` / `Moderate` / `Quiet`):** OpenStreetMap does not provide live foot-traffic counts. The backend approximates crowd level from nearby place cluster density (`300 m`) and place importance:
  - `Busy`: `nearbyCount300m >= 2 || importance >= 0.45`
  - `Moderate`: `nearbyCount300m >= 1 || importance >= 0.25`
  - `Quiet`: otherwise

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended) and `npm`
- Git
- Android phone with **Expo Go** installed (or standalone `.apk`)
- Free accounts: **MongoDB Atlas**, **Render**, **Expo (EAS)**, **GitHub**

### 1. Clone the Repository
```bash
git clone https://github.com/PriyanshCG/safeherindia-mobileversion.git
cd safeherindia-mobileversion
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env`:

| Variable | Purpose | Example Placeholder |
|---|---|---|
| `PORT` | Express server port | `5000` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/safeherindia?retryWrites=true&w=majority` |
| `JWT_SECRET` | Random secret (`>= 32` chars) for signing JWTs | `<64-byte-hex-string>` |
| `CORS_ORIGIN` | Allowed origins (`*` for testing) | `*` |
| `GOOGLE_PLACES_KEY` | Optional/unused (Photon + Nominatim are used instead) | `optional` |

Run in dev mode:
```bash
npm run dev
```
Expected console output:
```text
MongoDB connected
Server running on port 5000
```

### 3. MongoDB Atlas Setup
1. Create a free M0 cluster on [cloud.mongodb.com](https://cloud.mongodb.com).
2. Create a database user (Database Access) and note the username/password.
3. Under **Network Access**, add `0.0.0.0/0` so your local machine and Render can connect.
4. Copy the connection string into `MONGO_URI` in `backend/.env`.

### 4. Mobile App Setup
```bash
cd ../mobile
npm install
```
Check `mobile/src/api/config.js` (currently set to `https://safeherindia-mobileversion.onrender.com/api`; change to `http://<YOUR_WIFI_IP>:5000/api` for local backend testing), then start Expo:
```bash
npx expo start --clear
```
Scan the QR code in **Expo Go** on your Android phone.

---

## ☁️ Deployment

### Backend on Render (Free Tier)
1. Create a **New Web Service** on [render.com](https://render.com) from your GitHub repo.
2. Set **Root Directory** = `backend`, **Build Command** = `npm install`, **Start Command** = `node server.js`, **Instance Type** = `Free`.
3. Add `MONGO_URI`, `JWT_SECRET`, `PORT=5000`, and `CORS_ORIGIN=*` under **Environment Variables**.
4. **Note:** Render's free tier sleeps after 15 minutes of inactivity. Open `https://safeherindia-mobileversion.onrender.com/` in a browser ~30 seconds before your demo to wake it up.

### Build Android APK with Expo EAS
```bash
cd mobile
npx eas-cli login
npx eas-cli build -p android --profile preview
```
1. Download the generated `.apk` from the EAS link.
2. Upload the `.apk` to **Google Drive** → **Share** → **Anyone with the link (Viewer)**.
3. On Android, open the `.apk` and enable **Install from Unknown Sources** when prompted.

---

## 📖 Usage Guide

1. **Register**: Swipe up on Login → tap *Create an account* → fill Step 1 (Medium/Good/Strong password required) → select a relationship chip and add a primary emergency contact in Step 2 (or skip).
2. **Manage Guardians**: Open the **Guardians** tab to add up to 5 contacts manually or via **Pick from phone contacts**.
3. **Test SOS**: Tap the red **SOS** button on **Home** → wait 5 seconds (or tap **CANCEL**) → GPS is logged and SMS opens with your Google Maps link.
4. **Safe Map**: Open the **Map** tab to view hospitals and police stations within 5 km; tap any card to zoom to it on the map and get Google Maps directions.
5. **More Tools**: Access **Evidence Camera** (photo/video + flash + zoom + multi-select gallery share), **Fake Call** (ringtone + vibration + active timer), **Helplines**, **Wellness Hub**, **Current Affairs** (live RSS news), **Alert History**, **Share Live Location**, and **Profile**.

---

## 🧪 Testing

### Backend Quick Check (`curl` / Postman)
```bash
# Health check
curl https://safeherindia-mobileversion.onrender.com/

# Protected news route (replace <TOKEN> with JWT from /api/auth/login)
curl -H "Authorization: Bearer <TOKEN>" https://safeherindia-mobileversion.onrender.com/api/news
```

### Manual App Test Checklist
| Feature | Steps | Expected Result | Status |
|---|---|---|---|
| **Weak Password Block** | Enter `"abc"` in Register Step 1 | Red bar `"Weak"`, Continue disabled | [ ] |
| **Duplicate Guardian** | Add an already-saved phone number | Alert `"Duplicate Contact"` blocks save | [ ] |
| **SOS Guard (0 Guardians)** | Tap SOS with 0 guardians | Prompts to **Add Guardian** or **Call 112** | [ ] |
| **Safe Map (5 km)** | Open Map tab → tap a hospital card | Map pans/zooms to pin & opens popup (<= 5 km) | [ ] |
| **Fake Call Timer** | Trigger Fake Call → tap **Accept** | Ringtone/vibration stop; `MM:SS` timer runs | [ ] |
| **Evidence Multi-Share** | Gallery → **Select** → pick 2 items → **Share Selected** | Shares selected items cleanly | [ ] |
| **Current Affairs** | Open More Tools → **Current Affairs** | Loads 15 news cards; tap opens browser | [ ] |

**Required Android Permissions:** Location (`ACCESS_FINE_LOCATION`), Contacts (`READ_CONTACTS`), Camera (`CAMERA`), Microphone (`RECORD_AUDIO`), SMS (`SEND_SMS`), Vibration (`VIBRATE`).

---

## 🛠️ Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| `MongoDB authentication failed` | Wrong Atlas user/password | Reset DB user password in Atlas and update `MONGO_URI` |
| `IP not whitelisted` / timeout on Atlas | Atlas Network Access blocks Render/PC | Add `0.0.0.0/0` in MongoDB Atlas → Network Access |
| Special characters in `MONGO_URI` password | `@`, `#`, `%` break URI parsing | URL-encode special characters (e.g. `@` → `%40`) |
| `Network Error` / buffering on phone | Sleeping Render server or stale IP | Open Render URL in browser to wake it, then retry |
| SMS not opening on emulator | Emulators lack a telephony/SMS app | Test `expo-sms` on a real Android phone |
| Camera / Location permission denied | User tapped Deny | Enable permissions in Android Settings → Apps → SafeHer India |
| APK not installing on phone | Unknown sources blocked | Enable **Install unknown apps** for your browser/Files app |

---

## ❓ FAQ

<details>
<summary><strong>General & Architecture Questions</strong></summary>

- **Why React Native & Expo? Why Node.js & MongoDB?**
  Expo speeds up cross-platform React Native development and gives managed APIs for GPS, Camera, Contacts, Audio, and cloud APK builds (`EAS`). Node.js/Express shares JavaScript across frontend and backend, and MongoDB/Mongoose fits flexible JSON documents like users, guardians, and alerts without rigid migrations.
- **What is the difference between SQL and NoSQL, and why MongoDB?**
  SQL databases store normalized rows in fixed-schema tables; NoSQL (MongoDB) stores JSON-like documents in collections. MongoDB was chosen for fast schema iteration and native JSON mapping with Express.
- **Where does the news come from and why no API key?**
  From Google News's public RSS feed (`https://news.google.com/rss/search?q=women+safety+India&hl=en-IN&gl=IN&ceid=IN:en`), parsed with `rss-parser` and cached in memory for 1 hour.
</details>

<details>
<summary><strong>Security, SOS & Viva Questions</strong></summary>

- **How does authentication work? Why JWT in `SecureStore` instead of `AsyncStorage`?**
  Login returns a signed 7-day JWT. `AsyncStorage` is unencrypted plain storage, whereas `expo-secure-store` uses Android Keystore / iOS Keychain to store the token securely.
- **Authentication vs. Authorization (with examples from this project)?**
  *Authentication* verifies **who you are** (`POST /api/auth/login` checking email + bcrypt password and issuing a JWT). *Authorization* verifies **what you can access** (`protect` middleware + filtering `Guardian.find({ user: req.user._id })` so a user can never delete another user's guardians).
- **How are passwords stored and what happens after 5 failed logins?**
  Hashed with `bcryptjs` (10 rounds). After 5 consecutive wrong passwords, `lockUntil` is set to 15 minutes in the future and login returns `423 Locked`.
- **Does SOS send SMS automatically or work offline?**
  `expo-sms` opens the device's native SMS composer pre-filled with guardian numbers and a Google Maps link (the user taps Send—Android/Expo Go restricts silent background SMS). Without internet, the backend `POST /api/alerts` call fails, while GPS + SMS still depend on cellular signal.
- **Is the crowd label real? Why OpenStreetMap/Leaflet instead of Google Maps SDK?**
  The crowd label (`Busy`/`Moderate`/`Quiet`) is an **approximation** computed from nearby place density and importance, not live foot-traffic data. OpenStreetMap/Leaflet inside `react-native-webview` avoids paid Google Cloud billing/API key crashes in standalone APKs while still giving **Directions** via Google Maps.
- **What happens if Render is asleep? Is it iOS compatible?**
  Render's free tier sleeps after 15 minutes of idle time, causing a ~20–40s cold start on the first request. The React Native code is largely iOS-compatible, though this project only configures and builds for Android.
- **What was the hardest part and how would you scale it?**
  Diagnosing release-only APK crashes (R8 stripping `WorkDatabase_Impl` and `react-native-maps` missing API key) and keeping map search fast within 5 km. To scale, I would add Redis caching, background geolocation, push notifications, and cloud media storage.
</details>

---

## 🛣️ Roadmap

- [x] 2-step registration with color-coded password strength validation
- [x] SOS 5-second countdown with guardian check & SMS composer
- [x] Guardian Network (max 5, contact picker, duplicate prevention, pill chips)
- [x] Safe Map with interactive OpenStreetMap/Leaflet, 5 km search & list-to-map sync
- [x] Evidence Camera with flash, zoom, structured gallery & multi-select sharing
- [x] Fake Call with vibration, ringtone & continuous active-call timer
- [x] Wellness Hub guides & Current Affairs live Google News RSS feed
- [ ] Real-time background live location streaming (WebSockets)
- [ ] Push notifications to guardians (FCM / Expo Notifications)
- [ ] Shake-to-SOS gesture trigger
- [ ] Encrypted cloud upload for audio/video evidence
- [ ] Multi-language support (Hindi & regional languages)
- [ ] iOS build & App Store release

---

## ⚠️ Known Limitations

- **SMS Composer:** Requires user tap to send SMS (standard Expo Go / Android Play policy restriction).
- **Render Free Tier Cold Start:** First API request after 15 minutes of idle time takes ~30 seconds.
- **Approximate Crowd Labels:** Derived from OpenStreetMap place clustering, not real-time people counts.
- **Local Evidence Storage:** Captured photos/videos are stored locally on the device, not backed up to cloud storage.

---

## 🤝 Contributing, License & Acknowledgements

1. Fork the repository and create a feature branch (`git checkout -b feature/your-feature`).
2. Commit your changes and open a Pull Request.

Distributed under the **MIT License**.

**Acknowledgements:** Expo & React Native, MongoDB Atlas, Express.js, OpenStreetMap, Leaflet.js, Photon, Google News RSS, and Render.

---

## 👤 Author

- **Name:** Priyansh Patel
- **Course:** B.Tech CSE
- **GitHub:** [PriyanshCG](https://github.com/PriyanshCG)
- **LinkedIn:** [Priyansh Patel](https://www.linkedin.com/in/priyansh-patel-291377410/) ([Project Post](https://lnkd.in/p/e767Td7F))
- **YouTube:** [@PriyanshPatel-d7i](https://www.youtube.com/@PriyanshPatel-d7i) ([Watch Demo Video](https://youtu.be/ei3hGYKMxFc))
- **Email:** priyansh30407@gmail.com

> If this project helped you, please give it a ⭐ on GitHub!
