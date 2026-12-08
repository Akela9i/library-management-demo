import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Users } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import MemberFormDialog from "@/components/members/MemberFormDialog";
import MemberSheet from "@/components/members/MemberSheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, initials } from "@/lib/library";
import { listLoans, listMembers } from "@/lib/library-api";

export const Route = createFileRoute("/_authed/members")({
  head: () => ({ meta: [{ title: "Уншигчид — Номын сан" }] }),
  component: MembersPage,
});

function MembersPage() {
  const queryClient = useQueryClient();
  const { data: members = [], isLoading } = useQuery({ queryKey: ["members"], queryFn: listMembers });
  const { data: loans = [] } = useQuery({ queryKey: ["loans"], queryFn: listLoans });
  const [term, setTerm] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const activeCounts = useMemo(() => {
    const counts = {};
    loans.forEach((loan) => {
      if (!loan.returned) counts[loan.member_id] = (counts[loan.member_id] || 0) + 1;
    });
    return counts;
  }, [loans]);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["members"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const filtered = useMemo(() => {
    const query = term.trim().toLowerCase();
    if (!query) return members;
    return members.filter((member) =>
      [member.full_name, member.member_code, member.phone, member.email]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [members, term]);

  const selected = selectedId ? members.find((member) => member.id === selectedId) : null;

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Гишүүд"
        title="Уншигчид"
        description="Бүртгэлтэй гишүүд, тэдний зээлийн байдал."
        actions={
          <Button className="rounded-xl" onClick={openNew}>
            <Plus className="mr-2 h-4 w-4" strokeWidth={2} />
            Уншигч бүртгэх
          </Button>
        }
      />

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.75} />
        <Input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Нэр, дугаар, утсаар хайх"
          className="rounded-xl pl-10"
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={members.length === 0 ? "Уншигч бүртгэгдээгүй байна" : "Уншигч олдсонгүй"}
          description={
            members.length === 0
              ? "Гишүүнээ бүртгэснээр ном зээлүүлж эхлэх боломжтой."
              : "Хайлтын үгээ өөрчилж үзээрэй."
          }
          action={
            members.length === 0 ? (
              <Button className="rounded-xl" onClick={openNew}>
                <Plus className="mr-2 h-4 w-4" strokeWidth={2} />
                Уншигч бүртгэх
              </Button>
            ) : null
          }
        />
      ) : (
        <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/80 bg-card">
          {filtered.map((member) => {
            const active = activeCounts[member.id] || 0;
            return (
              <li key={member.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(member.id)}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-secondary/40"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-foreground/70">
                    {initials(member.full_name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{member.full_name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {member.member_code || "Дугааргүй"} · {member.member_type || "Гишүүн"} ·{" "}
                      {formatDate(member.joined_date)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {active > 0 ? <StatusBadge tone="overdue">{active} зээл</StatusBadge> : null}
                    <StatusBadge tone={member.status === "Түдгэлзүүлсэн" ? "returned" : "active"}>
                      {member.status || "Идэвхтэй"}
                    </StatusBadge>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <MemberFormDialog open={formOpen} onOpenChange={setFormOpen} member={editing} onSaved={refresh} />

      <MemberSheet
        member={selected}
        open={Boolean(selected)}
        onOpenChange={(value) => {
          if (!value) setSelectedId(null);
        }}
        onEdit={(member) => {
          setEditing(member);
          setFormOpen(true);
        }}
        onChanged={refresh}
      />
    </div>
  );
}