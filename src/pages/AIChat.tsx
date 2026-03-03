import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, MapPin, Zap, Navigation, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useUser } from "@/contexts/UserContext";
import { useLang } from "@/contexts/LangContext";
import { getTranslations } from "@/lib/translations";

interface Message {
  id: number;
  role: "user" | "ai";
  text: string;
  action?: { label: string; icon: "map" | "zap" | "nav" };
  humanLoop?: boolean;
}

const personalPresets = [
  "Cheapest charger nearby?",
  "Best time to charge tonight?",
  "Plan trip to Mysore",
  "Battery health tips",
  "Your next charge?",
];

const fleetPresets = [
  "Fleet schedule?",
  "Which vehicles need charging?",
  "Optimize 8 vehicles",
  "Bulk charge at Station A",
  "Fleet report today",
];

const AIChat = () => {
  const { isFleet } = useUser();
  const { lang } = useLang();
  const tr = getTranslations(lang);
  const t = tr.ai;
  const nav = tr.nav;
  const common = tr.common;
  const presets = isFleet ? fleetPresets : personalPresets;
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "ai",
      text: isFleet
        ? "Fleet AI here. Ask about fleet schedule, bulk charging, vehicle status, or reports. 🚛⚡"
        : "Hey! I'm your EV assistant. Ask me about chargers, trips, costs, or battery health. 🔋⚡",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const mockRespond = (userText: string): { text: string; action?: Message["action"]; humanLoop?: boolean } => {
    const lower = userText.toLowerCase();

    if (isFleet) {
      if (lower.includes("schedule") || lower.includes("fleet schedule")) {
        return {
          text: "Today’s fleet schedule: 12 vehicles on delivery, 5 charging windows at Station A (2–4 PM), 3 idle. Want to adjust?",
          humanLoop: true,
        };
      }
      if (lower.includes("need charging") || lower.includes("which vehicles")) {
        return {
          text: "3 vehicles below 25% SOC: KA-03-EF-3003 (18%), KA-02-IJ-5005 (55%). Recommend bulk charge at Station A. Approve?",
          action: { label: "Approve bulk", icon: "zap" },
          humanLoop: true,
        };
      }
      if (lower.includes("optimize") || lower.includes("8 vehicles")) {
        return {
          text: "Optimize 8 vehicles → 4 stops, ~₹1.2k total. Route ready. [Approve bulk] to assign.",
          humanLoop: true,
        };
      }
      if (lower.includes("bulk charge") || lower.includes("station a")) {
        return {
          text: "Send 3 low-SOC vehicles to Station A? ETA 15 min. Saves ~₹180 vs ad-hoc. Approve?",
          action: { label: "Approve", icon: "zap" },
          humanLoop: true,
        };
      }
      if (lower.includes("report")) {
        return {
          text: "Fleet report today: 1,234 km, 18/20 online, 2 alerts (low SOC). Export CSV from Garage.",
        };
      }
      return {
        text: "I can help with fleet schedule, bulk charging, vehicle status, and reports. What do you need?",
      };
    }

    if (lower.includes("next charge") || lower.includes("your next charge")) {
      return {
        text: "Your scooter is at 68%. Charge tonight 11PM–5AM at home for off-peak rates. Save ~₹35.",
        action: { label: "Schedule", icon: "zap" },
        humanLoop: true,
      };
    }
    if (lower.includes("cheap") || lower.includes("charger")) {
      return {
        text: "Ather Grid in Koramangala is 2km away — free charging! Next closest is Tata Power, MG Road at ₹12/kWh.",
        action: { label: "Navigate", icon: "map" },
      };
    }
    if (lower.includes("trip") || lower.includes("mysore")) {
      return {
        text: "Bangalore → Mysore: 2 charging stops, ~3h 15m, estimated ₹250. Want me to plan the optimal route?",
        action: { label: "Plan Trip", icon: "nav" },
      };
    }
    if (lower.includes("battery") || lower.includes("health")) {
      return {
        text: "Your battery is at 92% health — excellent! Tip: Avoid charging above 90% regularly and prefer slow charging at home overnight.",
      };
    }
    if (lower.includes("time") || lower.includes("charge") || lower.includes("tonight")) {
      return {
        text: "Off-peak rates start at 11PM. Charging 11PM–5AM saves you ~₹35 compared to daytime rates. Want me to schedule it?",
        action: { label: "Schedule", icon: "zap" },
        humanLoop: true,
      };
    }
    return {
      text: "I can help with charger locations, trip planning, cost optimization, and battery health. What would you like to know?",
    };
  };

  const handleSend = (text?: string) => {
    const msg = text || input;
    if (!msg.trim()) return;

    const userMsg: Message = { id: Date.now(), role: "user", text: msg };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    setTimeout(() => {
      const response = mockRespond(msg);
      const aiMsg: Message = {
        id: Date.now() + 1,
        role: "ai",
        text: response.text,
        action: response.action,
        humanLoop: response.humanLoop,
      };
      setMessages((prev) => [...prev, aiMsg]);
      setTyping(false);
    }, 1200);
  };

  const actionIcons = {
    map: MapPin,
    zap: Zap,
    nav: Navigation,
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] max-w-lg mx-auto lg:px-8">
      <div className="px-4 pt-4 pb-3 flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg ev-gradient flex items-center justify-center ev-glow-sm">
          <Sparkles className="w-4 h-4 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-foreground">{t.title}</h1>
          <p className="text-[10px] text-muted-foreground">
            {isFleet ? t.subtitleFleet : t.subtitle}
          </p>
        </div>
        {isFleet && (
          <span className="ml-auto flex items-center gap-1 text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
            <Truck className="w-3 h-3" /> {nav.fleet}
          </span>
        )}
        {!isFleet && (
          <span className="ml-auto text-[10px] bg-secondary/20 text-secondary px-2 py-0.5 rounded-full font-medium">
            {t.premium}
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 space-y-3 pb-4">
        <AnimatePresence>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                  m.role === "user"
                    ? "ev-gradient text-primary-foreground rounded-br-md"
                    : "bg-card border border-border text-foreground rounded-bl-md glass-card-dark"
                )}
              >
                {m.role === "ai" && m.humanLoop && (
                  <p className="text-[10px] text-muted-foreground mb-1 font-medium">AI says:</p>
                )}
                <p className="leading-relaxed">{m.text}</p>
                {m.action && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button variant="ev" size="sm" className="h-7 text-xs rounded-lg">
                      {(() => {
                        const Icon = actionIcons[m.action.icon];
                        return <Icon className="w-3 h-3 mr-1" />;
                      })()}
                      {m.action.label}
                    </Button>
                    {m.humanLoop && (
                      <Button variant="ghost" size="sm" className="h-7 text-xs rounded-lg text-muted-foreground">
                        {common.noThanks}
                      </Button>
                    )}
                  </div>
                )}
                {m.humanLoop && !m.action && (
                  <div className="mt-2 flex gap-2">
                    <Button variant="ev" size="sm" className="h-7 text-xs rounded-lg">
                      {common.approve}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 text-xs rounded-lg text-muted-foreground">
                      {common.noThanks}
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {typing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {messages.length <= 2 && (
        <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar">
          {presets.map((p) => (
            <button
              key={p}
              onClick={() => handleSend(p)}
              className="px-3 py-1.5 rounded-full text-xs font-medium border border-primary/20 bg-primary/5 text-primary shrink-0 hover:bg-primary/10 transition-colors"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <div className="px-4 pb-20 pt-2">
        <div className="flex items-center gap-2 rounded-xl bg-card border border-border p-2">
          <Input
            placeholder={isFleet ? t.placeholderFleet : t.placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            className="border-0 bg-transparent focus-visible:ring-0 text-sm h-9"
          />
          <Button
            variant="ev"
            size="icon"
            className="h-9 w-9 rounded-lg shrink-0"
            onClick={() => handleSend()}
            disabled={!input.trim()}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
