import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import RecordPicker from "@/components/loans/RecordPicker";
import { addDaysISO, formatDate, todayISO } from "@/lib/library";
import { createLoan } from "@/lib/library-api";

export default function LoanFormDialog({ open, onOpenChange, books, members, onSaved }) {
  const [memberId, setMemberId] = useState("");
  const [bookId, setBookId] = useState("");
  const [dueDate, setDueDate] = useState(addDaysISO(14));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMemberId("");
    setBookId("");
    setDueDate(addDaysISO(14));
  }, [open]);

  const availableBooks = books.filter((book) => Number(book.copies_available ?? 0) > 0);
  const activeMembers = members.filter((member) => member.status !== "Түдгэлзүүлсэн");

  async function handleSubmit(event) {
    event.preventDefault();
    const member = members.find((item) => item.id === memberId);
    const book = books.find((item) => item.id === bookId);
    if (!member || !book) {
      toast.error("Уншигч болон номыг сонгоно уу");
      return;
    }
    setSaving(true);
    try {
      await createLoan({ member, book, due_date: dueDate });
      toast.success("Зээл бүртгэгдлээ");
      onSaved?.();
      onOpenChange(false);
    } catch {
      toast.error("Зээл бүртгэхэд алдаа гарлаа");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Зээл олгох</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Уншигч</Label>
            <RecordPicker
              value={memberId}
              onChange={setMemberId}
              items={activeMembers}
              placeholder="Уншигч сонгох"
              searchPlaceholder="Нэр, дугаараар хайх"
              emptyText="Уншигч олдсонгүй"
              getLabel={(member) => member.full_name}
              getMeta={(member) => [member.member_code, member.member_type].filter(Boolean).join(" · ")}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Ном</Label>
            <RecordPicker
              value={bookId}
              onChange={setBookId}
              items={availableBooks}
              placeholder="Ном сонгох"
              searchPlaceholder="Нэр, зохиолчоор хайх"
              emptyText="Сөлд боломжтой ном байхгүй"
              getLabel={(book) => book.title}
              getMeta={(book) =>
                [book.author, `${Number(book.copies_available ?? 0)}/${Number(book.copies_total ?? 1)} боломжтой`]
                  .filter(Boolean)
                  .join(" · ")
              }
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="borrowed">Олгосон огноо</Label>
              <Input id="borrowed" value={formatDate(todayISO())} readOnly className="rounded-xl bg-secondary/60" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="due">Буцаах хугацаа</Label>
              <Input
                id="due"
                type="date"
                value={dueDate}
                min={todayISO()}
                onChange={(event) => setDueDate(event.target.value)}
                className="rounded-xl"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" className="rounded-xl" onClick={() => onOpenChange(false)}>
              Болих
            </Button>
            <Button type="submit" className="rounded-xl" disabled={saving}>
              {saving ? "Бүртгэж байна..." : "Зээл олгох"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}