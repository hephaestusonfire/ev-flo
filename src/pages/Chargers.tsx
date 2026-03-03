import { useState, useMemo, useEffect } from "react";
import { MapPin, List, Star, Clock, Zap, ChevronUp, Truck, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import ChargerMap from "@/components/chargers/ChargerMap";
import { useUser } from "@/contexts/UserContext";
import { useLang } from "@/contexts/LangContext";
import { getTranslations } from "@/lib/translations";
import { usePersonalChargers, type NearbyCharger } from "@/lib/personal-dashboard";
import { Dropdown, DropdownHeader, DropdownItem, Spinner } from "flowbite-react";

const MUMBAI = { lat: 19.076, lng: 72.8777 };

interface Charger {
  id: number;
  name: string;
  lat: number;
  lng: number;
  status: "available" | "busy" | "down";
  kw: number;
  price: number;
  queue: number;
  rating: number;
  network: string;
  type: string;
}

function toCharger(c: NearbyCharger & { distance?: number }): Charger {
  const network = c.name.split(",")[0]?.trim() ?? "EV";
  return {
    id: c.id,
    name: c.name,
    lat: c.lat,
    lng: c.lng,
    status: c.status,
    kw: c.kw,
    price: c.price,
    queue: 0,
    rating: 4,
    network,
    type: c.kw >= 22 ? "2W/Car" : "2W",
  };
}

const statusColors = {
  available: "bg-success",
  busy: "bg-warning",
  down: "bg-muted-foreground/40",
};

const Chargers = () => {
  const { isFleet } = useUser();
  const { lang } = useLang();
  const t = getTranslations(lang).chargers;
  const [view, setView] = useState<"map" | "list">("map");
  const [selected, setSelected] = useState<Charger | null>(null);
  const [coords, setCoords] = useState(MUMBAI);
  const [filterDistance, setFilterDistance] = useState<string>("Any");
  const [filterPower, setFilterPower] = useState<string>("Any");

  const { chargers, isLoading } = usePersonalChargers(coords.lat, coords.lng);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => {},
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 }
    );
  }, []);

  const chargersWithDistance = useMemo(() => {
    return chargers.map((c) => ({
      ...c,
      distance:
        c.distance ??
        Math.round(
          Math.sqrt(Math.pow(c.lat - coords.lat, 2) + Math.pow(c.lng - coords.lng, 2)) * 111
        ),
    }));
  }, [chargers, coords.lat, coords.lng]);

  const filteredChargers = useMemo(() => {
    let list = [...chargersWithDistance];
    if (filterDistance !== "Any") {
      const max = filterDistance === "< 2 km" ? 2 : 5;
      list = list.filter((c) => (c.distance ?? 99) <= max);
    }
    if (filterPower !== "Any") {
      const minKw = filterPower === "7+ kW" ? 7 : filterPower === "22+ kW" ? 22 : 50;
      list = list.filter((c) => c.kw >= minKw);
    }
    return list;
  }, [chargersWithDistance, filterDistance, filterPower]);

  const filtered = useMemo(() => filteredChargers.map(toCharger), [filteredChargers]);

  return (
    <div className="chargers-page h-[calc(100vh-64px)] flex flex-col min-h-0">
      {/* Header + Filters: sticky bar so map/list don’t hide or overlap them */}
      <div className="shrink-0 bg-background z-20 border-b border-border">
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">{t.title}</h1>
            <p className="text-xs text-muted-foreground">
              {isFleet ? t.subtitleFleet : t.subtitleNear}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={view === "map" ? "ev" : "ghost"}
              size="sm"
              className="h-8 text-xs"
              onClick={() => setView("map")}
            >
              <MapPin className="w-3.5 h-3.5 mr-1" /> {t.map}
            </Button>
            <Button
              variant={view === "list" ? "ev" : "ghost"}
              size="sm"
              className="h-8 text-xs"
              onClick={() => setView("list")}
            >
              <List className="w-3.5 h-3.5 mr-1" /> {t.list}
            </Button>
          </div>
        </div>
        {/* Filters — Distance + Power (same as Home Personal) */}
        <div className="chargers-filters px-4 pb-3 flex flex-wrap items-center gap-2">
        <Dropdown
          label={
            <span className="inline-flex items-center gap-1.5 text-xs font-medium">
              Distance: {filterDistance} <ChevronDown className="w-3 h-3 shrink-0" />
            </span>
          }
          dismissOnClick={false}
          className="chargers-dropdown-trigger"
        >
          <DropdownHeader className="!text-foreground">Distance</DropdownHeader>
          {["Any", "< 2 km", "< 5 km"].map((opt) => (
            <DropdownItem
              key={opt}
              onClick={() => setFilterDistance(opt)}
              className="!text-foreground"
            >
              {opt}
            </DropdownItem>
          ))}
        </Dropdown>
        <Dropdown
          label={
            <span className="inline-flex items-center gap-1.5 text-xs font-medium">
              Power: {filterPower} <ChevronDown className="w-3 h-3 shrink-0" />
            </span>
          }
          dismissOnClick={false}
          className="chargers-dropdown-trigger"
        >
          <DropdownHeader className="!text-foreground">Power</DropdownHeader>
          {["Any", "7+ kW", "22+ kW", "50+ kW"].map((opt) => (
            <DropdownItem
              key={opt}
              onClick={() => setFilterPower(opt)}
              className="!text-foreground"
            >
              {opt}
            </DropdownItem>
          ))}
        </Dropdown>
        <span className="text-xs text-muted-foreground ml-1">
          {filtered.length} charger{filtered.length !== 1 ? "s" : ""}
        </span>
        </div>
      </div>

      {/* Content — z-0 so header stays on top */}
      {view === "map" ? (
        <div className="flex-1 relative z-0 min-h-0">
          {isLoading ? (
            <div className="w-full h-full flex items-center justify-center bg-muted/30">
              <Spinner size="lg" />
            </div>
          ) : (
            <ChargerMap
              key={`${filterDistance}-${filterPower}`}
              chargers={filteredChargers}
              onSelect={(c) => setSelected(toCharger(c))}
            />
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 pb-28 space-y-2 min-h-0 z-0">
          {filtered.map(c => (
            <ChargerCard key={c.id} charger={c} onSelect={() => setSelected(c)} />
          ))}
        </div>
      )}

      {/* Bottom Sheet */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute bottom-16 left-0 right-0 bg-card border-t border-border rounded-t-2xl p-4 z-20 shadow-lg"
          >
            <button onClick={() => setSelected(null)} className="w-full flex justify-center mb-3">
              <ChevronUp className="w-5 h-5 text-muted-foreground" />
            </button>
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">{selected.name}</h3>
                <p className="text-sm text-muted-foreground">{selected.network} · {selected.type}</p>
              </div>
              <div className={cn("w-3 h-3 rounded-full mt-2", statusColors[selected.status])} />
            </div>
            <div className="grid grid-cols-4 gap-3 mb-4">
              <div className="text-center">
                <Zap className="w-4 h-4 mx-auto text-primary mb-1" />
                <p className="text-sm font-semibold text-foreground">{selected.kw}kW</p>
                <p className="text-[10px] text-muted-foreground">Power</p>
              </div>
              <div className="text-center">
                <span className="text-sm">₹</span>
                <p className="text-sm font-semibold text-foreground">₹{selected.price}/kWh</p>
                <p className="text-[10px] text-muted-foreground">Price</p>
              </div>
              <div className="text-center">
                <Clock className="w-4 h-4 mx-auto text-warning mb-1" />
                <p className="text-sm font-semibold text-foreground">{selected.queue}min</p>
                <p className="text-[10px] text-muted-foreground">Queue</p>
              </div>
              <div className="text-center">
                <Star className="w-4 h-4 mx-auto text-secondary mb-1" />
                <p className="text-sm font-semibold text-foreground">{selected.rating}</p>
                <p className="text-[10px] text-muted-foreground">Rating</p>
              </div>
            </div>
            {isFleet ? (
              <Button variant="ev" className="w-full h-12 text-base rounded-xl flex items-center justify-center gap-2">
                <Truck className="w-4 h-4" /> {t.sendVansHere}
              </Button>
            ) : (
              <Button variant="ev" className="w-full h-12 text-base rounded-xl">
                {t.startCharging}
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ChargerCard = ({ charger, onSelect }: { charger: Charger; onSelect: () => void }) => (
  <button
    onClick={onSelect}
    className="w-full text-left rounded-xl bg-card border border-border p-3 flex items-center gap-3 hover:border-primary/30 transition-all"
  >
    <div className={cn("w-3 h-3 rounded-full shrink-0", statusColors[charger.status])} />
    <div className="flex-1 min-w-0">
      <p className="text-sm font-semibold text-foreground truncate">{charger.name}</p>
      <p className="text-xs text-muted-foreground">{charger.kw}kW · ₹{charger.price}/kWh · {charger.type}</p>
    </div>
    <div className="text-right shrink-0">
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <Star className="w-3 h-3 text-secondary" /> {charger.rating}
      </div>
      {charger.queue > 0 && (
        <p className="text-[10px] text-warning font-medium">{charger.queue}min wait</p>
      )}
    </div>
  </button>
);

export default Chargers;
