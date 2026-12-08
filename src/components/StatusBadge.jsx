import { cn } from "@/lib/utils";

const TONES = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  returned: "bg-secondary text-muted-foreground ring-border",
  overdue: "bg-red-50 text-red-700 ring-red-600/15",
  neutral: "bg-secondary text-foreground/70 ring-border",
};

export default function StatusBadge({ tone = "neutral", children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset",
        TONES[tone] || TONES.neutral,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {children}
    </span>
  );
}