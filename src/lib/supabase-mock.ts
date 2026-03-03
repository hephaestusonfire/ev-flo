/**
 * Mock Supabase / API layer — no SQL changes, no real APIs.
 * Returns role-based mock data for personal vs fleet.
 */

import type { UserRole } from "@/contexts/UserContext";

// —— Personal mocks ——
export const mockPersonalHome = {
  savedThisMonth: 245,
  batteryHealth: 92,
  soc: 68,
  rangeKm: 45,
  vehicleName: "Ola S1 Pro",
  recentCharges: [
    { place: "Tata Power, MG Road", kwh: "3.2 kWh", cost: "₹48", time: "2h ago" },
    { place: "Ather Grid, Koramangala", kwh: "2.1 kWh", cost: "₹32", time: "Yesterday" },
  ],
};

export const mockPersonalGarage = {
  vehicle: { name: "Ola S1 Pro", plate: "KA-01-AB-1234", soc: 68, rangeKm: 45, health: 92 },
  monthlyData: [
    { month: "Sep", ev: 420, petrol: 2100 },
    { month: "Oct", ev: 380, petrol: 2200 },
    { month: "Nov", ev: 350, petrol: 2050 },
    { month: "Dec", ev: 410, petrol: 2300 },
    { month: "Jan", ev: 390, petrol: 2150 },
    { month: "Feb", ev: 320, petrol: 1980 },
  ],
};

// —— Fleet mocks ——
export const mockFleetHome = {
  vehiclesCharged: 12,
  totalVehicles: 25,
  avgSoc: 72,
  totalSavedThisMonth: 5200,
  alerts: 2,
};

export const mockFleetVehicles = [
  { id: "1", plate: "KA-01-AB-1001", soc: 85, driver: "Ramesh K.", status: "available" as const, lat: 12.9716, lng: 77.5946 },
  { id: "2", plate: "KA-02-CD-2002", soc: 42, driver: "Suresh P.", status: "charging" as const, lat: 12.9352, lng: 77.6245 },
  { id: "3", plate: "KA-03-EF-3003", soc: 18, driver: null, status: "low" as const, lat: 12.9784, lng: 77.6408 },
  { id: "4", plate: "KA-01-GH-4004", soc: 91, driver: "Vijay M.", status: "available" as const, lat: 12.9698, lng: 77.7500 },
  { id: "5", plate: "KA-02-IJ-5005", soc: 55, driver: null, status: "available" as const, lat: 12.8456, lng: 77.6603 },
];

export const mockFleetStats = {
  online: 18,
  total: 20,
  avgSoc: 68,
  kmToday: 1234,
  alerts: 2,
};

export const mockFleetTrips = [
  { id: "1", from: "Hub 1", to: "5 deliveries", vehicles: 5, cost: 1200, date: "Today" },
];

export function getMockHome(role: UserRole) {
  return role === "fleet" ? mockFleetHome : mockPersonalHome;
}

export function getMockGarage(role: UserRole) {
  return role === "fleet" ? { vehicles: mockFleetVehicles } : mockPersonalGarage;
}

export function getMockFleetStats() {
  return mockFleetStats;
}

export function getMockFleetVehicles() {
  return mockFleetVehicles;
}
