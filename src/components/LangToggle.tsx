import { useLang } from "@/contexts/LangContext";
import { cn } from "@/lib/utils";

/** Shared EN/HI toggle — same styling on Home and Settings. */
function LangToggle() {
  const { lang, setLang } = useLang();

  return (
    <div className="flex items-center rounded-lg border border-border bg-card">
      <button
        type="button"
        onClick={() => setLang("en")}
        className={cn(
          "px-2.5 py-1.5 text-xs font-medium rounded-l-md transition-colors",
          lang === "en" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted/50"
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("hi")}
        className={cn(
          "px-2.5 py-1.5 text-xs font-medium rounded-r-md transition-colors",
          lang === "hi" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted/50"
        )}
      >
        HI
      </button>
    </div>
  );
}

export default LangToggle;
