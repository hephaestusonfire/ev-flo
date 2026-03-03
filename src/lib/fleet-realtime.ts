/**
 * Fleet realtime data — SWR + mock. Point to /api/chargers/realtime when backend is ready.
 */

import useSWR from "swr";

export type FleetRealtimeStatus = "Charging" | "Idle" | "Low";

export interface FleetRealtimeVehicle {
  id: string;
  plate: string;
  soc: number;
  driver: string | null;
  status: FleetRealtimeStatus;
  lat: number;
  lng: number;
}

const MUMBAI_CENTER = { lat: 19.076, lng: 72.8777 };
const DRIVERS = ["Ramesh K.", "Suresh P.", "Vijay M.", "Priya S.", "Anil D.", "Kavita R.", null, null, null];

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function seed(plate: string): number {
  let h = 0;
  for (let i = 0; i < plate.length; i++) h = (h << 5) - h + plate.charCodeAt(i);
  return Math.abs(h);
}

/** Fetches fleet realtime. In dev, Vite proxies /api to backend (server.js). Fallback: mock. */
async function fetcherRealtime(): Promise<FleetRealtimeVehicle[]> {
  try {
    const res = await fetch("/api/chargers/realtime");
    if (res.ok) return (await res.json()) as FleetRealtimeVehicle[];
  } catch {
    /* use mock when backend not running */
  }
  await new Promise((r) => setTimeout(r, 400));
  const plates = [
    "MH01AB1001", "MH02CD2002", "MH03EF3003", "MH04GH4004", "MH05IJ5005",
    "MH06KL6006", "MH07MN7007", "MH08OP8008", "MH09QR9009", "MH10ST1010",
    "MH12UV1201", "MH13WX1302", "MH14YZ1403", "MH15AB1504", "MH16CD1605",
  ];
  const vehicles: FleetRealtimeVehicle[] = plates.map((plate, i) => {
    const s = seed(plate);
    const soc = 10 + (s % 91);
    const status: FleetRealtimeStatus =
      soc < 30 ? "Low" : (i % 5 === 2 ? "Charging" : "Idle");
    const lat = MUMBAI_CENTER.lat + (s % 100) / 5000 - 0.01;
    const lng = MUMBAI_CENTER.lng + ((s >> 4) % 100) / 5000 - 0.01;
    return {
      id: `v-${plate}`,
      plate,
      soc,
      driver: DRIVERS[i % DRIVERS.length],
      status,
      lat,
      lng,
    };
  });
  return vehicles;
}

const SWR_KEY = "/api/chargers/realtime";

export function useFleetRealtime() {
  const { data, error, isLoading, mutate } = useSWR<FleetRealtimeVehicle[]>(
    SWR_KEY,
    fetcherRealtime,
    { refreshInterval: 30000, revalidateOnFocus: false }
  );
  return { vehicles: data ?? [], error, isLoading, mutate };
}

/** Aggregated metrics from vehicle list */
export function useFleetMetrics(vehicles: FleetRealtimeVehicle[]) {
  const active = vehicles.filter((v) => v.status !== "Low" || v.soc > 0).length;
  const total = vehicles.length;
  const avgSoc = total
    ? Math.round(vehicles.reduce((a, v) => a + v.soc, 0) / total)
    : 0;
  const saved = 45000;
  const queueWaitMins = 8;
  const socBuckets = {
    high: vehicles.filter((v) => v.soc >= 70).length,
    mid: vehicles.filter((v) => v.soc >= 30 && v.soc < 70).length,
    low: vehicles.filter((v) => v.soc < 30).length,
  };
  return {
    avgSoc,
    active,
    total,
    saved,
    queueWaitMins,
    socBuckets,
  };
}
