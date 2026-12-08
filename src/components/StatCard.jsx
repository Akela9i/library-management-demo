import { cn } from "@/lib/utils";

const TONES = {
  default: "bg-primary/8 text-primary",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-red-50 text-red-600",
};

export default function StatCard({ label, value, hint, icon: Icon, tone = "default" }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card p-5 transition-shadow hover:shadow-[0_1px_2px_rgba(38,34,29,0.04),0_12px_32px_-16px_rgba(38,34,29,0.25)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        {Icon ? (
          <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", TONES[tone] || TONES.default)}>
            <Icon className="h-4 w-4" strokeWidth={1.75} />
          </span>
        ) : null}
      </div>
      <p className="mt-4 font-display text-4xl leading-none text-foreground">{value}</p>
      {hint ? <p className="mt-2 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}