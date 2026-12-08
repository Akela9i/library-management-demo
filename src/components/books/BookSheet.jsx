import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatusBadge from "@/components/StatusBadge";
import { formatDate, loanStatusLabel, loanTone } from "@/lib/library";
import { deleteBook, getBookLoans } from "@/lib/library-api";

export default function BookSheet({ book, open, onOpenChange, onEdit, onChanged }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { data: history = [] } = useQuery({
    queryKey: ["book-loans", book?.id],
    queryFn: () => getBookLoans(book.id),
    enabled: Boolean(book?.id && open),
  });

  if (!book) return null;

  const total = Number(book.copies_total ?? 1);
  const available = Number(book.copies_available ?? 0);

  async function handleDelete() {
    try {
      await deleteBook(book.id);
      toast.success("Ном каталогаас хасагдлаа");
      setConfirmOpen(false);
      onOpenChange(false);
      onChanged?.();
    } catch {
      toast.error("Устгахад алдаа гарлаа");
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto bg-card p-0 sm:max-w-md">
        <div className="border-b border-border/70 bg-secondary/40 px-6 pb-6 pt-7">
          <div className="flex items-start gap-4">
            <div className="h-32 w-22 shrink-0 overflow-hidden rounded-xl bg-secondary shadow-sm" style={{ width: "5.5rem" }}>
              {book.cover_url ? (
                <Image src={book.cover_url} alt={book.title} className="h-full w-full" fittingType="fill" />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-muted-foreground/70">
                  <BookOpen className="h-6 w-6" strokeWidth={1.5} />
                </span>
              )}
            </div>
            <SheetHeader className="space-y-1 p-0 text-left">
              <SheetTitle className="font-display text-2xl leading-tight">{book.title}</SheetTitle>
              <p className="text-sm text-muted-foreground">{book.author || "Зохиолч тодорхойгүй"}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {book.category ? <StatusBadge tone="neutral">{book.category}</StatusBadge> : null}
                <StatusBadge tone={available > 0 ? "active" : "overdue"}>
                  {available}/{total} боломжтой
                </StatusBadge>
              </div>
            </SheetHeader>
          </div>
        </div>

        <div className="space-y-6 px-6 py-6">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">ISBN</dt>
              <dd className="mt-1 text-foreground">{book.isbn || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Хэвлэлийн газар</dt>
              <dd className="mt-1 text-foreground">{book.publisher || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Он</dt>
              <dd className="mt-1 text-foreground">{book.publish_year || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Байршил</dt>
              <dd className="mt-1 text-foreground">{book.shelf || "—"}</dd>
            </div>
          </dl>

          {book.description ? (
            <p className="text-sm leading-relaxed text-foreground/80">{book.description}</p>
          ) : null}

          <div>
            <h3 className="font-display text-base text-foreground">Зээлийн түүх</h3>
            {history.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">Энэ ном хараахан зээлэгдээгүй байна.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border/60 rounded-xl border border-border/70">
                {history.map((loan) => (
                  <li key={loan.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-foreground">{loan.member_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(loan.borrowed_date)} → {formatDate(loan.due_date)}
                      </p>
                    </div>
                    <StatusBadge tone={loanTone(loan)}>{loanStatusLabel(loan)}</StatusBadge>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 rounded-xl" onClick={() => onEdit(book)}>
              <Pencil className="mr-2 h-4 w-4" strokeWidth={1.75} />
              Засах
            </Button>
            <Button variant="outline" className="rounded-xl text-destructive hover:text-destructive" onClick={() => setConfirmOpen(true)}>
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </div>
        </div>

        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Номыг устгах уу?"
          description={`"${book.title}" каталогаас бүрмөсөн хасагдана.`}
          onConfirm={handleDelete}
        />
      </SheetContent>
    </Sheet>
  );
}