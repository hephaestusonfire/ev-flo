import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { UserProvider } from "@/contexts/UserContext";
import { LangProvider } from "@/contexts/LangContext";
import Home from "./pages/Home";
import Chargers from "./pages/Chargers";
import Trips from "./pages/Trips";
import Fleet from "./pages/Fleet";
import Garage from "./pages/Garage";
import AIChat from "./pages/AIChat";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import BottomNav from "./components/layout/BottomNav";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    const saved = localStorage.getItem("evflow-theme");
    if (saved === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LangProvider>
        <UserProvider>
          <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <div className="min-h-screen bg-background max-w-7xl mx-auto lg:shadow-xl lg:min-h-screen">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/chargers" element={<Chargers />} />
                <Route path="/trips" element={<Trips />} />
                <Route path="/fleet" element={<Fleet />} />
                <Route path="/garage" element={<Garage />} />
                <Route path="/ai" element={<AIChat />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/login" element={<Login />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <BottomNav />
            </div>
          </BrowserRouter>
          </TooltipProvider>
        </UserProvider>
      </LangProvider>
    </QueryClientProvider>
  );
};

export default App;
