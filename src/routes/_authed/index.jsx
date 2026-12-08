import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeftRight, ArrowRight, BookOpen, Clock, Library, Plus, Users } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { daysLate, formatDate, longDate } from "@/lib/library";
import { getDashboard } from "@/lib/library-api";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Хяналт — Номын сан" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = Route.useRouteContext();
  const firstName = (user?.full_name || "").split(" ")[0];
  const { data, isLoading } = useQuery({ queryKey: ["dashboard"], queryFn: getDashboard });

  const stats = data ?? { bookCount: 0, memberCount: 0, activeCount: 0, overdueCount: 0, overdue: [], recent: [] };

  return (
    <div className="space-y-9">
      <PageHeader
        eyebrow={longDate()}
        title={`Сайн байна уу${firstName ? `, ${firstName}` : ""}`}
        description="Номын сангийн өнөөдрийн байдал, зээлийн хөдөлгөөн."
        actions={
          <>
            <Button asChild variant="outline" className="rounded-xl">
              <Link to="/books">
                <Plus className="mr-2 h-4 w-4" strokeWidth={2} />
                Ном бүртгэх
              </Link>
            </Button>
            <Button asChild className="rounded-xl">
              <Link to="/loans">
                <ArrowLeftRight className="mr-2 h-4 w-4" strokeWidth={2} />
                Зээл олгох
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Нийт ном"
          value={isLoading ? "—" : stats.bookCount}
          hint="Каталогт бүртгэгдсэн"
          icon={Library}
        />
        <StatCard
          label="Идэвхтэй зээл"
          value={isLoading ? "—" : stats.activeCount}
          hint="Одоо уншигчид дээр"
          icon={BookOpen}
        />
        <StatCard
          label="Хугацаа хэтэрсэн"
          value={isLoading ? "—" : stats.overdueCount}
          hint="Сануулга илгээх шаардлагатай"
          icon={AlertTriangle}
          tone="danger"
        />
        <StatCard
          label="Уншигч"
          value={isLoading ? "—" : stats.memberCount}
          hint="Бүртгэлтэй гишүүд"
          icon={Users}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-2xl border border-border/80 bg-card lg:col-span-3">
          <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
            <div>
              <h2 className="font-display text-lg text-foreground">Хугацаа хэтэрсэн зээл</h2>
              <p className="text-xs text-muted-foreground">Буцаах хугацаа өнгөрсөн номнууд</p>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link to="/loans">
                Бүгд
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" strokeWidth={2} />
              </Link>
            </Button>
          </div>
          {isLoading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((key) => (
                <Skeleton key={key} className="h-12 rounded-xl" />
              ))}
            </div>
          ) : stats.overdue.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">
              Хугацаа хэтэрсэн зээл байхгүй байна.
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {stats.overdue.map((loan) => (
                <li key={loan.id} className="flex items-center gap-4 px-5 py-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <Clock className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{loan.book_title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {loan.member_name} · {formatDate(loan.due_date)}
                    </p>
                  </div>
                  <StatusBadge tone="overdue">{daysLate(loan.due_date)} хоног</StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border/80 bg-card lg:col-span-2">
          <div className="border-b border-border/70 px-5 py-4">
            <h2 className="font-display text-lg text-foreground">Сүүлийн зээл</h2>
            <p className="text-xs text-muted-foreground">Шинээр олгосон зээлүүд</p>
          </div>
          {isLoading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((key) => (
                <Skeleton key={key} className="h-10 rounded-xl" />
              ))}
            </div>
          ) : stats.recent.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">Зээлийн бүртгэл хоосон байна.</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {stats.recent.map((loan) => (
                <li key={loan.id} className="px-5 py-4">
                  <p className="truncate text-sm font-medium text-foreground">{loan.book_title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {loan.member_name} · {formatDate(loan.borrowed_date)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}