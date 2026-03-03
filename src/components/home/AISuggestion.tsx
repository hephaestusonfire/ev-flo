import { Sparkles, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useState } from "react";

interface AISuggestionProps {
  text: string;
  savings: string;
  approveLabel?: string;
  noThanksLabel?: string;
  approvedLabel?: string;
}

const AISuggestion = ({ text, savings, approveLabel = "Approve", noThanksLabel = "No thanks", approvedLabel = "Approved" }: AISuggestionProps) => {
  const [approved, setApproved] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-primary/20 bg-primary/5 p-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg ev-gradient flex items-center justify-center shrink-0 ev-glow-sm">
          <Sparkles className="w-4 h-4 text-primary-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground leading-snug">{text}</p>
          <p className="text-xs text-primary font-semibold mt-1">Save {savings}</p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        {approved ? (
          <div className="flex items-center gap-2 text-success text-sm font-medium">
            <Check className="w-4 h-4" /> {approvedLabel}
          </div>
        ) : (
          <>
            <Button variant="ev" size="sm" className="text-xs h-8" onClick={() => setApproved(true)}>
              {approveLabel}
            </Button>
            <Button variant="ghost" size="sm" className="text-xs h-8 text-muted-foreground">
              {noThanksLabel}
            </Button>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default AISuggestion;
