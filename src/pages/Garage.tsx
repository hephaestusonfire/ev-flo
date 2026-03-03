import { Battery, Car, Wrench, Sparkles, Edit, TrendingDown, Truck, Download, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useUser } from "@/contexts/UserContext";
import { useLang } from "@/contexts/LangContext";
import { getTranslations } from "@/lib/translations";
import { getMockGarage } from "@/lib/supabase-mock";
import { useState } from "react";
import { StripeUpgradeModal } from "@/components/StripeUpgradeModal";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const Garage = () => {
  const { isFleet } = useUser();
  const { lang } = useLang();
  const t = getTranslations(lang).garage;
  const data = getMockGarage(isFleet ? "fleet" : "personal");
  const [stripeOpen, setStripeOpen] = useState(false);

  if (isFleet && "vehicles" in data) {
    const vehicles = data.vehicles;
    return (
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="px-4 lg:px-8 pt-4 pb-28 max-w-lg mx-auto space-y-5"
      >
        <motion.div variants={fadeUp} className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">{t.title}</h1>
          <Button
            variant="ev-outline"
            size="sm"
            className="gap-1.5"
            onClick={() => {}}
          >
            <Download className="w-4 h-4" /> {t.exportCsv}
          </Button>
        </motion.div>

        <motion.div variants={fadeUp} className="rounded-xl overflow-hidden border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-3 font-semibold text-foreground">{t.plate}</th>
                  <th className="text-left p-3 font-semibold text-foreground">SOC</th>
                  <th className="text-left p-3 font-semibold text-foreground">{t.driver}</th>
                  <th className="text-left p-3 font-semibold text-foreground">{t.status}</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="p-3 font-medium text-foreground">{v.plate}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              v.soc > 50 ? "bg-success" : v.soc > 25 ? "bg-secondary" : "bg-destructive"
                            }`}
                            style={{ width: `${v.soc}%` }}
                          />
                        </div>
                        <span className="text-muted-foreground">{v.soc}%</span>
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground">{v.driver ?? "—"}</td>
                    <td className="p-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          v.status === "charging"
                            ? "bg-primary/20 text-primary"
                            : v.status === "low"
                            ? "bg-destructive/20 text-destructive"
                            : "bg-success/20 text-success"
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="rounded-xl border border-secondary/30 bg-secondary/5 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-secondary" />
            <span className="text-sm font-semibold text-foreground">Upgrade to Pro</span>
            <span className="text-[10px] bg-secondary/20 text-secondary px-2 py-0.5 rounded-full font-medium">PRO</span>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            {t.fleetReports}
          </p>
          <Button
            variant="ev-orange"
            className="w-full h-10 rounded-xl text-sm"
            onClick={() => setStripeOpen(true)}
          >
            {t.upgrade}
          </Button>
        </motion.div>

        <StripeUpgradeModal open={stripeOpen} onOpenChange={setStripeOpen} />
      </motion.div>
    );
  }

  const garage = data as { vehicle: { name: string; plate: string; soc: number; rangeKm: number; health: number }; monthlyData: { month: string; ev: number; petrol: number }[] };
  const { vehicle, monthlyData } = garage;

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="px-4 lg:px-8 pt-4 pb-28 max-w-lg mx-auto space-y-5"
    >
      <motion.h1 variants={fadeUp} className="text-xl font-bold text-foreground">{t.title}</motion.h1>

      <motion.div variants={fadeUp} className="rounded-xl bg-card border border-border p-4 glass-card-dark">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Car className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">{vehicle.name}</h3>
              <p className="text-xs text-muted-foreground">{vehicle.plate}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Edit className="w-4 h-4 text-muted-foreground" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-2 rounded-lg bg-muted/50">
            <p className="text-lg font-bold text-foreground">{vehicle.soc}%</p>
            <p className="text-[10px] text-muted-foreground">SOC</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-muted/50">
            <p className="text-lg font-bold text-foreground">{vehicle.rangeKm}km</p>
            <p className="text-[10px] text-muted-foreground">Range</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-muted/50">
            <p className="text-lg font-bold text-success">{vehicle.health}%</p>
            <p className="text-[10px] text-muted-foreground">Health</p>
          </div>
        </div>
      </motion.div>

      <motion.div variants={fadeUp} className="rounded-xl bg-card border border-border p-4 glass-card-dark">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground">{t.evVsPetrol}</h3>
          <div className="flex items-center gap-1 text-xs text-success font-medium">
            <TrendingDown className="w-3 h-3" /> {t.savings}
          </div>
        </div>
        <div className="space-y-2">
          {monthlyData.map((d) => (
            <div key={d.month} className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground w-8">{d.month}</span>
              <div className="flex-1 flex items-center gap-1 h-5">
                <div
                  className="h-3 rounded-full ev-gradient"
                  style={{ width: `${(d.ev / 2500) * 100}%` }}
                />
                <div
                  className="h-3 rounded-full bg-muted-foreground/20"
                  style={{ width: `${(d.petrol / 2500) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-primary font-medium w-10 text-right">₹{d.ev}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full ev-gradient" />
            <span className="text-[10px] text-muted-foreground">{t.ev}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-muted-foreground/20" />
            <span className="text-[10px] text-muted-foreground">{t.petrolEquivalent}</span>
          </div>
        </div>
      </motion.div>

      <motion.div variants={fadeUp} className="rounded-xl border border-warning/30 bg-warning/5 p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
          <Wrench className="w-5 h-5 text-warning" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">{t.serviceDue}</p>
          <p className="text-xs text-muted-foreground">{t.serviceSub}</p>
        </div>
        <Button variant="ev-outline" size="sm" className="h-8 text-xs shrink-0">
          {t.book}
        </Button>
      </motion.div>

      <motion.div variants={fadeUp} className="rounded-xl border border-secondary/30 bg-secondary/5 p-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-secondary" />
          <span className="text-sm font-semibold text-foreground">{t.unlockAi}</span>
          <span className="text-[10px] bg-secondary/20 text-secondary px-2 py-0.5 rounded-full font-medium">PRO</span>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          {t.unlockAiSub}
        </p>
        <Button
          variant="ev-orange"
          className="w-full h-10 rounded-xl text-sm"
          onClick={() => setStripeOpen(true)}
        >
          {t.upgrade}
        </Button>
      </motion.div>

      <StripeUpgradeModal open={stripeOpen} onOpenChange={setStripeOpen} />
    </motion.div>
  );
};

export default Garage;
