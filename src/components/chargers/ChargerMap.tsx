import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface Charger {
  id: number;
  name: string;
  lat: number;
  lng: number;
  status: "available" | "busy" | "down";
  kw: number;
  price: number;
}

const statusColorMap = {
  available: "#10B981",
  busy: "#F59E0B",
  down: "#6B7280",
};

interface ChargerMapProps {
  chargers: Charger[];
  onSelect: (charger: Charger) => void;
  /** Optional [lat, lng] for map center (default Mumbai) */
  center?: [number, number];
}

const MUMBAI: [number, number] = [19.076, 72.8777];
const DARK_TILES = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
const LIGHT_TILES = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

const ChargerMap = ({ chargers, onSelect, center = MUMBAI }: ChargerMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const isDark = document.documentElement.classList.contains("dark");

    mapInstance.current = L.map(mapRef.current, {
      center,
      zoom: 12,
      zoomControl: false,
    });

    tileLayerRef.current = L.tileLayer(isDark ? DARK_TILES : LIGHT_TILES, {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      maxZoom: 19,
    }).addTo(mapInstance.current);

    // Watch for theme changes
    const observer = new MutationObserver(() => {
      const dark = document.documentElement.classList.contains("dark");
      if (tileLayerRef.current && mapInstance.current) {
        tileLayerRef.current.setUrl(dark ? DARK_TILES : LIGHT_TILES);
      }
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      observer.disconnect();
      mapInstance.current?.remove();
      mapInstance.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstance.current) return;

    // Clear existing markers
    mapInstance.current.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker) {
        mapInstance.current?.removeLayer(layer);
      }
    });

    chargers.forEach((charger) => {
      const color = statusColorMap[charger.status];
      const marker = L.circleMarker([charger.lat, charger.lng], {
        radius: 10,
        fillColor: color,
        fillOpacity: 0.9,
        color: color,
        weight: 2,
        opacity: 0.5,
      }).addTo(mapInstance.current!);

      marker.on("click", () => onSelect(charger));
      marker.bindTooltip(charger.name, {
        className: "!bg-card !text-foreground !border-border !rounded-lg !text-xs !font-medium !px-2 !py-1",
      });
    });
  }, [chargers, onSelect]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full min-h-[240px] rounded-xl overflow-hidden"
    />
  );
};

export default ChargerMap;
