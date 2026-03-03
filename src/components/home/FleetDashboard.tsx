import { useMemo, useState, useCallback } from "react";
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
  Button as FlowbiteButton,
  Spinner,
  Badge,
} from "flowbite-react";
import {
  Search,
  Truck,
  Clock,
  Zap,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Pencil,
  Trash2,
  Loader2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/ThemeToggle";
import LangToggle from "@/components/LangToggle";
import { toast } from "sonner";
import FleetMap from "@/components/fleet/FleetMap";
import type { FleetVehicleMap } from "@/components/fleet/FleetMap";
import {
  useFleetRealtime,
  useFleetMetrics,
  type FleetRealtimeVehicle,
} from "@/lib/fleet-realtime";
import { cn } from "@/lib/utils";

const MUMBAI_CENTER: [number, number] = [19.076, 72.8777];

function toMapVehicle(v: FleetRealtimeVehicle): FleetVehicleMap {
  return {
    id: v.id,
    plate: v.plate,
    soc: v.soc,
    driver: v.driver,
    status:
      v.status === "Charging"
        ? "charging"
        : v.status === "Low"
          ? "low"
          : "available",
    lat: v.lat,
    lng: v.lng,
  };
}

function socBadgeClass(soc: number): string {
  if (soc >= 70) return "bg-success/20 text-success";
  if (soc >= 30) return "bg-warning/20 text-warning";
  return "bg-destructive/20 text-destructive";
}

export default function FleetDashboard() {
  const { vehicles, isLoading, error } = useFleetRealtime();
  const metrics = useFleetMetrics(vehicles);
  const [search, setSearch] = useState("");
  const [dateValue, setDateValue] = useState(() => new Date().toISOString().slice(0, 10));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<FleetRealtimeVehicle | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkLoading, setBulkLoading] = useState(false);
  const [sortKey, setSortKey] = useState<"plate" | "soc" | "driver" | "status">("plate");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const mapVehicles = useMemo(() => vehicles.map(toMapVehicle), [vehicles]);

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    if (!s) return vehicles;
    return vehicles.filter(
      (v) =>
        v.plate.toLowerCase().includes(s) ||
        (v.driver?.toLowerCase().includes(s) ?? false) ||
        v.status.toLowerCase().includes(s)
    );
  }, [vehicles, search]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "plate") cmp = a.plate.localeCompare(b.plate);
      else if (sortKey === "soc") cmp = a.soc - b.soc;
      else if (sortKey === "driver") cmp = (a.driver ?? "").localeCompare(b.driver ?? "");
      else cmp = a.status.localeCompare(b.status);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [filtered, sortKey, sortDir]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const mockBulk = useCallback(async (action: string) => {
    setBulkLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setBulkLoading(false);
    toast.success(`POST /api/fleet/bulk-verify — ${action} completed`);
    setDrawerOpen(false);
  }, []);

  const donutData = useMemo(() => {
    const avg = Math.round(metrics.avgSoc);
    return [
      { name: "SOC", value: avg },
      { name: "Empty", value: 100 - avg },
    ];
  }, [metrics.avgSoc]);

  if (error) {
    toast.error("Failed to load fleet data");
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-32">
      <div className="px-4 lg:px-8 pt-4 max-w-6xl mx-auto space-y-4">
        {/* Header: Title + Theme + Lang (same as Personal) */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h1 className="text-xl font-bold text-foreground">EVFlow Fleet</h1>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">
              Fleet
            </span>
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search plate, driver, status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          <div className="w-full sm:w-48">
            <input
              type="date"
              value={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
              className="w-full rounded-xl border border-border bg-card text-foreground text-sm py-2.5 px-3"
            />
          </div>
          <FlowbiteButton
            color="light"
            className="shrink-0 border border-border"
            onClick={() => setDrawerOpen(true)}
          >
                  Bulk actions
            <ChevronRight className="ml-1 w-4 h-4" />
          </FlowbiteButton>
        </div>

        {/* Metrics Grid — Tremor 2x2, theme-aware */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="rounded-xl border border-border !bg-card !text-foreground shadow-sm glass-card-dark">
                <div className="h-20 animate-pulse bg-muted rounded-lg" />
              </Card>
            ))}
          </div>
        ) : (
          <Grid numItems={2} numItemsLg={4} className="gap-3">
            <Card className="rounded-xl border border-border !bg-card !text-foreground shadow-sm glass-card-dark">
              <Flex justifyContent="between" alignItems="center">
                <div>
                  <Text className="text-xs !text-muted-foreground">Avg SOC</Text>
                  <Metric className="text-2xl !text-foreground">{metrics.avgSoc}%</Metric>
                </div>
                <div className="ev-donut-glow ev-donut-wrap relative w-20 h-20">
                  <DonutChart
                    data={donutData}
                    variant="donut"
                    valueFormatter={(v) => `${v}%`}
                    className="w-full h-full"
                    colors={["emerald", "gray"]}
                    showLabel={false}
                  />
                  <span
                    className="absolute inset-0 flex items-center justify-center text-sm font-bold text-foreground pointer-events-none"
                    aria-hidden
                  >
                    {Math.round(metrics.avgSoc)}%
                  </span>
                </div>
              </Flex>
            </Card>
            <Card className="rounded-xl border border-border !bg-card !text-foreground shadow-sm glass-card-dark">
              <Text className="text-xs !text-muted-foreground">₹ Saved</Text>
              <Metric className="text-2xl !text-foreground">₹{(metrics.saved / 1000).toFixed(0)}k</Metric>
              <Flex className="mt-1">
                <Text className="!text-success text-xs font-medium">+12%</Text>
                <Text className="!text-muted-foreground text-xs ml-1">vs last month</Text>
              </Flex>
            </Card>
            <Card className="rounded-xl border border-border !bg-card !text-foreground shadow-sm glass-card-dark">
              <Text className="text-xs !text-muted-foreground">Active Vehicles</Text>
              <Metric className="text-2xl !text-foreground">
                {metrics.active}/{metrics.total}
              </Metric>
              <ProgressBar
                value={metrics.total ? (metrics.active / metrics.total) * 100 : 0}
                className="mt-2 [&_.flex]:!bg-primary/20 [&_.flex>div]:!bg-primary"
                color="emerald"
              />
            </Card>
            <Card className="rounded-xl border border-border !bg-card !text-foreground shadow-sm glass-card-dark">
              <Flex alignItems="center" className="gap-2">
                <Clock className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Text className="text-xs !text-muted-foreground">Queue Wait</Text>
                  <Metric className="text-2xl !text-foreground">{metrics.queueWaitMins} min</Metric>
                </div>
              </Flex>
            </Card>
          </Grid>
        )}

        {/* Live Map */}
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm glass-card-dark">
          <div className="px-4 py-2 border-b border-border flex items-center gap-2">
            <Truck className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">Live map</span>
            <span className="text-xs text-muted-foreground">Mumbai · SOC-coded</span>
          </div>
          <div className="h-96 w-full">
            {isLoading ? (
              <div className="w-full h-full flex items-center justify-center bg-muted/30">
                <Spinner size="lg" />
              </div>
            ) : (
              <FleetMap
                vehicles={mapVehicles}
                center={MUMBAI_CENTER}
                onSelect={(v) =>
                  setSelectedVehicle(vehicles.find((v2) => v2.id === v.id) ?? null)
                }
              />
            )}
          </div>
          {selectedVehicle && (
            <div className="px-4 py-2 border-t border-border bg-muted/20 text-sm flex flex-wrap items-center gap-2">
              <span className="font-mono font-medium">{selectedVehicle.plate}</span>
              <span className="text-muted-foreground">{selectedVehicle.driver ?? "—"}</span>
              <Badge color={selectedVehicle.soc >= 70 ? "success" : selectedVehicle.soc >= 30 ? "warning" : "failure"}>
                {selectedVehicle.status}
              </Badge>
              <Button variant="ghost" size="sm" onClick={() => setSelectedVehicle(null)}>
                Close
              </Button>
            </div>
          )}
        </div>

        {/* Vehicle Table — Flowbite */}
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm glass-card-dark">
          <div className="px-4 py-2 border-b border-border flex items-center justify-between flex-wrap gap-2">
            <span className="text-sm font-semibold text-foreground">Vehicles</span>
            <span className="text-xs text-muted-foreground">
              {sorted.length} of {vehicles.length}
            </span>
          </div>
          <div className="overflow-x-auto">
            <Table className="w-full text-sm text-foreground [&_th]:bg-muted/50 [&_th]:text-foreground [&_th]:border-border [&_td]:border-border [&_tr]:border-border">
              <TableHead>
                <TableHeadCell
                  className="cursor-pointer hover:bg-muted/50 !text-foreground !border-border"
                  onClick={() => {
                    setSortKey("plate");
                    setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                  }}
                >
                  Plate
                </TableHeadCell>
                <TableHeadCell
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => {
                    setSortKey("soc");
                    setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                  }}
                >
                  SOC
                </TableHeadCell>
                <TableHeadCell
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => {
                    setSortKey("driver");
                    setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                  }}
                >
                  Driver
                </TableHeadCell>
                <TableHeadCell
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => {
                    setSortKey("status");
                    setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                  }}
                >
                  Status
                </TableHeadCell>
                <TableHeadCell>Actions</TableHeadCell>
              </TableHead>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <Spinner />
                    </TableCell>
                  </TableRow>
                ) : (
                  sorted.map((v) => (
                    <TableRow key={v.id} className="hover:bg-muted/30">
                      <TableCell className="font-mono font-medium">{v.plate}</TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex px-2 py-0.5 rounded-full text-xs font-medium",
                            socBadgeClass(v.soc)
                          )}
                        >
                          {v.soc}%
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {v.driver ?? "—"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          color={
                            v.status === "Charging"
                              ? "info"
                              : v.status === "Low"
                                ? "failure"
                                : "success"
                          }
                        >
                          {v.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => toast.info("Edit: " + v.plate)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => toast.info("Delete: " + v.plate)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => toast.info("Charge: " + v.plate)}
                          >
                            <Zap className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* Bulk sidebar — custom panel (no Flowbite Drawer) */}
      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50"
            aria-hidden
            onClick={closeDrawer}
          />
          <div
            className="fixed inset-y-0 right-0 z-50 w-full max-w-sm flex flex-col bg-card border-l border-border shadow-xl animate-in slide-in-from-right duration-200"
            role="dialog"
            aria-label="Bulk actions"
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground">Bulk actions</h3>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={closeDrawer}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <Button
                variant="default"
                className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                disabled={bulkLoading || selectedIds.size === 0}
                onClick={() => mockBulk("Charge Selected")}
              >
                {bulkLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Charge Selected
              </Button>
              <Button
                variant="outline"
                className="w-full gap-2"
                disabled={bulkLoading}
                onClick={() => mockBulk("Verify Bulk")}
              >
                {bulkLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Verify Bulk
              </Button>
              <Button
                variant="outline"
                className="w-full gap-2"
                disabled={bulkLoading}
                onClick={() => mockBulk("Alerts")}
              >
                {bulkLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <AlertCircle className="w-4 h-4" />}
                Alerts
              </Button>
              <p className="text-xs text-muted-foreground">
                Selected: {selectedIds.size} vehicle(s). Mock POST /api/fleet/bulk-verify.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
