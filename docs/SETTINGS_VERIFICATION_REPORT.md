# Settings + Verification (6) — Feature Completion Report

**Codebase:** EVFlow India (Vite + React SPA)  
**Note:** This is **not** a Next.js project. It uses **Vite** (`npm run dev` → `vite`, default port **8080**).  
**Env:** `.env.local` has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`; the app **does not read them** (no `import.meta.env` or `process.env` in `src`). Settings stores Supabase URL/Key in **localStorage** only.

---

## 1. Vehicle add by plate → RC fetch

| Check | Status | Evidence |
|-------|--------|----------|
| Plate input UI | ✅ PASS | `src/pages/Settings.tsx`: Input for plate (e.g. "MH02AB1234"), "Fetch RC Details" button |
| API/integration (VAHAN/parivahan) | ❌ FAIL | No axios/fetch to VAHAN, parivahan, or apimall. No API routes. |
| Real RC data for Indian plate | ❌ FAIL | `handleFetchRc` uses `setTimeout(..., 600)` and always returns **mock**: `{ model: "Tata Nexon EV", fuel: "Electric", rto: "MH RTO" }` regardless of plate. |

**Verdict:** **FAIL** — UI exists; no real RC API. Entering "DL01AB1234" does not call any external service; mock data is shown after 600ms.

**Minimal fix:** Add a server-side or proxy endpoint (e.g. Vite proxy or a small backend) that calls a VAHAN/parivahan provider (e.g. apimall RTO/RC API). In Settings, replace the `setTimeout` in `handleFetchRc` with `fetch('/api/rc?plate=' + encodeURIComponent(plate))` (or your backend URL), then map the response to `{ plate, model, fuel, rto }` and set `rcFetched`. Without a real API key and approved provider, you cannot populate real RC data.

---

## 2. GST fleet verification

| Check | Status | Evidence |
|-------|--------|----------|
| GSTIN input/verification flow | ✅ PASS | `src/pages/Settings.tsx`: GST number input (default "27AABCE8082R1Z1"), "Verify GST" button |
| API call to GST verification service | ❌ FAIL | No fetch/axios to GSTIN API (apimall, microvista, etc.). |
| Valid GSTIN returns fleet details | ❌ FAIL | `handleVerifyGst` uses `setTimeout(..., 500)` and always sets `gstVerified = "✅ ABC Logistics Active"` — no API, no validation. |

**Verdict:** **FAIL** — UI and flow exist; no real GST API. "27AAACH8438N1Z5" or any input gets the same mock message.

**Minimal fix:** Call a GST verification API (e.g. apimall GSTIN lookup) from a backend or Vite proxy. In `handleVerifyGst`, replace the `setTimeout` with `fetch('/api/gst-verify?gstin=' + encodeURIComponent(gstNumber))`, then set `gstVerified` from the response (e.g. legal name, status). Expose API key only server-side.

---

## 3. Bulk plate verify (fleet)

| Check | Status | Evidence |
|-------|--------|----------|
| Bulk/multi-plate input | ✅ PASS | `src/pages/Settings.tsx`: Textarea "Bulk Add Plates" (newline/comma separated), "Verify All" button |
| Batch API (Promise.all or parallel) | ❌ FAIL | No batch API. `handleVerifyAll` parses plates, then `setTimeout(..., 700)` and assigns **mock** model/fuel from a fixed array. No per-plate or batch RC/GST call. |
| Table of results/errors | ✅ PASS | Table with Plate | Model | Fuel | Status (✅). Data is mock-only. |

**Verdict:** **FAIL** — Bulk UI and table exist; no real validation. "Verify All" does not call any external API; all rows show hardcoded Electric + ✅.

**Minimal fix:** For each plate, call your RC (or GST) API (e.g. `Promise.all(plates.map(p => fetch('/api/rc?plate=' + p))`). Map responses to rows; on error push `{ plate, model: "-", fuel: "-", status: "error" }`. Keep the existing table; feed it from the batch results.

---

## 4. RC OCR fallback (photo)

| Check | Status | Evidence |
|-------|--------|----------|
| File upload / camera for RC photo | ❌ FAIL | "Upload RC Photo" only shows toast: "Upload RC: use camera in production". No `<input type="file">`, no FormData, no camera. |
| OCR integration (Tesseract/Vision/LocalAI) | ❌ FAIL | No Tesseract.js, Google Vision, or LocalAI vision/OCR. No file sent to any service. |
| Fallback: OCR → auto-fetch RC | ❌ FAIL | "OCR Extract" button sets plate to "MH02AB1234" and mock RC in state — no image, no OCR. |

**Verdict:** **FAIL** — No upload, no OCR, no fallback. OCR Extract is a mock button only.

**Minimal fix:** (1) Add `<input type="file" accept="image/*" capture="environment" />` (or use a file picker). (2) On file select, either: send image to a backend that runs Tesseract.js or Google Vision and returns plate text, or (if you use LocalAI with a vision model) POST image to LocalAI and parse plate from response. (3) When plate is extracted, call the same RC fetch logic as in feature 1 to auto-fill RC. Wire "Upload RC Photo" to this flow and keep "OCR Extract" as a manual mock if needed.

---

## 5. Fleet/driver management

| Check | Status | Evidence |
|-------|--------|----------|
| Fleet dashboard: list vehicles/drivers, add/edit/delete, assign | ✅ PASS (UI) | Settings: fleet vehicles table; add driver (name + phone); Vehicle → Driver dropdowns. Fleet page: vehicle grid, "Assign job" modal. |
| Supabase tables (fleets, drivers, vehicles) + CRUD | ❌ FAIL | No `@supabase/supabase-js` in package.json. No `createClient`, no `.from()`, no Supabase in `src`. All data is **localStorage** via `src/lib/settings-storage.ts` (getFleetVehicles, setDrivers, etc.). |
| Auth/role checks for fleet | ⚠️ PARTIAL | Role (personal/fleet) is in `UserContext` (localStorage). No Supabase auth; no server-side or RLS role check. |

**Verdict:** **FAIL** — Full UI and in-memory/localStorage behavior exist; no Supabase persistence or auth. Data is lost when storage is cleared; no sync across devices.

**Minimal fix:** (1) Install `@supabase/supabase-js`. (2) Create a Supabase client (e.g. `src/lib/supabase.ts`) using URL and anon key from env or from Settings (localStorage). (3) Create tables e.g. `fleets`, `drivers`, `vehicles`, `vehicle_driver_assignments` and optional `profiles` with role. (4) Replace settings-storage reads/writes for fleet/drivers/vehicles with `supabase.from('vehicles').select()`, `.insert()`, `.update()`, `.delete()`, and same for drivers/assignments. (5) Add Supabase Auth (e.g. phone OTP); store user id and role in `profiles`; use RLS so fleet data is scoped to the user/fleet.

---

## 6. LocalAI URL settings

| Check | Status | Evidence |
|-------|--------|----------|
| Settings: LocalAI URL input (default http://localhost:8082) | ❌ FAIL | Connections section has **Supabase URL**, **Anon Key**, and **LocalAI: Mock Mode Active** toggle only. No LocalAI URL field; no default `http://localhost:8082`. |
| Saved to Supabase or localStorage; used in AI features | ❌ FAIL | `Connections` in `settings-storage.ts` has `supabaseUrl`, `supabaseAnonKey`, `localAiMock` — no `localAiUrl`. No code calls LocalAI (no fetch to `/v1/models` or OpenAI-compatible client). |
| App pings LocalAI (e.g. change URL, confirm in network tab) | ❌ FAIL | No fetch to LocalAI anywhere. Dev server is port 8080 (Vite); no request to 8082. |

**Verdict:** **FAIL** — No LocalAI URL setting and no usage. Container at localhost:8082 is never called.

**Minimal fix:** (1) Add `localAiUrl` to `Connections` in `src/lib/settings-storage.ts` (default `"http://localhost:8082"`). (2) In Settings Connections, add an input for "LocalAI URL" bound to `connections.localAiUrl` and save with "Save All Settings". (3) Where AI is used (e.g. AIChat or a lib), read URL from settings-storage (or a React context). (4) To test: e.g. `fetch(localAiUrl + '/v1/models')` or OpenAI client with `baseURL: localAiUrl`; confirm in Network tab that requests go to http://localhost:8082. Optionally prefill from env: e.g. `VITE_LOCALAI_URL=http://localhost:8082` and use `import.meta.env.VITE_LOCALAI_URL` as default.

---

## Summary

| # | Feature | Result | Notes |
|---|---------|--------|--------|
| 1 | Vehicle add by plate → RC fetch | ❌ FAIL | UI + mock only; no VAHAN/parivahan API |
| 2 | GST fleet verification | ❌ FAIL | UI + mock only; no GST API |
| 3 | Bulk plate verify (fleet) | ❌ FAIL | UI + table; no batch API |
| 4 | RC OCR fallback (photo) | ❌ FAIL | No upload, no OCR, mock button only |
| 5 | Fleet/driver management | ❌ FAIL | Full UI; localStorage only, no Supabase |
| 6 | LocalAI URL settings | ❌ FAIL | No URL field, no default 8082, no ping |

**Overall: 0/6 complete** for real integrations. All six features have UI and/or mocks only; no real API calls, no Supabase client, no LocalAI usage, and `.env.local` is not read by the app.

---

## Priority fixes (recommended order)

1. **Env and Supabase client** — Use `.env.local` (rename to `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` for Vite, or read in a small backend). Install `@supabase/supabase-js`, create `src/lib/supabase.ts`, and use it for Test connection and for fleet/driver/vehicle persistence (feature 5).
2. **LocalAI URL (feature 6)** — Add `localAiUrl` to settings and Connections UI (default `http://localhost:8082`). Use it in one AI path (e.g. fetch `/v1/models` or chat) and verify in Network tab.
3. **RC fetch (feature 1)** — Add backend or proxy that calls a VAHAN/RC API; in Settings, replace mock `handleFetchRc` with that call.
4. **GST verify (feature 2)** — Same pattern: backend/proxy for GSTIN API; replace mock in `handleVerifyGst`.
5. **Bulk verify (feature 3)** — Reuse RC (or GST) API in a loop or `Promise.all` and fill the existing table from results.
6. **RC OCR (feature 4)** — Add file input, send image to backend (Tesseract or Vision API) or LocalAI vision; on plate extracted, call RC fetch (feature 1).

---

## Run instructions (this project)

- **Dev:** `npm run dev` → Vite at **http://localhost:8080** (not 3000).
- **No API routes** — Vite SPA has no `/api/*`; add a separate backend or Vite proxy to an external API for RC/GST/OCR.
