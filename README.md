<div align="center">

# ⚡ LinkSphere Frontend

**Interactive Command Center & Real-Time Telemetry UI for LinkSphere**

![React](https://img.shields.io/badge/React-18%2B-61DAFB?style=for-the-badge&logo=react&logoColor=030712)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=030712)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-v5-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4.x-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=for-the-badge&logo=threedotjs&logoColor=white)

[Overview](#-overview) • [Architecture](#-architecture) • [Key Features](#-key-features) • [Routes](#-routes--views) • [Project Structure](#-project-structure) • [Quick Start](#-quick-start)

</div>

---

## ✨ Overview

**LinkSphere Frontend** is a dark-themed, glassmorphic React SPA built with **Vite** and **Tailwind CSS v4**. It connects to the **LinkSphere Backend** to deliver an interactive link management Command Center—complete with live **Kafka → SSE** click feeds, **Groq AI** traffic summaries and natural-language search, **Chart.js** velocity graphs, **Three.js** WebGL backgrounds, and seamless **JWT refresh rotation**.

---

## 🏗 Architecture

```mermaid
flowchart LR
    UI["React SPA (Vite + Tailwind v4)"]

    subgraph State & Networking
        Axios["Axios Client\n(401 Queue + Silent Refresh)"]
        SSE["useLiveClicks Hook\n(Fetch SSE + Auto-Reconnect)"]
        TQ["TanStack Query\n(Cache & Optimistic Updates)"]
    end

    UI --> Axios
    UI --> SSE
    Axios <--> TQ
    SSE -->|Real-Time Cache Patch| TQ

    subgraph Backend Gateway
        Proxy["Vite Dev Proxy / Production URL"]
        API["LinkSphere Spring Boot API"]
    end

    Axios -->|REST / JSON| Proxy
    SSE -->|GET /api/urls/live\ntext/event-stream| Proxy
    Proxy <--> API
```

---

## 🚀 Key Features

| Module | Highlights |
| :--- | :--- |
| **📡 Real-Time Command Center** | Opens an authenticated SSE stream (`/api/urls/live`) via `fetch()` with exponential backoff, updating the **Live Click Feed**, link click counters, and daily graph buckets in real time. |
| **🧠 AI Search & Traffic Intelligence** | Toggle between instant local keyword filtering and **Groq AI semantic search** (`/api/urls/search`), alongside plain-English **AI Traffic Intelligence** summaries for any selected date range (`7D`, `14D`, `25D`, `30D`). |
| **📊 Interactive Telemetry Charts** | Switch between **Line** and **Bar** visualizations using `chart.js` / `react-chartjs-2` for both account-wide velocity and per-link 14-day analytics modals. |
| **🔐 Zero-Trust Auth & OTP Flows** | Supports **username or email** login, inline OTP verification for unverified accounts, 3-step **Forgot Password** recovery, automatic **15-minute JWT refresh rotation**, and **2-step Email OTP account deletion**. |
| **🛡️ Security Shield & Link Controls** | Instant enable/disable routing toggles, async OpenGraph preview cards (auto-polled for newly created links), and a dedicated **403 Security Shield** error page for auto-disabled DDoS/burst links. |
| **🌌 Interactive 3D & Responsive UI** | Custom **Three.js** constellation sphere (`ThreeCanvas`) with mouse-parallax tracking, animated terminal hero demo (`HeroDemo`), and full mobile/desktop responsiveness. |

---

## 🗺️ Routes & Views

| Route | Access | Description |
| :--- | :---: | :--- |
| `/` | Public | Landing page with Three.js constellation, animated `HeroDemo`, workflow steps, and feature cards. |
| `/features` | Public | Detailed architecture breakdown and technical comparison table. |
| `/how-it-works` | Public | 4-stage pipeline walkthrough with payload snippets and technical FAQ. |
| `/about` | Public | Platform overview, SLA stats, and feature grid. |
| `/login` | Public* | Username/email login, inline OTP verification for unverified accounts, and Forgot Password modal. |
| `/register` | Public* | 2-step registration with form validation and 6-digit email OTP activation. |
| `/dashboard` | Private | Authenticated Command Center with Live Click Feed, AI summary, charts, link inventory, and Account Settings modal. |
| `/s/:url` | Public | Short-link redirector gateway (also supports `url.*` subdomain routing via `SubDomainRouter`). |
| `/error` | Public | Dynamic error & `403 Security Shield Triggered` notice page. |

*\*Redirects automatically to `/dashboard` if already authenticated.*

---

## 📂 Project Structure

```text
src/
├── api/
│   └── api.js                    # Axios instance, Bearer injector, 401 refresh queue
├── components/
│   ├── Dashboard/
│   │   ├── AccountSettingsModal.jsx  # Username, Email & 2-step OTP Account Deletion
│   │   ├── CreateNewShorten.jsx      # AI-screened URL shortener modal + clipboard copy
│   │   ├── DashboardLayout.jsx       # Main Command Center, live feed & KPI cards
│   │   ├── Graph.jsx                 # Account-wide Line/Bar telemetry chart
│   │   ├── ShortenItem.jsx           # Link card with preview, status toggle & alerts
│   │   ├── ShortenPopUp.jsx          # MUI Modal wrapper for link creation
│   │   ├── ShortenUrlList.jsx        # Status tabs (All/Active/Disabled) + AI Search
│   │   └── UrlDetailsPopUp.jsx       # Per-link 14-day analytics inspector modal
│   ├── ForgotPasswordModal.jsx   # 3-step OTP password reset flow
│   ├── LandingPage.jsx           # HeroDemo + 3D canvas + feature showcase
│   ├── Login.jsx                 # Username/Email login + inline OTP verification
│   ├── RegisterPage.jsx          # 2-step signup & 6-digit email OTP verification
│   ├── ThreeCanvas.jsx           # WebGL Three.js particle sphere & orbit rings
│   └── ...                       # NavBar, Footer, FeaturesPage, HowItWorksPage, ErrorPage
├── contextApi/
│   └── contextApi.jsx            # Auth token state synced with Axios refresh events
├── hooks/
│   ├── useLiveClicks.js          # Authenticated Fetch SSE client + TanStack cache patcher
│   ├── useQuery.js               # React Query hooks & mutations (URLs, analytics, search)
│   └── useAnimations.js          # IntersectionObserver reveal & count-up hooks
├── utils/
│   ├── constant.js               # Main vs subdomain router registry
│   ├── helper.js                 # Hostname subdomain resolver
│   └── url.js                    # Backend base URL & full short-link builder
├── App.jsx
├── AppRouter.jsx
├── PrivateRoute.jsx
└── main.jsx
```

---

## ⚡ Quick Start

### 1. Prerequisites
* **Node.js** `18+` and **npm**
* A running instance of **LinkSphere Backend** (local on `http://localhost:8080` or deployed)

### 2. Install Dependencies
```bash
git clone https://github.com/lavishtembhare/LinkSphere-Frontend.git
cd LinkSphere-Frontend
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the project root:

```env
# Local development (proxied automatically by vite.config.js)
VITE_BACKEND_URL=http://localhost:8080

# Production example
# VITE_BACKEND_URL=https://your-backend-domain.com
```

> **Note:** In development (`npm run dev`), `vite.config.js` proxies `/api` and `/api/urls/live` (with `timeout: 0` for long-lived SSE streams) to `VITE_BACKEND_URL` so you avoid CORS issues locally.

### 4. Run Locally
```bash
npm run dev
```
The app will be available at **`http://localhost:5173`**.

### 5. Production Build
```bash
npm run build
npm run preview
```
Deploy the generated `dist/` folder to **Vercel**, **Netlify**, or **Cloudflare Pages**, and set `VITE_BACKEND_URL` in your hosting provider's environment variables.

---

## 🔗 Related Repository
* **Backend Service:** [`LinkSphere-Backend`](https://github.com/lavishtembhare/LinkSphere-Backend) — Spring Boot, PostgreSQL, Upstash Redis, Apache Kafka, Groq AI & Selenium E2E Suite.