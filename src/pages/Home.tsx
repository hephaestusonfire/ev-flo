import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import FleetDashboard from "@/components/home/FleetDashboard";
import PersonalDashboard from "@/components/home/PersonalDashboard";
import ThemeToggle from "@/components/ThemeToggle";
import { useUser } from "@/contexts/UserContext";
import { useLang } from "@/contexts/LangContext";
import { getTranslations } from "@/lib/translations";
import LangToggle from "@/components/LangToggle";

class HomeErrorBoundary extends Component<
  { children: ReactNode; setRole?: (r: "personal" | "fleet") => void },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError = () => ({ hasError: true });
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 pb-32">
          <p className="text-foreground font-medium">Something went wrong on this page.</p>
          <p className="text-sm text-muted-foreground mt-1">Try switching view or refreshing.</p>
          {this.props.setRole && (
            <Button className="mt-4" onClick={() => this.props.setRole!("personal")} variant="ev">
              Switch to Personal
            </Button>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

const Home = () => {
  const { isPersonal, setRole } = useUser();
  const { lang } = useLang();
  const tr = getTranslations(lang);
  const t = tr.home;

  if (!isPersonal) {
    return (
      <HomeErrorBoundary setRole={setRole}>
        <FleetDashboard />
      </HomeErrorBoundary>
    );
  }

  return (
    <HomeErrorBoundary setRole={setRole}>
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between px-4 lg:px-8 pt-4 pb-2">
          <div>
            <h1 className="text-2xl font-bold text-foreground">EVFlow</h1>
            <p className="text-sm text-muted-foreground">{t.greeting}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">
              Personal
            </span>
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>
        <PersonalDashboard />
      </div>
    </HomeErrorBoundary>
  );
};

export default Home;
