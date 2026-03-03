import { useState } from "react";
import { Truck, UserPlus, Sparkles, FileText, AlertCircle, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useUser } from "@/contexts/UserContext";
import { useLang } from "@/contexts/LangContext";
import { getTranslations } from "@/lib/translations";
import { getMockFleetStats, getMockFleetVehicles } from "@/lib/supabase-mock";
import FleetMap from "@/components/fleet/FleetMap";
import type { FleetVehicleMap } from "@/components/fleet/FleetMap";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import AISuggestion from "@/components/home/AISuggestion";

const mockDrivers = ["Ramesh K.", "Suresh P.", "Vijay M.", "Unassigned"];

export default function Fleet() {
  const { isFleet } = useUser();
  const { lang } = useLang();
  const t = getTranslations(lang).fleet;
  const stats = getMockFleetStats();
  const vehicles = getMockFleetVehicles() as FleetVehicleMap[];
  const [assignOpen, setAssignOpen] = useState(false);
  const [bulkAiOpen, setBulkAiOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<FleetVehicleMap | null>(null);
  const [assignDriver, setAssignDriver] = useState("");
  const [assignAddress, setAssignAddress] = useState("");
  const [assignDeadline, setAssignDeadline] = useState("");
  const [driverView, setDriverView] = useState(false);

  if (!isFleet) {
    return (
      <div className="px-4 pt-6 pb-28 max-w-lg mx-auto text-center py-12">
        <Truck className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-lg font-semibold text-foreground mb-2">{t.title}</h2>
        <p className="text-sm text-muted-foreground mb-4">
          {t.switchToFleet}
        </p>
        <Button variant="ev-outline" onClick={() => (window.location.href = "/settings")}>
          {t.openSettings}
        </Button>
      </div>
    );
  }

  const openAssign = (v: FleetVehicleMap) => {
    setSelectedVehicle(v);
    setAssignDriver(v.driver ?? "");
    setAssignAddress("");
    setAssignDeadline("");
    setAssignOpen(true);
  };

  const handleAssignSubmit = () => {
    setAssignOpen(false);
    setSelectedVehicle(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="px-4 pt-4 pb-28 max-w-lg mx-auto space-y-4"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">{t.title}</h1>
        <Button
          variant="ghost"
          size="sm"
          className="text-xs text-muted-foreground"
          onClick={() => setDriverView((d) => !d)}
        >
          {driverView ? t.managerView : t.driverView}
        </Button>
      </div>

      {driverView && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-[10px] text-muted-foreground uppercase font-medium mb-1">{t.yourJob}</p>
          <p className="text-sm font-medium text-foreground">{t.yourJobText}</p>
        </div>
      )}

      {/* Hero map */}
      <div className="rounded-xl overflow-hidden border border-border">
        <FleetMap vehicles={vehicles} onSelect={(v) => setSelectedVehicle(v)} />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-card border border-border p-3 glass-card-dark">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{t.online}</p>
          <p className="text-lg font-bold text-foreground">{stats.online}/{stats.total}</p>
        </div>
        <div className="rounded-xl bg-card border border-border p-3 glass-card-dark">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{t.avgSoc}</p>
          <p className="text-lg font-bold text-primary">{stats.avgSoc}%</p>
        </div>
        <div className="rounded-xl bg-card border border-border p-3 glass-card-dark">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{t.kmToday}</p>
          <p className="text-lg font-bold text-foreground">{stats.kmToday.toLocaleString()}</p>
        </div>
        <div className="rounded-xl bg-card border border-border p-3 glass-card-dark">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> {t.alerts}
          </p>
          <p className="text-lg font-bold text-destructive">{stats.alerts}</p>
        </div>
      </div>

      {/* Bulk AI — Approve All */}
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
        <p className="text-sm font-medium text-foreground mb-2">
          AI: Charge low SOC vehicles at Station A?
        </p>
        <div className="flex gap-2">
          <Button variant="ev" size="sm" onClick={() => setBulkAiOpen(true)}>
            Approve All
          </Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            No thanks
          </Button>
        </div>
      </div>

      {/* Vehicle grid */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">{t.vehicles}</h2>
        <div className="space-y-3">
          {vehicles.map((v) => (
            <div
              key={v.id}
              className="rounded-xl bg-card border border-border p-4 glass-card-dark flex items-center gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground">{v.plate}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 max-w-[80px] h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        v.soc > 50 ? "bg-success" : v.soc > 25 ? "bg-secondary" : "bg-destructive"
                      }`}
                      style={{ width: `${v.soc}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{v.soc}%</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <User className="w-3 h-3" /> {v.driver ?? t.noDriver}
                </p>
                <span
                  className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    v.status === "charging"
                      ? "bg-primary/20 text-primary"
                      : v.status === "low"
                      ? "bg-destructive/20 text-destructive"
                      : "bg-success/20 text-success"
                  }`}
                >
                  {v.status}
                </span>
              </div>
              <Button variant="ev-outline" size="sm" className="shrink-0" onClick={() => openAssign(v)}>
                {t.assignJob}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom actions */}
      <div className="flex flex-wrap gap-2 pt-2">
        <Button variant="ev-outline" className="gap-2">
          <UserPlus className="w-4 h-4" /> {t.newDriver}
        </Button>
        <Button variant="ev-outline" className="gap-2" onClick={() => setBulkAiOpen(true)}>
          <Sparkles className="w-4 h-4" /> {t.bulkChargeAi}
        </Button>
        <Button variant="ev-outline" className="gap-2">
          <FileText className="w-4 h-4" /> {t.reports}
        </Button>
      </div>

      {/* Assign modal */}
      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign job</DialogTitle>
            <DialogDescription>
              {selectedVehicle?.plate} — Set driver and delivery details.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label>Vehicle</Label>
              <p className="text-sm font-medium text-foreground mt-1">{selectedVehicle?.plate}</p>
            </div>
            <div>
              <Label>Driver</Label>
              <Select value={assignDriver} onValueChange={setAssignDriver}>
                <SelectTrigger>
                  <SelectValue placeholder="Select driver" />
                </SelectTrigger>
                <SelectContent>
                  {mockDrivers.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Address</Label>
              <Input
                placeholder="Delivery address"
                value={assignAddress}
                onChange={(e) => setAssignAddress(e.target.value)}
              />
            </div>
            <div>
              <Label>Deadline</Label>
              <Input
                placeholder="e.g. 6:00 PM"
                value={assignDeadline}
                onChange={(e) => setAssignDeadline(e.target.value)}
              />
            </div>
            <Button variant="ev" className="w-full" onClick={handleAssignSubmit}>
              Assign
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk AI modal */}
      <Dialog open={bulkAiOpen} onOpenChange={setBulkAiOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Charge AI</DialogTitle>
            <DialogDescription>
              Charge low SOC vehicles at Station A? 3 vehicles selected.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 pt-2">
            <Button variant="ev" onClick={() => setBulkAiOpen(false)}>
              Approve bulk
            </Button>
            <Button variant="ghost" onClick={() => setBulkAiOpen(false)}>
              No thanks
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
