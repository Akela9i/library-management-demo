import { RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import { daysLate, formatDate, loanStatusLabel, loanTone } from "@/lib/library";

export default function LoanList({ loans, onReturn, onDelete, emptyTitle = "Зээл олдсонгүй", emptyDescription }) {
  if (loans.length === 0) {
    return <EmptyState icon={RotateCcw} title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="divide-y divide-border/60 rounded-2xl border border-border/80 bg-card">
      {loans.map((loan) => (
        <li key={loan.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{loan.book_title}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {loan.member_name}
              {loan.member_code ? ` · ${loan.member_code}` : ""} · {formatDate(loan.borrowed_date)} →{" "}
              {formatDate(loan.due_date)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <StatusBadge tone={loanTone(loan)}>
              {loanStatusLabel(loan)}
              {loanTone(loan) === "overdue" ? ` · ${daysLate(loan.due_date)} хоног` : ""}
            </StatusBadge>
            {!loan.returned ? (
              <Button size="sm" variant="outline" className="rounded-lg" onClick={() => onReturn(loan)}>
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" strokeWidth={2} />
                Буцаах
              </Button>
            ) : null}
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(loan)}
              aria-label="Зээл устгах"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}