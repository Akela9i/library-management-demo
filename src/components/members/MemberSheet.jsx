import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Mail, Pencil, Phone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatusBadge from "@/components/StatusBadge";
import { formatDate, initials, loanStatusLabel, loanTone } from "@/lib/library";
import { deleteMember, getMemberLoans } from "@/lib/library-api";

export default function MemberSheet({ member, open, onOpenChange, onEdit, onChanged }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { data: loans = [] } = useQuery({
    queryKey: ["member-loans", member?.id],
    queryFn: () => getMemberLoans(member.id),
    enabled: Boolean(member?.id && open),
  });

  if (!member) return null;
  const activeLoans = loans.filter((loan) => !loan.returned);

  async function handleDelete() {
    try {
      await deleteMember(member.id);
      toast.success("Уншигч бүртгэлээс хасагдлаа");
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
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-base font-semibold text-primary">
              {initials(member.full_name)}
            </span>
            <SheetHeader className="space-y-1 p-0 text-left">
              <SheetTitle className="font-display text-2xl leading-tight">{member.full_name}</SheetTitle>
              <p className="text-sm text-muted-foreground">
                {member.member_code || "Дугааргүй"} · {member.member_type || "Гишүүн"}
              </p>
            </SheetHeader>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <StatusBadge tone={member.status === "Түдгэлзүүлсэн" ? "returned" : "active"}>
              {member.status || "Идэвхтэй"}
            </StatusBadge>
            <StatusBadge tone={activeLoans.length ? "overdue" : "neutral"}>{activeLoans.length} идэвхтэй зээл</StatusBadge>
          </div>
        </div>

        <div className="space-y-6 px-6 py-6">
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 text-foreground/80">
              <Phone className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />
              {member.phone || "Утас бүртгээгүй"}
            </div>
            <div className="flex items-center gap-3 text-foreground/80">
              <Mail className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />
              {member.email || "И-мэйл бүртгээгүй"}
            </div>
            <p className="text-xs text-muted-foreground">Бүртгүүлсэн: {formatDate(member.joined_date)}</p>
          </div>

          {member.note ? (
            <p className="rounded-xl bg-secondary/60 p-3 text-sm text-foreground/80">{member.note}</p>
          ) : null}

          <div>
            <h3 className="font-display text-base text-foreground">Зээлийн түүх</h3>
            {loans.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">Энэ уншигч хараахан ном зээлээгүй байна.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border/60 rounded-xl border border-border/70">
                {loans.map((loan) => (
                  <li key={loan.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-foreground">{loan.book_title}</p>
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
            <Button variant="outline" className="flex-1 rounded-xl" onClick={() => onEdit(member)}>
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
          title="Уншигчийг устгах уу?"
          description={`${member.full_name} бүртгэлээс бүрмөсөн хасагдана.`}
          onConfirm={handleDelete}
        />
      </SheetContent>
    </Sheet>
  );
}