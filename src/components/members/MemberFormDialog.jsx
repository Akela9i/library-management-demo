import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MEMBER_STATUSES, MEMBER_TYPES, todayISO } from "@/lib/library";
import { createMember, updateMember } from "@/lib/library-api";

const EMPTY = {
  full_name: "",
  member_code: "",
  member_type: "Насанд хүрэгч",
  status: "Идэвхтэй",
  email: "",
  phone: "",
  joined_date: todayISO(),
  note: "",
};

export default function MemberFormDialog({ open, onOpenChange, member, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(member ? { ...EMPTY, ...member } : { ...EMPTY, joined_date: todayISO() });
  }, [open, member]);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.full_name.trim()) {
      toast.error("Уншигчийн нэрийг оруулна уу");
      return;
    }
    const payload = {
      full_name: form.full_name.trim(),
      member_code: form.member_code.trim(),
      member_type: form.member_type,
      status: form.status,
      email: form.email.trim(),
      phone: form.phone.trim(),
      joined_date: form.joined_date || todayISO(),
      note: form.note.trim(),
    };
    setSaving(true);
    try {
      if (member) {
        await updateMember(member.id, payload);
        toast.success("Уншигчийн мэдээлэл шинэчлэгдлээ");
      } else {
        await createMember(payload);
        toast.success("Шинэ уншигч бүртгэгдлээ");
      }
      onSaved?.();
      onOpenChange(false);
    } catch {
      toast.error("Хадгалахад алдаа гарлаа");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {member ? "Уншигчийн мэдээлэл" : "Шинэ уншигч бүртгэх"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="full_name">Нэр *</Label>
            <Input id="full_name" value={form.full_name} onChange={set("full_name")} className="rounded-xl" placeholder="Овог Нэр" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="member_code">Гишүүний дугаар</Label>
              <Input id="member_code" value={form.member_code} onChange={set("member_code")} className="rounded-xl" placeholder="Автоматаар үүснэ" />
            </div>
            <div className="space-y-1.5">
              <Label>Гишүүний төрөл</Label>
              <Select value={form.member_type} onValueChange={(value) => setForm((prev) => ({ ...prev, member_type: value }))}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MEMBER_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Утас</Label>
              <Input id="phone" value={form.phone} onChange={set("phone")} className="rounded-xl" placeholder="8800 0000" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">И-мэйл</Label>
              <Input id="email" type="email" value={form.email} onChange={set("email")} className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="joined_date">Бүртгүүлсэн огноо</Label>
              <Input id="joined_date" type="date" value={form.joined_date} onChange={set("joined_date")} className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label>Төлөв</Label>
              <Select value={form.status} onValueChange={(value) => setForm((prev) => ({ ...prev, status: value }))}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MEMBER_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="note">Тэмдэглэл</Label>
            <Textarea id="note" value={form.note} onChange={set("note")} rows={3} className="rounded-xl" />
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" className="rounded-xl" onClick={() => onOpenChange(false)}>
              Болих
            </Button>
            <Button type="submit" className="rounded-xl" disabled={saving}>
              {saving ? "Хадгалж байна..." : "Хадгалах"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}