/**
 * Settings persisted in localStorage. All mocks work instantly.
 */

export type Lang = "en" | "hi";

export interface PersonalVehicle {
  plate: string;
  model?: string;
  fuel?: string;
  rto?: string;
}

export interface FleetVehicle {
  plate: string;
  model: string;
  fuel: string;
  status: "verified" | "pending";
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  dlNumber?: string;
}

export interface Connections {
  supabaseUrl: string;
  supabaseAnonKey: string;
  localAiMock: boolean;
}

export type KycStatus = "pending" | "verified";

export interface PersonalKyc {
  dlNumber: string;
  dob: string;
  status: KycStatus;
}

export interface FleetKyc {
  gstin: string;
  businessName: string;
  status: KycStatus;
}

const KEYS = {
  personalVehicle: "evflow-settings-personal-vehicle",
  fleetVehicles: "evflow-settings-fleet-vehicles",
  drivers: "evflow-settings-drivers",
  connections: "evflow-settings-connections",
  lang: "evflow-lang",
  personalKyc: "evflow-settings-personal-kyc",
  fleetKyc: "evflow-settings-fleet-kyc",
  localAiUrl: "evflow-settings-localai-url",
} as const;

function get<T>(key: string, fallback: T): T {
  try {
    const s = localStorage.getItem(key);
    if (s == null) return fallback;
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

function set(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export const settingsStorage = {
  getPersonalVehicle(): PersonalVehicle | null {
    return get(KEYS.personalVehicle, null);
  },
  setPersonalVehicle(v: PersonalVehicle | null) {
    set(KEYS.personalVehicle, v);
  },

  getFleetVehicles(): FleetVehicle[] {
    return get(KEYS.fleetVehicles, []);
  },
  setFleetVehicles(v: FleetVehicle[]) {
    set(KEYS.fleetVehicles, v);
  },

  getDrivers(): Driver[] {
    return get(KEYS.drivers, []);
  },
  setDrivers(v: Driver[]) {
    set(KEYS.drivers, v);
  },

  getConnections(): Connections {
    return get(KEYS.connections, {
      supabaseUrl: "",
      supabaseAnonKey: "",
      localAiMock: true,
    });
  },
  setConnections(v: Connections) {
    set(KEYS.connections, v);
  },

  getLang(): Lang {
    return get(KEYS.lang, "en");
  },
  setLang(v: Lang) {
    set(KEYS.lang, v);
  },

  getPersonalKyc(): PersonalKyc | null {
    return get(KEYS.personalKyc, null);
  },
  setPersonalKyc(v: PersonalKyc | null) {
    set(KEYS.personalKyc, v);
  },

  getFleetKyc(): FleetKyc | null {
    return get(KEYS.fleetKyc, null);
  },
  setFleetKyc(v: FleetKyc | null) {
    set(KEYS.fleetKyc, v);
  },

  getLocalAiUrl(): string {
    return get<string>(KEYS.localAiUrl, "http://localhost:8082");
  },
  setLocalAiUrl(url: string) {
    set(KEYS.localAiUrl, url);
  },
};
