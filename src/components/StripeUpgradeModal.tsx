import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface StripeUpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StripeUpgradeModal({ open, onOpenChange }: StripeUpgradeModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upgrade to Pro</DialogTitle>
          <DialogDescription>
            Fake checkout — no payment. Pro unlocks AI human-loop, bulk fleet actions, and premium features.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
          Card: 4242 4242 4242 4242 · Exp: 12/28 · CVC: 123
        </div>
        <Button variant="ev-orange" className="w-full" onClick={() => onOpenChange(false)}>
          Complete (demo)
        </Button>
      </DialogContent>
    </Dialog>
  );
}
