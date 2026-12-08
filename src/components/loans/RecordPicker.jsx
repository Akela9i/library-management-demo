import { useMemo, useState } from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export default function RecordPicker({
  value,
  onChange,
  items,
  placeholder,
  searchPlaceholder = "Хайх...",
  emptyText = "Илэрц олдсонгүй",
  getLabel,
  getMeta,
}) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const selected = items.find((item) => item.id === value);

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase();
    if (!query) return items;
    return items.filter((item) =>
      `${getLabel(item)} ${getMeta ? getMeta(item) : ""}`.toLowerCase().includes(query),
    );
  }, [items, term, getLabel, getMeta]);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setTerm("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="h-10 w-full justify-between rounded-xl font-normal"
        >
          <span className={cn("truncate", !selected && "text-muted-foreground")}>
            {selected ? getLabel(selected) : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" strokeWidth={1.75} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] rounded-xl p-0">
        <div className="relative border-b border-border/70 p-2">
          <Search
            className="pointer-events-none absolute left-4.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.75}
          />
          <Input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder={searchPlaceholder}
            className="h-9 rounded-lg pl-8"
          />
        </div>
        <div className="max-h-64 overflow-y-auto p-1">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">{emptyText}</p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChange(item.id);
                  setOpen(false);
                  setTerm("");
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors hover:bg-secondary"
              >
                <Check
                  className={cn("h-3.5 w-3.5 shrink-0 text-primary", item.id === value ? "opacity-100" : "opacity-0")}
                  strokeWidth={2.5}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-foreground">{getLabel(item)}</span>
                  {getMeta ? (
                    <span className="block truncate text-xs text-muted-foreground">{getMeta(item)}</span>
                  ) : null}
                </span>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}