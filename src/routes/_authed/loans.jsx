import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/ConfirmDialog";
import PageHeader from "@/components/PageHeader";
import LoanFormDialog from "@/components/loans/LoanFormDialog";
import LoanList from "@/components/loans/LoanList";
import { Button } from "@/components/ui/button";
import { deleteLoan, listBooks, listLoans, listMembers, returnLoan } from "@/lib/library-api";

export const Route = createFileRoute("/_authed/loans")({
  head: () => ({ meta: [{ title: "Зээл — Номын сан" }] }),
  component: LoansPage,
});

function LoansPage() {
  const queryClient = useQueryClient();
  const { data: loans = [], isLoading } = useQuery({ queryKey: ["loans"], queryFn: listLoans });
  const { data: books = [] } = useQuery({ queryKey: ["books"], queryFn: listBooks });
  const { data: members = [] } = useQuery({ queryKey: ["members"], queryFn: listMembers });
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["loans"] }),
      queryClient.invalidateQueries({ queryKey: ["books"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["members"] }),
    ]);
  }

  async function handleReturn(loan) {
    try {
      await returnLoan(loan);
      toast.success("Ном буцаагдлаа");
      await refresh();
    } catch (error) {
      toast.error(error.message || "Ном буцаахад алдаа гарлаа");
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteLoan(deleting.id);
      toast.success("Зээлийн бүртгэл устгагдлаа");
      setDeleting(null);
      await refresh();
    } catch (error) {
      toast.error(error.message || "Зээлийг устгахад алдаа гарлаа");
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Зээл"
        title="Зээлийн бүртгэл"
        description="Зээл олголт, буцаалт болон хугацааны хяналт."
        actions={
          <Button className="rounded-xl" onClick={() => setFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" strokeWidth={2} />
            Зээл олгох
          </Button>
        }
      />
      {isLoading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Зээлийн мэдээлэл ачаалж байна...</p>
      ) : (
        <LoanList
          loans={loans}
          onReturn={handleReturn}
          onDelete={setDeleting}
          emptyDescription="Шинэ зээл бүртгэвэл энд харагдана."
        />
      )}
      <LoanFormDialog open={formOpen} onOpenChange={setFormOpen} books={books} members={members} onSaved={refresh} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Зээлийн бүртгэлийг устгах уу?"
        description={deleting ? `${deleting.book_title} — ${deleting.member_name}` : ""}
        onConfirm={handleDelete}
      />
    </div>
  );
}
