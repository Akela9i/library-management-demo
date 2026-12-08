import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Library, Plus, Search } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import BookCard from "@/components/books/BookCard";
import BookFormDialog from "@/components/books/BookFormDialog";
import BookSheet from "@/components/books/BookSheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { BOOK_CATEGORIES } from "@/lib/library";
import { listBooks } from "@/lib/library-api";

export const Route = createFileRoute("/_authed/books")({
  head: () => ({ meta: [{ title: "Каталог — Номын сан" }] }),
  component: BooksPage,
});

function BooksPage() {
  const queryClient = useQueryClient();
  const { data: books = [], isLoading } = useQuery({ queryKey: ["books"], queryFn: listBooks });
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["books"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase();
    return books.filter((book) => {
      const matchesCategory = category === "all" || book.category === category;
      const matchesTerm =
        !query ||
        [book.title, book.author, book.isbn, book.publisher]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      return matchesCategory && matchesTerm;
    });
  }, [books, term, category]);

  const selected = selectedId ? books.find((book) => book.id === selectedId) : null;

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(book) {
    setEditing(book);
    setFormOpen(true);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Каталог"
        title="Номын сан"
        description="Ном бүртгэх, хайх, зээлийн боломжийг хянах."
        actions={
          <Button className="rounded-xl" onClick={openNew}>
            <Plus className="mr-2 h-4 w-4" strokeWidth={2} />
            Ном нэмэх
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.75} />
          <Input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Нэр, зохиолч, ISBN-аар хайх"
            className="rounded-xl pl-10"
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="rounded-xl sm:w-52">
            <SelectValue placeholder="Бүх төрөл" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Бүх төрөл</SelectItem>
            {BOOK_CATEGORIES.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((key) => (
            <Skeleton key={key} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Library}
          title={books.length === 0 ? "Каталог хоосон байна" : "Ном олдсонгүй"}
          description={
            books.length === 0
              ? "Эхний номоо бүртгэж эхэлбэл каталог энд харагдана."
              : "Хайлтын үг эсвэл төрлийн шүүлтүүрээ өөрчилж үзээрэй."
          }
          action={
            books.length === 0 ? (
              <Button className="rounded-xl" onClick={openNew}>
                <Plus className="mr-2 h-4 w-4" strokeWidth={2} />
                Ном нэмэх
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((book) => (
            <BookCard key={book.id} book={book} onOpen={(item) => setSelectedId(item.id)} />
          ))}
        </div>
      )}

      <BookFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        book={editing}
        onSaved={refresh}
      />

      <BookSheet
        book={selected}
        open={Boolean(selected)}
        onOpenChange={(value) => {
          if (!value) setSelectedId(null);
        }}
        onEdit={openEdit}
        onChanged={refresh}
      />
    </div>
  );
}