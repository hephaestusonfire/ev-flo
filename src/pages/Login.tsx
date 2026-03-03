import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Truck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/UserContext";
import type { UserRole } from "@/contexts/UserContext";
import { motion } from "framer-motion";

const Login = () => {
  const navigate = useNavigate();
  const { setRole } = useUser();
  const [selectedRole, setSelectedRole] = useState<UserRole>("personal");

  const handleContinue = () => {
    setRole(selectedRole);
    navigate("/", { replace: true });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex flex-col items-center justify-center px-6 pb-20"
    >
      <div className="w-16 h-16 rounded-2xl ev-gradient flex items-center justify-center ev-glow mb-6">
        <Zap className="w-8 h-8 text-primary-foreground" />
      </div>
      <h1 className="text-2xl font-bold text-foreground mb-1">EVFlow</h1>
      <p className="text-sm text-muted-foreground mb-8">Choose your account type</p>

      <div className="w-full max-w-sm space-y-3">
        <button
          type="button"
          onClick={() => setSelectedRole("personal")}
          className={`w-full rounded-xl border-2 p-4 flex items-center gap-4 transition-all text-left ${
            selectedRole === "personal"
              ? "border-primary bg-primary/10"
              : "border-border bg-card hover:border-primary/30"
          }`}
        >
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <User className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Personal</p>
            <p className="text-xs text-muted-foreground">Single vehicle · Your costs & trips</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedRole("fleet")}
          className={`w-full rounded-xl border-2 p-4 flex items-center gap-4 transition-all text-left ${
            selectedRole === "fleet"
              ? "border-primary bg-primary/10"
              : "border-border bg-card hover:border-primary/30"
          }`}
        >
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <Truck className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Fleet Manager</p>
            <p className="text-xs text-muted-foreground">Multi-vehicle · Dashboard & bulk actions</p>
          </div>
        </button>
      </div>

      <Button
        variant="ev"
        className="w-full max-w-sm mt-8 h-12 rounded-xl text-base"
        onClick={handleContinue}
      >
        Continue
      </Button>
      <p className="text-xs text-muted-foreground mt-4">
        You can change this later in Settings.
      </p>
    </motion.div>
  );
};

export default Login;
