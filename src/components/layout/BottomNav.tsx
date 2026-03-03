import { Home, MapPin, Navigation, Truck, Car, Sparkles, Settings } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useLang } from "@/contexts/LangContext";
import { getTranslations } from "@/lib/translations";

const tabPaths = [
  { path: "/", icon: Home, key: "home" as const },
  { path: "/chargers", icon: MapPin, key: "chargers" as const },
  { path: "/trips", icon: Navigation, key: "trips" as const },
  { path: "/fleet", icon: Truck, key: "fleet" as const },
  { path: "/garage", icon: Car, key: "garage" as const },
  { path: "/ai", icon: Sparkles, key: "ai" as const },
  { path: "/settings", icon: Settings, key: "settings" as const },
];

const hideNavPaths = ["/login"];

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang } = useLang();
  const nav = getTranslations(lang).nav;
  if (hideNavPaths.some((p) => location.pathname.startsWith(p))) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass-card border-t border-border/50 safe-area-bottom">
      <div className="flex items-center justify-around px-2 py-2 max-w-lg lg:max-w-2xl mx-auto">
        {tabPaths.map((tab) => {
          const isActive = location.pathname === tab.path;
          const Icon = tab.icon;
          const label = nav[tab.key];
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all relative min-w-[56px]",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute inset-0 bg-primary/10 rounded-xl"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className={cn("w-5 h-5 relative z-10", tab.key === "ai" && isActive && "text-secondary")} />
              <span className="text-[10px] font-medium relative z-10">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
