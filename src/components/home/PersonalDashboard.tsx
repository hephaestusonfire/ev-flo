import { useEffect, useMemo, useState, useCallback } from "react";
import {
  Card,
  DonutChart,
  ProgressBar,
  Flex,
  Grid,
  Metric,
  Text,
} from "@tremor/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
  Dropdown,
  DropdownItem,
  DropdownHeader,
  Spinner,
} from "flowbite-react";
import {
  Battery,
  MapPin,
  Route,
  Wrench,
  ChevronDown,
  Map,
  IndianRupee,
  Gauge,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import ChargerMap from "@/components/chargers/ChargerMap";
import {
  usePersonalVehicle,
  usePersonalChargers,
  useRecentTrips,
  PERSONAL_STATS,
  type PersonalVehicle,
  type NearbyCharger,
  type RecentTrip,
} from "@/lib/personal-dashboard";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const MUMBAI: [number, number] = [19.076, 72.8777];

export default function PersonalDashboard() {
  const navigate = useNavigate();
  const [coords, setCoords] = useState({ lat: 19.076, lng: 72.8777 });
  const { vehicle, isLoading: vehicleLoading } = usePersonalVehicle();
  const { chargers, isLoading: chargersLoading } = usePersonalChargers(
    coords.lat,
    coords.lng
  );
  const { trips } = useRecentTrips();
  const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [selectedCharger, setSelectedCharger] = useState<NearbyCharger | null>(
    null
  );
  const [sortBy, setSortBy] = useState<"date" | "cost">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterDistance, setFilterDistance] = useState<string>("Any");
  const [filterPower, setFilterPower] = useState<string>("Any");

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setCoords({ lat: p.coords.latitude, lng: p.coords.longitude });
      },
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
          Math.sqrt(
            Math.pow(c.lat - coords.lat, 2) + Math.pow(c.lng - coords.lng, 2)
          ) * 111
        ),
    }));
  }, [chargers, coords.lat, coords.lng]);

  const filteredChargers = useMemo(() => {
    let list = [...chargersWithDistance];
    if (filterDistance !== "Any") {
      const max = filterDistance === "< 2 km" ? 2 : 5;
      list = list.filter((c) => c.distance! <= max);
    }
    if (filterPower !== "Any") {
      const minKw = filterPower === "7+ kW" ? 7 : filterPower === "22+ kW" ? 22 : 50;
      list = list.filter((c) => c.kw >= minKw);
    }
    return list;
  }, [chargersWithDistance, filterDistance, filterPower]);

  const sortedTrips = useMemo(() => {
    const arr = [...trips];
    arr.sort((a, b) => {
      const cmp =
        sortBy === "date"
          ? new Date(b.date).getTime() - new Date(a.date).getTime()
          : b.cost - a.cost;
      return sortDir === "asc" ? -cmp : cmp;
    });
    return arr;
  }, [trips, sortBy, sortDir]);

  const handleNavigateCharger = useCallback((charger: NearbyCharger) => {
    setSelectedCharger(charger);
    toast.success(`Navigate to ${charger.name}`, { duration: 2000 });
  }, []);

  const donutData = useMemo(
    () => [
      { name: "SOC", value: vehicle.soc },
      { name: "Empty", value: 100 - vehicle.soc },
    ],
    [vehicle.soc]
  );

  return (
    <div className="px-4 lg:px-8 pt-6 pb-28 max-w-lg mx-auto space-y-6">
      {/* 1. Hero Vehicle Card */}
      <section>
        {vehicleLoading ? (
          <Card className="rounded-xl border border-border !bg-card !text-foreground shadow-sm glass-card-dark">
            <div className="flex items-center gap-4">
              <div className="w-28 h-28 rounded-full animate-pulse bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-24 animate-pulse bg-muted rounded" />
                <div className="h-8 w-16 animate-pulse bg-muted rounded" />
                <div className="h-3 w-20 animate-pulse bg-muted rounded" />
                <div className="h-2 w-full animate-pulse bg-muted rounded" />
              </div>
            </div>
            <div className="h-4 w-32 animate-pulse bg-muted rounded mt-3" />
          </Card>
        ) : (
          <Card
            className="rounded-xl border border-border !bg-card !text-foreground shadow-sm glass-card-dark cursor-pointer hover:bg-muted/20 transition-colors"
            onClick={() => setVehicleModalOpen(true)}
          >
            <Flex justifyContent="between" alignItems="start" className="gap-4 flex-wrap">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="ev-donut-glow ev-donut-wrap relative w-28 h-28 shrink-0">
                  <DonutChart
                    data={donutData}
                    variant="donut"
                    valueFormatter={(v) => `${v}%`}
                    className="w-full h-full"
                    colors={["emerald", "gray"]}
                    showLabel={false}
                  />
                  <span
                    className="absolute inset-0 flex items-center justify-center text-lg font-bold text-foreground pointer-events-none"
                    aria-hidden
                  >
                    {vehicle.soc}%
                  </span>
                </div>
                <div className="min-w-0">
                  <Text className="text-xs !text-muted-foreground">State of charge</Text>
                  <Metric className="text-3xl !text-foreground">{vehicle.soc}%</Metric>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {vehicle.rangeKm} km range
                  </p>
                  <ProgressBar
                    value={Math.min(100, (vehicle.rangeKm / 350) * 100)}
                    className="mt-2 [&_.flex]:!bg-primary/20 [&_.flex>div]:!bg-primary"
                    color="emerald"
                  />
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span
                  className={cn(
                    "text-xs font-medium px-2 py-1 rounded-full",
                    vehicle.soc >= 50
                      ? "bg-success/20 text-success"
                      : "bg-warning/20 text-warning"
                  )}
                >
                  {vehicle.status}
                </span>
                {vehicle.chargeTimeEstMinutes != null && (
                  <span className="text-[10px] text-muted-foreground">
                    ~{vehicle.chargeTimeEstMinutes} min to full
                  </span>
                )}
              </div>
            </Flex>
            <p className="text-sm text-muted-foreground mt-2">{vehicle.model}</p>
          </Card>
        )}
      </section>

      {/* 2. Nearby Chargers Map */}
      <section className="rounded-xl border border-border bg-card overflow-hidden shadow-sm glass-card-dark">
        <div className="px-4 py-2 border-b border-border flex items-center justify-between flex-wrap gap-2">
          <span className="text-sm font-semibold text-foreground flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            Nearby chargers
          </span>
          <div className="flex items-center gap-2">
            <Dropdown
              label={
                <span className="inline-flex items-center gap-1">
                  {filterDistance} <ChevronDown className="w-3 h-3" />
                </span>
              }
              dismissOnClick={false}
              className="!bg-card !border-border"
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
                <span className="inline-flex items-center gap-1">
                  {filterPower} <ChevronDown className="w-3 h-3" />
                </span>
              }
              dismissOnClick={false}
              className="!bg-card !border-border"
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
          </div>
        </div>
        <div className="h-80 w-full">
          {chargersLoading ? (
            <div className="w-full h-full flex items-center justify-center bg-muted/30">
              <Spinner size="lg" />
            </div>
          ) : (
            <ChargerMap
              chargers={filteredChargers}
              center={MUMBAI}
              onSelect={(c) => handleNavigateCharger(c)}
            />
          )}
        </div>
        {selectedCharger && (
          <div className="px-4 py-2 border-t border-border bg-muted/20 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-sm text-foreground truncate">{selectedCharger.name}</span>
            <Button
              size="sm"
              variant="ev"
              onClick={() => {
                toast.success("Opening in maps…");
                setSelectedCharger(null);
              }}
            >
              Navigate
            </Button>
          </div>
        )}
      </section>

      {/* 3. Recent Trips Table */}
      <section className="rounded-xl border border-border bg-card overflow-hidden shadow-sm glass-card-dark">
        <div className="px-4 py-2 border-b border-border">
          <span className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Route className="w-4 h-4 text-primary" />
            Recent trips
          </span>
        </div>
        <div className="overflow-x-auto">
          <Table className="w-full text-sm text-foreground [&_th]:bg-muted/50 [&_th]:text-foreground [&_th]:border-border [&_td]:border-border [&_tr]:border-border">
            <TableHead>
              <TableHeadCell
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => {
                  setSortBy("date");
                  setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                }}
              >
                Date
              </TableHeadCell>
              <TableHeadCell>Distance</TableHeadCell>
              <TableHeadCell
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => {
                  setSortBy("cost");
                  setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                }}
              >
                Cost
              </TableHeadCell>
              <TableHeadCell>Efficiency</TableHeadCell>
              <TableHeadCell>Actions</TableHeadCell>
            </TableHead>
            <TableBody>
              {sortedTrips.map((t) => (
                <TableRow key={t.id} className="hover:bg-muted/30">
                  <TableCell className="text-muted-foreground">
                    {new Date(t.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{t.distance} km</TableCell>
                  <TableCell>₹{t.cost}</TableCell>
                  <TableCell>{t.efficiency} km/kWh</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => {
                        toast.success("View map");
                        navigate("/trips");
                      }}
                    >
                      <Map className="w-3 h-3 mr-1" />
                      View Map
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* 4. Quick Stats Row — Tremor 3-col */}
      <Grid numItems={3} className="gap-3">
        <Card className="rounded-xl border border-border !bg-card !text-foreground shadow-sm glass-card-dark">
          <Flex alignItems="center" className="gap-2">
            <IndianRupee className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0">
              <Text className="text-xs !text-muted-foreground">Total saved</Text>
              <Metric className="text-lg !text-foreground">
                ₹{(PERSONAL_STATS.totalSaved / 1000).toFixed(0)}k
              </Metric>
            </div>
          </Flex>
        </Card>
        <Card className="rounded-xl border border-border !bg-card !text-foreground shadow-sm glass-card-dark">
          <Flex alignItems="center" className="gap-2">
            <Gauge className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0">
              <Text className="text-xs !text-muted-foreground">Avg efficiency</Text>
              <Metric className="text-lg !text-foreground">
                {PERSONAL_STATS.avgEfficiency} km/kWh
              </Metric>
            </div>
          </Flex>
        </Card>
        <Card className="rounded-xl border border-border !bg-card !text-foreground shadow-sm glass-card-dark">
          <Flex alignItems="center" className="gap-2">
            <Calendar className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0">
              <Text className="text-xs !text-muted-foreground">Lifetime km</Text>
              <Metric className="text-lg !text-foreground">
                {PERSONAL_STATS.lifetimeKm.toLocaleString()}
              </Metric>
            </div>
          </Flex>
        </Card>
      </Grid>

      {/* 5. Actions Footer — fixed bottom on mobile */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 max-w-lg mx-auto lg:relative lg:max-w-none lg:mt-4">
        <div className="flex gap-2 p-4 bg-background/95 backdrop-blur border-t border-border lg:border lg:rounded-xl lg:bg-card">
          <Button
            variant="ev"
            className="flex-1 gap-2"
            onClick={() => toast.success("Start trip")}
          >
            <Route className="w-4 h-4" />
            Start Trip
          </Button>
          <Button
            variant="ev-outline"
            className="flex-1 gap-2"
            onClick={() => navigate("/chargers")}
          >
            <MapPin className="w-4 h-4" />
            Find Charger
          </Button>
          <Button
            variant="ev-outline"
            className="flex-1 gap-2"
            onClick={() => toast.success("Maintenance check")}
          >
            <Wrench className="w-4 h-4" />
            Maintenance
          </Button>
        </div>
      </footer>

      {/* Vehicle details modal */}
      <Dialog open={vehicleModalOpen} onOpenChange={setVehicleModalOpen}>
        <DialogContent className="bg-card border-border text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Battery className="w-5 h-5 text-primary" />
              {vehicle.model}
            </DialogTitle>
          </DialogHeader>
          <VehicleDetailsModalBody vehicle={vehicle} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VehicleDetailsModalBody({ vehicle }: { vehicle: PersonalVehicle }) {
  return (
    <div className="space-y-4 text-sm">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-muted-foreground">State of charge</p>
          <p className="font-semibold text-foreground">{vehicle.soc}%</p>
        </div>
        <div>
          <p className="text-muted-foreground">Range</p>
          <p className="font-semibold text-foreground">{vehicle.rangeKm} km</p>
        </div>
        <div>
          <p className="text-muted-foreground">Status</p>
          <p className="font-semibold text-foreground">{vehicle.status}</p>
        </div>
        {vehicle.chargeTimeEstMinutes != null && (
          <div>
            <p className="text-muted-foreground">Est. charge time</p>
            <p className="font-semibold text-foreground">~{vehicle.chargeTimeEstMinutes} min</p>
          </div>
        )}
      </div>
    </div>
  );
}
