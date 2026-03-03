import { useState } from "react";
import { MapPin, Navigation, Clock, IndianRupee, Zap, Sparkles, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@/contexts/UserContext";
import { useLang } from "@/contexts/LangContext";
import { getTranslations } from "@/lib/translations";
import { mockFleetTrips } from "@/lib/supabase-mock";

interface TripPlan {
  stops: number;
  duration: string;
  cost: number;
  route: string[];
}

const mockTrips = [
  { from: "Bangalore", to: "Mysore", stops: 2, duration: "3h 15m", cost: 250, date: "Today" },
  { from: "Bangalore", to: "Chennai", stops: 4, duration: "6h 40m", cost: 580, date: "2 days ago" },
];

const Trips = () => {
  const { isFleet } = useUser();
  const { lang } = useLang();
  const t = getTranslations(lang).trips;
  const [destination, setDestination] = useState("");
  const [planning, setPlanning] = useState(false);
  const [plan, setPlan] = useState<TripPlan | null>(null);

  const handlePlan = () => {
    if (!destination && !isFleet) return;
    if (isFleet) {
      setPlanning(true);
      setTimeout(() => {
        setPlan({
          stops: 5,
          duration: "4h 20m",
          cost: 1200,
          route: ["Hub → Delivery 1", "Delivery 2 → 3", "Stop: ChargeZone (15 min)", "Delivery 4 → 5", "Return to hub"],
        });
        setPlanning(false);
      }, 1500);
      return;
    }
    setPlanning(true);
    setTimeout(() => {
      setPlan({
        stops: 2,
        duration: "3h 15m",
        cost: 250,
        route: ["Start: Current location", "Stop 1: Tata Power, Mandya (25kW)", "Stop 2: Ather Grid, Srirangapatna (7kW)", "Arrive: " + destination],
      });
      setPlanning(false);
    }, 1500);
  };

  return (
    <div className="px-4 lg:px-8 pt-4 pb-28 max-w-lg mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">{isFleet ? t.titleFleet : t.title}</h1>
        <p className="text-xs text-muted-foreground">
          {isFleet ? t.subtitleFleet : t.subtitle}
        </p>
      </div>

      {/* Trip Input */}
      <div className="space-y-3">
        {!isFleet && (
          <>
            <div className="flex items-center gap-3 rounded-xl bg-card border border-border p-3">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-sm text-foreground flex-1">{t.currentLocation}</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-card border border-border p-3">
              <div className="w-3 h-3 rounded-full border-2 border-secondary bg-transparent" />
              <Input
                placeholder={t.whereTo}
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="border-0 p-0 h-auto text-sm bg-transparent focus-visible:ring-0"
              />
            </div>
          </>
        )}
        {isFleet && (
          <div className="flex items-center gap-3 rounded-xl bg-card border border-border p-3">
            <Truck className="w-5 h-5 text-primary" />
            <span className="text-sm text-foreground">{t.optimizeDeliveries}</span>
          </div>
        )}
        <Button
          variant="ev"
          className="w-full h-12 rounded-xl text-base"
          onClick={handlePlan}
          disabled={(!destination && !isFleet) || planning}
        >
          {planning ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              AI Planning...
            </span>
          ) : (
            <>
              <Navigation className="w-4 h-4 mr-2" />
              {isFleet ? t.optimizeDeliveries : t.go}
            </>
          )}
        </Button>
      </div>

      {/* AI Plan Result */}
      <AnimatePresence>
        {plan && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-foreground">AI Optimal Route</span>
                <span className="ml-auto text-[10px] bg-secondary/20 text-secondary px-2 py-0.5 rounded-full font-medium">PREMIUM</span>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="text-center">
                  <Zap className="w-4 h-4 mx-auto text-primary mb-1" />
                  <p className="text-lg font-bold text-foreground">{plan.stops}</p>
                  <p className="text-[10px] text-muted-foreground">{t.stops}</p>
                </div>
                <div className="text-center">
                  <Clock className="w-4 h-4 mx-auto text-muted-foreground mb-1" />
                  <p className="text-lg font-bold text-foreground">{plan.duration}</p>
                  <p className="text-[10px] text-muted-foreground">{t.totalTime}</p>
                </div>
                <div className="text-center">
                  <IndianRupee className="w-4 h-4 mx-auto text-secondary mb-1" />
                  <p className="text-lg font-bold text-foreground">₹{plan.cost}</p>
                  <p className="text-[10px] text-muted-foreground">{t.estCost}</p>
                </div>
              </div>
              {/* Route Steps */}
              <div className="space-y-2">
                {plan.route.map((step, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${i === 0 ? "bg-primary" : i === plan.route.length - 1 ? "bg-secondary" : "bg-muted-foreground/40"}`} />
                    <p className="text-xs text-foreground">{step}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="ev" className="flex-1 h-10 rounded-xl text-sm">
                  <Navigation className="w-3.5 h-3.5 mr-1" /> {t.navigate}
                </Button>
                <Button variant="ev-outline" className="flex-1 h-10 rounded-xl text-sm">
                  {t.approve}
                </Button>
                <Button variant="ghost" className="h-10 rounded-xl text-sm text-muted-foreground">
                  {t.noThanks}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Past Trips */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">{isFleet ? t.fleetTrips : t.recentTrips}</h2>
        <div className="space-y-2">
          {(isFleet ? mockFleetTrips : mockTrips).map((trip, i) => (
            <div key={i} className="rounded-xl bg-card border border-border p-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-secondary/10 flex items-center justify-center">
                {isFleet ? <Truck className="w-4 h-4 text-secondary" /> : <Navigation className="w-4 h-4 text-secondary" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {"vehicles" in trip ? `${(trip as { from: string }).from} → ${(trip as { to: string }).to}` : `${trip.from} → ${trip.to}`}
                </p>
                <p className="text-xs text-muted-foreground">
                  {"vehicles" in trip ? `${(trip as { vehicles: number }).vehicles} vehicles · ₹${(trip as { cost: number }).cost.toLocaleString()}` : `${trip.stops} stops · ${trip.duration} · ₹${trip.cost}`}
                </p>
              </div>
              <span className="text-[10px] text-muted-foreground">{"date" in trip ? (trip as { date: string }).date : trip.date}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Trips;
