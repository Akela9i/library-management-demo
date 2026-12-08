import { BookOpen } from "lucide-react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

export default function BookCard({ book, onOpen }) {
  const total = Number(book.copies_total ?? 1);
  const available = Number(book.copies_available ?? 0);
  const inStock = available > 0;

  return (
    <button
      type="button"
      onClick={() => onOpen(book)}
      className="group flex w-full items-start gap-4 rounded-2xl border border-border/80 bg-card p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-[0_1px_2px_rgba(38,34,29,0.04),0_16px_36px_-20px_rgba(38,34,29,0.35)]"
    >
      <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
        {book.cover_url ? (
          <Image src={book.cover_url} alt={book.title} className="h-full w-full" fittingType="fill" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-muted-foreground/70">
            <BookOpen className="h-5 w-5" strokeWidth={1.5} />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-base leading-snug text-foreground">{book.title}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{book.author || "Зохиолч тодорхойгүй"}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {book.category ? (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-foreground/70">
              {book.category}
            </span>
          ) : null}
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-medium",
              inStock ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700",
            )}
          >
            {available}/{total} боломжтой
          </span>
        </div>
      </div>
    </button>
  );
}