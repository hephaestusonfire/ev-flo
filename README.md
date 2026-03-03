# EVFlow India

A React web app for EV owners and fleet operators in India. Switch between **Personal** (single-vehicle, Tesla-style dashboard) and **Fleet** (multi-vehicle overview) from Settings.

## Features

- **Home**
  - **Personal view:** SOC donut, range, nearby chargers map (Mumbai), recent trips table, quick stats, actions (Start Trip, Find Charger, Maintenance).
  - **Fleet view:** Live map, vehicle table, bulk actions, KPIs (avg SOC, saved, queue).
- **Chargers:** Map and list of chargers with Distance/Power filters; same data source as Home nearby chargers (Mumbai).
- **Trips:** Trip history and planning.
- **Fleet:** Fleet-focused view (when in fleet role).
- **Garage:** Vehicle management.
- **AI Chat:** LocalAI-compatible chat (optional; point to your LocalAI server in Settings).
- **Settings:** Theme (light/dark), language (EN/HI), role (Personal/Fleet), Local AI URL, fleet KYC placeholders.

## Tech stack

- **Frontend:** Vite, React 18, TypeScript, Tailwind CSS, shadcn/ui, Tremor, Flowbite, Leaflet (maps), SWR, Framer Motion, Lucide icons, Sonner toasts.
- **Backend:** Express (Node) — mock APIs for vehicles, chargers, plus optional RC (VAHAN) and GST verification via API keys.

## Prerequisites

- Node.js 18+
- npm (or yarn/pnpm)

## Quick start

### 1. Install and run the app

```bash
git clone https://github.com/hephaestusonfire/ev-flo.git
cd ev-flo
npm install
npm run dev
```

Frontend: **http://localhost:8080**  
API calls are proxied to the backend (see below).

### 2. (Optional) Run the backend

The app works with mock data if the backend is not running. To use real RC/GST and consistent mock vehicle/charger APIs:

```bash
cd backend
npm install
node server.js
```

Backend: **http://localhost:3001**  
Set `RC_API_KEY` and `GST_API_KEY` in `.env` if you use RC/GST endpoints.

### 3. (Optional) Local AI

In **Settings → Local AI**, set the URL of your [LocalAI](https://localai.io/) server (e.g. `http://localhost:8082`). The app calls `/v1/models`, `/v1/embeddings`, and rerank endpoints. Model files live in the `models/` folder only if you run LocalAI with this repo; the frontend does not read that folder.

## Scripts

| Command        | Description              |
|----------------|--------------------------|
| `npm run dev`  | Start Vite dev server    |
| `npm run build`| Production build         |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint               |
| `npm run test` | Run Vitest               |

## Environment

- **Frontend:** Optional `.env` or `.env.local` (e.g. for feature flags). No keys required for basic run.
- **Backend:** `backend/.env` — `RC_API_KEY`, `GST_API_KEY` for RC and GST verification APIs.

## Project structure
<<<<<<< Updated upstream

```
ev-flow-india-main/
├── src/
│   ├── pages/          # Home, Chargers, Trips, Fleet, Garage, AIChat, Settings, Login
│   ├── components/     # UI, home (dashboards), chargers, fleet, layout
│   ├── contexts/       # User (role), Lang
│   ├── lib/            # API hooks, translations, settings, localai client
│   └── ...
├── backend/
│   └── server.js       # Express: /api/rc, /api/gst-verify, /api/vehicles, /api/chargers/...
├── public/
├── docs/
└── ...
```

## API (backend)

| Endpoint | Description |
|----------|-------------|
| `GET /api/vehicles?role=personal` | Single vehicle (SOC, range, model) for Personal dashboard |
| `GET /api/chargers/realtime` | Fleet vehicles (for Fleet map) |
| `GET /api/chargers/realtime?personal=true&lat=...&lng=...` | Nearby chargers (Mumbai) for Personal & Chargers page |
| `GET /api/chargers/nearby?lat=...&lng=...` | Same nearby chargers (Mumbai) |
| `GET /api/rc?plate=...` | Vehicle RC (VAHAN) — requires `RC_API_KEY` |
| `GET /api/gst-verify?gstin=...` | GST verification — requires `GST_API_KEY` |

## License

Private / unlicensed unless stated otherwise.

=======

```
ev-flow-india-main/
├── src/
│   ├── pages/          # Home, Chargers, Trips, Fleet, Garage, AIChat, Settings, Login
│   ├── components/     # UI, home (dashboards), chargers, fleet, layout
│   ├── contexts/       # User (role), Lang
│   ├── lib/            # API hooks, translations, settings, localai client
│   └── ...
├── backend/
│   └── server.js       # Express: /api/rc, /api/gst-verify, /api/vehicles, /api/chargers/...
├── public/
├── docs/
└── ...
```

## API (backend)

| Endpoint | Description |
|----------|-------------|
| `GET /api/vehicles?role=personal` | Single vehicle (SOC, range, model) for Personal dashboard |
| `GET /api/chargers/realtime` | Fleet vehicles (for Fleet map) |
| `GET /api/chargers/realtime?personal=true&lat=...&lng=...` | Nearby chargers (Mumbai) for Personal & Chargers page |
| `GET /api/chargers/nearby?lat=...&lng=...` | Same nearby chargers (Mumbai) |
| `GET /api/rc?plate=...` | Vehicle RC (VAHAN) — requires `RC_API_KEY` |
| `GET /api/gst-verify?gstin=...` | GST verification — requires `GST_API_KEY` |

## License

Private / unlicensed unless stated otherwise.
>>>>>>> Stashed changes
