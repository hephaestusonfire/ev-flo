/**
 * Personal EV owner dashboard — SWR hooks + mocks.
 * useSWR('/api/vehicles?role=personal'), useSWR('/api/chargers/nearby?lat=19.07&lng=72.87')
 */

import useSWR from "swr";

export interface PersonalVehicle {
  soc: number;
  rangeKm: number;
  model: string;
  status: string;
  chargeTimeEstMinutes?: number;
}

export interface NearbyCharger {
  id: number;
  name: string;
  lat: number;
  lng: number;
  status: "available" | "busy" | "down";
  kw: number;
  price: number;
  distance?: number;
}

export interface RecentTrip {
  id: string;
  date: string;
  distance: number;
  cost: number;
  efficiency: number;
}

const MUMBAI = { lat: 19.076, lng: 72.8777 };

async function fetcherVehicle(): Promise<PersonalVehicle> {
  try {
    const res = await fetch("/api/vehicles?role=personal");
    if (res.ok) return (await res.json()) as PersonalVehicle;
  } catch {
    /* mock */
  }
  await new Promise((r) => setTimeout(r, 300));
  return {
    soc: 78,
    rangeKm: 250,
    model: "Nexon EV",
    status: "Ready to Drive",
    chargeTimeEstMinutes: 45,
  };
}

async function fetcherChargers(url: string): Promise<NearbyCharger[]> {
  try {
    const res = await fetch(url);
    if (res.ok) return (await res.json()) as NearbyCharger[];
  } catch {
    /* mock */
  }
  await new Promise((r) => setTimeout(r, 350));
  const names = [
    "Tata Power, Bandra", "Ather Grid, Andheri", "ChargeZone, Dadar",
    "BPCL EV, Worli", "Fortum, BKC", "Zeon, Powai", "EESL, Kurla",
    "Magenta, Juhu", "EVRE, Santacruz", "Charzer, Goregaon",
  ];
  return names.slice(0, 10).map((name, i) => ({
    id: i + 1,
    name,
    lat: MUMBAI.lat + (i * 0.008 - 0.04),
    lng: MUMBAI.lng + ((i % 3) * 0.01 - 0.01),
    status: (i % 4 === 0 ? "busy" : i % 5 === 0 ? "down" : "available") as "available" | "busy" | "down",
    kw: [7, 22, 25, 30, 50][i % 5],
    price: [0, 12, 14, 15, 18][i % 5],
    distance: 0.5 + (i % 5) * 0.8,
  }));
}

const mockTrips: RecentTrip[] = [
  { id: "1", date: "2025-02-22", distance: 45, cost: 85, efficiency: 4.1 },
  { id: "2", date: "2025-02-21", distance: 120, cost: 220, efficiency: 4.3 },
  { id: "3", date: "2025-02-20", distance: 28, cost: 52, efficiency: 3.9 },
  { id: "4", date: "2025-02-18", distance: 95, cost: 180, efficiency: 4.2 },
  { id: "5", date: "2025-02-15", distance: 210, cost: 380, efficiency: 4.4 },
];

export function usePersonalVehicle() {
  const { data, error, isLoading, mutate } = useSWR<PersonalVehicle>(
    "/api/vehicles?role=personal",
    fetcherVehicle,
    { revalidateOnFocus: false }
  );
  return {
    vehicle: data ?? { soc: 78, rangeKm: 250, model: "Nexon EV", status: "Ready to Drive", chargeTimeEstMinutes: 45 },
    error,
    isLoading,
    mutate,
  };
}

export function usePersonalChargers(lat: number, lng: number) {
  const key = `/api/chargers/realtime?personal=true&lat=${lat}&lng=${lng}`;
  const { data, error, isLoading } = useSWR<NearbyCharger[]>(key, fetcherChargers, {
    revalidateOnFocus: false,
  });
  return { chargers: data ?? [], error, isLoading };
}

export function useRecentTrips() {
  return { trips: mockTrips, isLoading: false };
}

export const PERSONAL_STATS = {
  totalSaved: 12000,
  avgEfficiency: 4.2,
  lifetimeKm: 5234,
};
