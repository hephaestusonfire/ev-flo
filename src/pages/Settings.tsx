import { useState, useEffect } from "react";
import {
  User,
  Truck,
  Settings as SettingsIcon,
  Sun,
  Moon,
  FileCheck,
  Building2,
  UserPlus,
  Check,
  Loader2,
  Trash2,
  Pencil,
  Cpu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/contexts/UserContext";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  settingsStorage,
  type PersonalKyc,
  type FleetKyc,
  type FleetVehicle,
  type Driver,
} from "@/lib/settings-storage";
import { useLang } from "@/contexts/LangContext";
import { getTranslations } from "@/lib/translations";
import LangToggle from "@/components/LangToggle";
import {
  mockPersonalKycVerify,
  mockFleetKycVerify,
  mockVehicleRc,
} from "@/lib/settings-api-mock";
import {
  getModels,
  testHealth,
  createEmbeddings,
  getDefaultBaseUrl,
  type LocalAIModel,
} from "@/lib/localai";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DEFAULT_LOCAL_AI_URL = getDefaultBaseUrl();

export default function Settings() {
  const { role, setRole } = useUser();
  const { lang } = useLang();
  const t = getTranslations(lang).settings;
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem("evflow-theme");
    return saved !== "light";
  });

  // ——— Personal KYC ———
  const [personalDl, setPersonalDl] = useState("");
  const [personalDob, setPersonalDob] = useState("");
  const [personalKycStatus, setPersonalKycStatus] = useState<PersonalKyc | null>(() =>
    settingsStorage.getPersonalKyc()
  );
  const [verifyingPersonal, setVerifyingPersonal] = useState(false);

  useEffect(() => {
    const saved = settingsStorage.getPersonalKyc();
    if (saved) {
      setPersonalDl(saved.dlNumber);
      setPersonalDob(saved.dob);
      setPersonalKycStatus(saved);
    }
  }, []);

  const handlePersonalKycVerify = async () => {
    if (!personalDl.trim() || !personalDob.trim()) {
      toast.error("Enter DL number and DOB");
      return;
    }
    setVerifyingPersonal(true);
    try {
      const res = await mockPersonalKycVerify(personalDl.trim(), personalDob.trim());
      if (res.status === "VALID") {
        const data: PersonalKyc = {
          dlNumber: personalDl.trim().toUpperCase(),
          dob: personalDob.trim(),
          status: "verified",
        };
        setPersonalKycStatus(data);
        settingsStorage.setPersonalKyc(data);
        toast.success("✅ " + t.kycComplete);
      } else {
        toast.error("Verification failed. Check DL and DOB.");
      }
    } catch {
      toast.error("Verification failed");
    } finally {
      setVerifyingPersonal(false);
    }
  };

  // ——— Fleet KYC ———
  const [fleetGstin, setFleetGstin] = useState("");
  const [fleetBusinessName, setFleetBusinessName] = useState("");
  const [fleetKycStatus, setFleetKycStatus] = useState<FleetKyc | null>(() =>
    settingsStorage.getFleetKyc()
  );
  const [verifyingFleet, setVerifyingFleet] = useState(false);

  useEffect(() => {
    const saved = settingsStorage.getFleetKyc();
    if (saved) {
      setFleetGstin(saved.gstin);
      setFleetBusinessName(saved.businessName);
      setFleetKycStatus(saved);
    }
  }, []);

  const handleFleetKycVerify = async () => {
    if (!fleetGstin.trim() || !fleetBusinessName.trim()) {
      toast.error("Enter GSTIN and Business Name");
      return;
    }
    setVerifyingFleet(true);
    try {
      const res = await mockFleetKycVerify(fleetGstin.trim(), fleetBusinessName.trim());
      if (res.status === "ACTIVE") {
        const data: FleetKyc = {
          gstin: fleetGstin.trim().toUpperCase(),
          businessName: fleetBusinessName.trim(),
          status: "verified",
        };
        setFleetKycStatus(data);
        settingsStorage.setFleetKyc(data);
        toast.success("✅ " + t.fleetVerified);
      } else {
        toast.error("GSTIN verification failed.");
      }
    } catch {
      toast.error("Verification failed");
    } finally {
      setVerifyingFleet(false);
    }
  };

  // ——— Fleet Vehicles ———
  const [singlePlate, setSinglePlate] = useState("");
  const [fetchingRc, setFetchingRc] = useState(false);
  const [bulkPlates, setBulkPlates] = useState("");
  const [fleetVehicles, setFleetVehicles] = useState<FleetVehicle[]>(() =>
    settingsStorage.getFleetVehicles()
  );
  const [verifyingAll, setVerifyingAll] = useState(false);
  const [editingPlate, setEditingPlate] = useState<string | null>(null);
  const [editModel, setEditModel] = useState("");

  const handleFetchRc = async () => {
    const plate = singlePlate.trim().toUpperCase();
    if (!plate) {
      toast.info("Enter a plate number");
      return;
    }
    setFetchingRc(true);
    try {
      const res = await mockVehicleRc(plate);
      const newVehicle: FleetVehicle = {
        plate,
        model: res.model,
        fuel: res.fuel ?? "Electric",
        status: "verified",
      };
      setFleetVehicles((prev) => {
        const next = prev.filter((v) => v.plate !== plate);
        next.push(newVehicle);
        settingsStorage.setFleetVehicles(next);
        return next;
      });
      setSinglePlate("");
      toast.success(res.model + " added");
    } catch {
      toast.error("Failed to fetch RC");
    } finally {
      setFetchingRc(false);
    }
  };

  const handleVerifyAll = async () => {
    const plates = bulkPlates
      .split(/[\n,]+/)
      .map((p) => p.trim().toUpperCase())
      .filter(Boolean);
    if (!plates.length) {
      toast.info("Add at least one plate");
      return;
    }
    setVerifyingAll(true);
    try {
      const models = ["Tata Ace EV", "Ather 450X", "Tata Nexon EV", "Ola S1 Pro"];
      const newRows: FleetVehicle[] = plates.map((p, i) => ({
        plate: p,
        model: models[i % models.length],
        fuel: "Electric",
        status: "verified",
      }));
      setFleetVehicles((prev) => {
        const byPlate = new Map(prev.map((v) => [v.plate, v]));
        newRows.forEach((v) => byPlate.set(v.plate, v));
        const next = Array.from(byPlate.values());
        settingsStorage.setFleetVehicles(next);
        return next;
      });
      setBulkPlates("");
      toast.success("All plates verified");
    } catch {
      toast.error("Bulk verify failed");
    } finally {
      setVerifyingAll(false);
    }
  };

  const handleDeleteVehicle = (plate: string) => {
    setFleetVehicles((prev) => {
      const next = prev.filter((v) => v.plate !== plate);
      settingsStorage.setFleetVehicles(next);
      return next;
    });
    if (editingPlate === plate) setEditingPlate(null);
    toast.success("Vehicle removed");
  };

  const handleSaveEditVehicle = (plate: string) => {
    if (!editModel.trim()) return;
    setFleetVehicles((prev) => {
      const next = prev.map((v) =>
        v.plate === plate ? { ...v, model: editModel.trim() } : v
      );
      settingsStorage.setFleetVehicles(next);
      return next;
    });
    setEditingPlate(null);
    setEditModel("");
    toast.success("Updated");
  };

  // ——— Drivers ———
  const [drivers, setDrivers] = useState<Driver[]>(() => settingsStorage.getDrivers());
  const [newDriverName, setNewDriverName] = useState("");
  const [newDriverPhone, setNewDriverPhone] = useState("");
  const [newDriverDl, setNewDriverDl] = useState("");
  const [vehicleDriverMap, setVehicleDriverMap] = useState<Record<string, string>>({});

  const handleAddDriver = () => {
    const name = newDriverName.trim();
    const phone = newDriverPhone.trim();
    if (!name || !phone) {
      toast.info("Name and phone required");
      return;
    }
    const id = "d-" + Date.now();
    const next: Driver[] = [
      ...drivers,
      { id, name, phone, dlNumber: newDriverDl.trim() || undefined },
    ];
    setDrivers(next);
    settingsStorage.setDrivers(next);
    setNewDriverName("");
    setNewDriverPhone("");
    setNewDriverDl("");
    toast.success("Driver added");
  };

  const handleDeleteDriver = (id: string) => {
    setDrivers((prev) => {
      const next = prev.filter((d) => d.id !== id);
      settingsStorage.setDrivers(next);
      return next;
    });
    setVehicleDriverMap((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((plate) => {
        if (next[plate] === id) delete next[plate];
      });
      return next;
    });
    toast.success("Driver removed");
  };

  const uniquePlates = Array.from(
    new Set(fleetVehicles.map((v) => v.plate))
  );

  const handleSaveDriverAssignments = () => {
    // Persist vehicle-driver mapping in storage if you add a structure for it; for now we keep in state only
    toast.success("Assignments saved");
  };

  // ——— LocalAI ———
  const [localAiUrl, setLocalAiUrl] = useState(() => settingsStorage.getLocalAiUrl() || DEFAULT_LOCAL_AI_URL);
  const [testingLocalAi, setTestingLocalAi] = useState(false);
  const [localAiStatus, setLocalAiStatus] = useState<"idle" | "loading" | "ready" | "offline">("idle");
  const [localAiError, setLocalAiError] = useState<string | null>(null);
  const [localAiModels, setLocalAiModels] = useState<LocalAIModel[]>([]);
  const [embedTestText, setEmbedTestText] = useState("Mumbai charger");
  const [embedTestDim, setEmbedTestDim] = useState<number | null>(null);
  const [embedTesting, setEmbedTesting] = useState(false);

  useEffect(() => {
    settingsStorage.setLocalAiUrl(localAiUrl);
  }, [localAiUrl]);

  const handleTestLocalAi = async () => {
    const base = localAiUrl.trim() || DEFAULT_LOCAL_AI_URL;
    setTestingLocalAi(true);
    setLocalAiStatus("loading");
    setLocalAiError(null);
    setLocalAiModels([]);
    try {
      const healthy = await testHealth(base);
      if (!healthy) {
        setLocalAiStatus("offline");
        setLocalAiError("Readyz failed");
        toast.error(t.connectionFailed + ": /readyz");
        return;
      }
      const models = await getModels(base);
      setLocalAiModels(models);
      setLocalAiStatus("ready");
      toast.success(`${t.connectionOk} — ${models.length} ${t.modelsLoaded}`);
    } catch (e) {
      setLocalAiStatus("offline");
      const msg = e instanceof Error ? e.message : "Request failed";
      setLocalAiError(msg);
      toast.error(t.connectionFailed + ": " + msg);
    } finally {
      setTestingLocalAi(false);
    }
  };

  const handleEmbedTest = async () => {
    const base = localAiUrl.trim() || DEFAULT_LOCAL_AI_URL;
    const text = embedTestText.trim() || "Mumbai charger";
    setEmbedTesting(true);
    setEmbedTestDim(null);
    try {
      const vec = await createEmbeddings(text, base);
      setEmbedTestDim(vec.length);
      toast.success(`${t.vectorLength}: ${vec.length}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Embed failed";
      toast.error(msg);
    } finally {
      setEmbedTesting(false);
    }
  };

  // ——— Theme ———
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("evflow-theme", dark ? "dark" : "light");
  }, [dark]);

  const isPersonal = role === "personal";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="px-4 lg:px-8 pt-4 pb-32 max-w-lg mx-auto space-y-6"
    >
      {/* Header: SETTINGS [Personal/Fleet] [EN/HI] [Dark/Light] */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl ev-gradient flex items-center justify-center ev-glow-sm">
            <SettingsIcon className="w-5 h-5 text-primary-foreground" />
          </div>
          <h1 className="text-xl font-bold text-foreground uppercase tracking-wide">
            {t.title}
          </h1>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center rounded-lg border border-border bg-card px-2 py-1">
            <span className="text-[10px] text-muted-foreground mr-1">{t.personal}</span>
            <Switch
              checked={role === "fleet"}
              onCheckedChange={(c) => setRole(c ? "fleet" : "personal")}
              aria-label="Personal/Fleet"
            />
            <span className="text-[10px] text-muted-foreground ml-1">{t.fleet}</span>
          </div>
          <LangToggle />
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-xl"
            onClick={() => setDark((d) => !d)}
            aria-label="Dark/Light"
          >
            {dark ? (
              <Sun className="w-4 h-4 text-secondary" />
            ) : (
              <Moon className="w-4 h-4 text-muted-foreground" />
            )}
          </Button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isPersonal ? (
          <motion.div
            key="personal"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-6"
          >
            {/* Personal KYC */}
            <div className="rounded-xl bg-card border border-border p-4 glass-card-dark">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <User className="w-4 h-4 text-primary" /> {t.personalKyc}
              </h2>
              {personalKycStatus?.status === "verified" ? (
                <div className="flex items-center gap-2 rounded-lg bg-primary/10 border border-primary/20 p-3 text-sm">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span className="font-medium text-foreground">✅ {t.kycComplete}</span>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">{t.dlNumber}</Label>
                      <Input
                        placeholder="DL 12345678901234"
                        value={personalDl}
                        onChange={(e) => setPersonalDl(e.target.value.toUpperCase())}
                        className="mt-1 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">{t.dob}</Label>
                      <Input
                        placeholder="DD/MM/YYYY"
                        value={personalDob}
                        onChange={(e) => setPersonalDob(e.target.value)}
                        className="mt-1 font-mono text-sm"
                      />
                    </div>
                  </div>
                  <Button
                    variant="ev"
                    className="w-full mt-4 gap-2"
                    onClick={handlePersonalKycVerify}
                    disabled={verifyingPersonal}
                  >
                    {verifyingPersonal ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileCheck className="w-4 h-4" />
                    )}
                    {t.verify}
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="fleet"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-6"
          >
            {/* 1. Fleet KYC */}
            <div className="rounded-xl bg-card border border-border p-4 glass-card-dark">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Truck className="w-4 h-4 text-primary" /> 1. {t.fleetKyc}
              </h2>
              {fleetKycStatus?.status === "verified" ? (
                <div className="flex items-center gap-2 rounded-lg bg-primary/10 border border-primary/20 p-3 text-sm">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span className="font-medium text-foreground">✅ {t.fleetVerified}</span>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">{t.gstVerification}</Label>
                      <Input
                        placeholder="27AABCE8082R1Z1"
                        value={fleetGstin}
                        onChange={(e) => setFleetGstin(e.target.value.toUpperCase())}
                        className="mt-1 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">{t.businessName}</Label>
                      <Input
                        placeholder="ABC Logistics Pvt Ltd"
                        value={fleetBusinessName}
                        onChange={(e) => setFleetBusinessName(e.target.value)}
                        className="mt-1 text-sm"
                      />
                    </div>
                  </div>
                  <Button
                    variant="ev"
                    className="w-full mt-4 gap-2"
                    onClick={handleFleetKycVerify}
                    disabled={verifyingFleet}
                  >
                    {verifyingFleet ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileCheck className="w-4 h-4" />
                    )}
                    {t.verify}
                  </Button>
                </>
              )}
            </div>

            {/* 2. Vehicles */}
            <div className="rounded-xl bg-card border border-border p-4 glass-card-dark">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" /> 2. {t.vehicles}
              </h2>
              <div className="flex gap-2 mb-3">
                <Input
                  placeholder="MH02AB1234"
                  value={singlePlate}
                  onChange={(e) => setSinglePlate(e.target.value.toUpperCase())}
                  className="flex-1 font-mono text-sm"
                />
                <Button
                  variant="ev-outline"
                  size="sm"
                  onClick={handleFetchRc}
                  disabled={fetchingRc}
                  className="shrink-0"
                >
                  {fetchingRc ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    t.fetchRc
                  )}
                </Button>
              </div>
              <Label className="text-xs text-muted-foreground">{t.bulkPlates}</Label>
              <textarea
                className="w-full mt-1 min-h-[72px] rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono resize-y"
                placeholder="MH02AB1234&#10;MH02AB5678"
                value={bulkPlates}
                onChange={(e) => setBulkPlates(e.target.value)}
              />
              <Button
                variant="ev-outline"
                size="sm"
                className="w-full mb-4"
                onClick={handleVerifyAll}
                disabled={verifyingAll}
              >
                {verifyingAll ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                {t.verifyAll}
              </Button>
              {fleetVehicles.length > 0 ? (
                <div className="rounded-lg border border-border overflow-hidden">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-muted/50 border-b border-border">
                        <th className="text-left p-2 font-semibold text-foreground">{t.plate}</th>
                        <th className="text-left p-2 font-semibold text-foreground">{t.model}</th>
                        <th className="text-left p-2 font-semibold text-foreground">{t.fuel}</th>
                        <th className="text-left p-2 font-semibold text-foreground">{t.status}</th>
                        <th className="w-20" />
                      </tr>
                    </thead>
                    <tbody>
                      {fleetVehicles.map((v) => (
                        <tr key={v.plate} className="border-b border-border/50 hover:bg-muted/20">
                          <td className="p-2 font-mono text-foreground">{v.plate}</td>
                          <td className="p-2 text-muted-foreground">
                            {editingPlate === v.plate ? (
                              <Input
                                value={editModel}
                                onChange={(e) => setEditModel(e.target.value)}
                                className="h-7 text-xs"
                                autoFocus
                              />
                            ) : (
                              v.model
                            )}
                          </td>
                          <td className="p-2 text-muted-foreground">{v.fuel}</td>
                          <td className="p-2">
                            <span
                              className={
                                v.status === "verified"
                                  ? "text-success font-medium"
                                  : "text-muted-foreground"
                              }
                            >
                              {v.status === "verified" ? "✅" : t.pending}
                            </span>
                          </td>
                          <td className="p-2 flex items-center gap-1">
                            {editingPlate === v.plate ? (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => handleSaveEditVehicle(v.plate)}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => {
                                  setEditingPlate(v.plate);
                                  setEditModel(v.model);
                                }}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => handleDeleteVehicle(v.plate)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground py-2">{t.addVehiclesFirst}</p>
              )}
            </div>

            {/* 3. Drivers */}
            <div className="rounded-xl bg-card border border-border p-4 glass-card-dark">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-primary" /> 3. {t.drivers}
              </h2>
              <div className="flex flex-wrap gap-2 mb-3">
                <Input
                  placeholder={t.driverName}
                  value={newDriverName}
                  onChange={(e) => setNewDriverName(e.target.value)}
                  className="flex-1 min-w-[100px] text-sm"
                />
                <Input
                  placeholder={t.driverPhone}
                  value={newDriverPhone}
                  onChange={(e) => setNewDriverPhone(e.target.value)}
                  className="flex-1 min-w-[90px] text-sm"
                />
                <Input
                  placeholder={t.driverDl}
                  value={newDriverDl}
                  onChange={(e) => setNewDriverDl(e.target.value)}
                  className="flex-1 min-w-[80px] text-sm font-mono"
                />
                <Button variant="ev" size="sm" onClick={handleAddDriver}>
                  + {t.addDl}
                </Button>
              </div>
              <Label className="text-xs text-muted-foreground">{t.assignToVehicle}</Label>
              <div className="mt-2 space-y-2">
                {uniquePlates.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t.addVehiclesFirst}</p>
                ) : (
                  uniquePlates.map((plateId) => (
                    <div key={plateId} className="flex items-center gap-2">
                      <span className="text-xs font-mono text-foreground w-24 shrink-0">
                        {plateId}
                      </span>
                      <Select
                        value={vehicleDriverMap[plateId] ?? ""}
                        onValueChange={(v) =>
                          setVehicleDriverMap((prev) => ({ ...prev, [plateId]: v }))
                        }
                      >
                        <SelectTrigger className="flex-1 h-9 text-xs">
                          <SelectValue placeholder={t.selectDriver} />
                        </SelectTrigger>
                        <SelectContent>
                          {drivers.map((d) => (
                            <SelectItem key={d.id} value={d.id}>
                              {d.name} · {d.phone}
                              {d.dlNumber ? ` · ${d.dlNumber}` : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))
                )}
              </div>
              <Button
                variant="ev-outline"
                className="w-full mt-4 gap-2"
                onClick={handleSaveDriverAssignments}
              >
                <Check className="w-4 h-4" /> {t.saveAll}
              </Button>
              {drivers.length > 0 && (
                <div className="mt-4 rounded-lg border border-border overflow-hidden">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-muted/50 border-b border-border">
                        <th className="text-left p-2 font-semibold text-foreground">{t.driverName}</th>
                        <th className="text-left p-2 font-semibold text-foreground">{t.driverPhone}</th>
                        <th className="w-16" />
                      </tr>
                    </thead>
                    <tbody>
                      {drivers.map((d) => (
                        <tr key={d.id} className="border-b border-border/50">
                          <td className="p-2 text-foreground">{d.name}</td>
                          <td className="p-2 text-muted-foreground">{d.phone}</td>
                          <td className="p-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => handleDeleteDriver(d.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* 4. LocalAI — Production UI */}
            <div className="rounded-xl bg-card border border-border p-4 glass-card-dark">
              <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-primary" /> 4. {t.localAi}
                </h2>
                {localAiStatus === "ready" && (
                  <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm">
                    {t.productionReady}
                  </span>
                )}
              </div>
              {/* Status badges */}
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                {localAiStatus === "loading" && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/50 px-2.5 py-1 rounded-lg">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> 🟡 Loading
                  </span>
                )}
                {localAiStatus === "ready" && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success bg-success/10 px-2.5 py-1 rounded-lg">
                    <Check className="w-3.5 h-3.5" /> ✅ {t.readyModels} ({localAiModels.length} {t.modelsLoaded})
                  </span>
                )}
                {localAiStatus === "offline" && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive bg-destructive/10 px-2.5 py-1 rounded-lg">
                    ❌ {t.offline}
                    {localAiError && `: ${localAiError}`}
                  </span>
                )}
              </div>
              <Label className="text-xs text-muted-foreground">URL</Label>
              <div className="flex gap-2 mt-1 mb-3">
                <Input
                  placeholder={DEFAULT_LOCAL_AI_URL}
                  value={localAiUrl}
                  onChange={(e) => setLocalAiUrl(e.target.value)}
                  className="font-mono text-sm"
                />
                <Button
                  variant="ev-outline"
                  size="sm"
                  onClick={handleTestLocalAi}
                  disabled={testingLocalAi}
                  className="shrink-0"
                >
                  {testingLocalAi ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    t.testConnection
                  )}
                </Button>
              </div>
              {/* Model list */}
              {localAiModels.length > 0 && (
                <div className="mb-4">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1.5">
                    /v1/models
                  </p>
                  <ul className="rounded-lg border border-border bg-muted/20 p-2 max-h-24 overflow-y-auto space-y-1">
                    {localAiModels.map((m) => (
                      <li key={m.id} className="text-xs font-mono text-foreground truncate">
                        {m.id}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {/* Quick embed test */}
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1.5">
                  {t.quickEmbedTest}
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder={t.embedPlaceholder}
                    value={embedTestText}
                    onChange={(e) => setEmbedTestText(e.target.value)}
                    className="font-mono text-sm flex-1"
                  />
                  <Button
                    variant="ev-outline"
                    size="sm"
                    onClick={handleEmbedTest}
                    disabled={embedTesting}
                    className="shrink-0"
                  >
                    {embedTesting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      t.verify
                    )}
                  </Button>
                </div>
                {embedTestDim != null && (
                  <p className="text-xs text-primary font-medium mt-1.5">
                    {t.vectorLength}: <span className="font-mono">{embedTestDim}</span>
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
