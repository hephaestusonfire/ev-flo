import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface FleetVehicleMap {
  id: string;
  plate: string;
  soc: number;
  driver: string | null;
  status: "available" | "charging" | "low";
  lat: number;
  lng: number;
}

const DARK_TILES = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
const LIGHT_TILES = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

function pinColor(v: FleetVehicleMap): string {
  if (v.status === "charging") return "#3B82F6";
  if (v.status === "low") return "#EF4444";
  return v.soc >= 70 ? "#22C55E" : "#EAB308";
}

interface FleetMapProps {
  vehicles: FleetVehicleMap[];
  onSelect?: (v: FleetVehicleMap) => void;
  center?: [number, number];
}

const MUMBAI: [number, number] = [19.076, 72.8777];
const DEFAULT_CENTER = MUMBAI;

export default function FleetMap({ vehicles, onSelect, center = DEFAULT_CENTER }: FleetMapProps) {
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapInstance.current) return;

    mapInstance.current.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker) {
        mapInstance.current?.removeLayer(layer);
      }
    });

    vehicles.forEach((v) => {
      const color = pinColor(v);
      const marker = L.circleMarker([v.lat, v.lng], {
        radius: 12,
        fillColor: color,
        fillOpacity: 0.9,
        color: color,
        weight: 2,
        opacity: 0.8,
      }).addTo(mapInstance.current!);

      marker.on("click", () => onSelect?.(v));
      marker.bindTooltip(`${v.plate} · ${v.soc}%`, {
        className: "!bg-card !text-foreground !border-border !rounded-lg !text-xs !font-medium !px-2 !py-1",
      });
    });
  }, [vehicles, onSelect]);

  return <div ref={mapRef} className="w-full h-full min-h-[240px] rounded-xl overflow-hidden" />;
}
