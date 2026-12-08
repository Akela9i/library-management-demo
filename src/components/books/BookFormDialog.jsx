import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { BOOK_CATEGORIES } from "@/lib/library";
import { createBook, updateBook } from "@/lib/library-api";

const EMPTY = {
  title: "",
  author: "",
  category: "Уран зохиол",
  isbn: "",
  publisher: "",
  publish_year: "",
  copies_total: "1",
  shelf: "",
  cover_url: "",
  description: "",
};

export default function BookFormDialog({ open, onOpenChange, book, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(book ? { ...EMPTY, ...book, copies_total: String(book.copies_total ?? 1) } : EMPTY);
  }, [open, book]);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      toast.error("Номын нэрийг оруулна уу");
      return;
    }
    const copies = Math.max(1, Number(form.copies_total) || 1);
    const payload = {
      title: form.title.trim(),
      author: form.author.trim(),
      category: form.category,
      isbn: form.isbn.trim(),
      publisher: form.publisher.trim(),
      publish_year: form.publish_year ? Number(form.publish_year) : null,
      copies_total: copies,
      shelf: form.shelf.trim(),
      cover_url: form.cover_url.trim(),
      description: form.description.trim(),
    };

    setSaving(true);
    try {
      if (book) {
        const borrowed = Math.max(0, Number(book.copies_total ?? 1) - Number(book.copies_available ?? 0));
        await updateBook(book.id, { ...payload, copies_available: Math.max(0, copies - borrowed) });
        toast.success("Номын мэдээлэл шинэчлэгдлээ");
      } else {
        await createBook({ ...payload, copies_available: copies });
        toast.success("Шинэ ном бүртгэгдлээ");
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
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{book ? "Номын мэдээлэл" : "Шинэ ном бүртгэх"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Номын нэр *</Label>
            <Input id="title" value={form.title} onChange={set("title")} className="rounded-xl" placeholder="Жишээ: Монголын нууц товчоо" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="author">Зохиолч</Label>
              <Input id="author" value={form.author} onChange={set("author")} className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label>Төрөл</Label>
              <Select value={form.category} onValueChange={(value) => setForm((prev) => ({ ...prev, category: value }))}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BOOK_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="isbn">ISBN</Label>
              <Input id="isbn" value={form.isbn} onChange={set("isbn")} className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="publisher">Хэвлэлийн газар</Label>
              <Input id="publisher" value={form.publisher} onChange={set("publisher")} className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="publish_year">Хэвлэгдсэн он</Label>
              <Input id="publish_year" type="number" value={form.publish_year ?? ""} onChange={set("publish_year")} className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="copies_total">Нийт хувь</Label>
              <Input id="copies_total" type="number" min="1" value={form.copies_total} onChange={set("copies_total")} className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="shelf">Байршил / тавиур</Label>
              <Input id="shelf" value={form.shelf} onChange={set("shelf")} className="rounded-xl" placeholder="Жишээ: A-3 тавиур" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cover_url">Хавтасны зураг (URL)</Label>
              <Input id="cover_url" value={form.cover_url} onChange={set("cover_url")} className="rounded-xl" placeholder="https://..." />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Тайлбар</Label>
            <Textarea id="description" value={form.description} onChange={set("description")} rows={3} className="rounded-xl" />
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