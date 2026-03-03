/**
 * Mock API responses for Settings KYC and vehicle/driver flows.
 * Replace with real fetch() to backend when ready.
 */

export interface PersonalKycVerifyResponse {
  status: "VALID" | "INVALID";
}

export interface FleetKycVerifyResponse {
  status: "ACTIVE" | "INACTIVE" | "NOT_FOUND";
}

export interface VehicleRcResponse {
  model: string;
  fuel?: string;
  rto?: string;
}

/** Mock POST /api/personal-kyc/dl-verify */
export async function mockPersonalKycVerify(dlNumber: string, dob: string): Promise<PersonalKycVerifyResponse> {
  await delay(800);
  const normalized = dlNumber.replace(/\s/g, "").toUpperCase();
  if (!normalized || !dob) return { status: "INVALID" };
  return { status: "VALID" };
}

/** Mock POST /api/fleet-kyc/gstin-verify */
export async function mockFleetKycVerify(gstin: string, businessName: string): Promise<FleetKycVerifyResponse> {
  await delay(700);
  const normalized = gstin.replace(/\s/g, "").toUpperCase();
  if (!normalized || !businessName.trim()) return { status: "NOT_FOUND" };
  return { status: "ACTIVE" };
}

/** Mock POST /api/fleet/vehicle-rc */
export async function mockVehicleRc(plate: string): Promise<VehicleRcResponse> {
  await delay(600);
  const models = ["Tata Nexon EV", "Tata Ace EV", "Ather 450X", "Ola S1 Pro", "MG ZS EV"];
  const idx = Math.abs(hash(plate)) % models.length;
  return {
    model: models[idx],
    fuel: "Electric",
    rto: plate.slice(0, 2) + " RTO",
  };
}

/** Test LocalAI: GET {baseUrl}/v1/models */
export async function testLocalAiConnection(baseUrl: string): Promise<{ ok: boolean; error?: string }> {
  const url = baseUrl.replace(/\/$/, "") + "/v1/models";
  try {
    const res = await fetch(url, { method: "GET", signal: AbortSignal.timeout(5000) });
    return res.ok ? { ok: true } : { ok: false, error: `HTTP ${res.status}` };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Network error";
    return { ok: false, error: message };
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
  return h;
}
