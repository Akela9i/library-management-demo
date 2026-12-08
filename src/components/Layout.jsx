import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowLeftRight, BookMarked, LayoutDashboard, Library, LogOut, Menu, Users } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/library";

const NAV = [
  { to: "/", label: "Хяналт", icon: LayoutDashboard },
  { to: "/books", label: "Номын сан", icon: Library },
  { to: "/members", label: "Уншигчид", icon: Users },
  { to: "/loans", label: "Зээлийн бүртгэл", icon: ArrowLeftRight },
];

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <BookMarked className="h-5 w-5" strokeWidth={1.5} />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-lg text-foreground">Номын сан</span>
        <span className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Удирдлагын систем
        </span>
      </span>
    </Link>
  );
}

function NavLinks({ onNavigate }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <nav className="space-y-1">
      {NAV.map((item) => {
        const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200",
              active
                ? "bg-primary text-primary-foreground shadow-[0_8px_20px_-12px_rgba(31,58,45,0.9)]"
                : "text-foreground/65 hover:bg-secondary hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Account() {
  const { user, logout } = useAuth();
  const name = user?.full_name || user?.email || "Хэрэглэгч";
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-foreground/70">
          {initials(name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={logout}
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          aria-label="Гарах"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
        </Button>
      </div>
    </div>
  );
}

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-border/70 bg-sidebar px-5 py-7 lg:flex">
        <Brand />
        <div className="mt-10 flex-1">
          <p className="mb-3 px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground/80">
            Меню
          </p>
          <NavLinks />
        </div>
        <Account />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border/70 bg-background/90 px-5 py-3.5 backdrop-blur lg:hidden">
        <Brand />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Меню">
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 bg-sidebar px-5 py-7">
            <SheetTitle className="sr-only">Меню</SheetTitle>
            <Brand />
            <div className="mt-8">
              <NavLinks onNavigate={() => setOpen(false)} />
            </div>
            <div className="mt-8">
              <Account />
            </div>
          </SheetContent>
        </Sheet>
      </header>

      <main className="lg:pl-72">
        <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-8 lg:px-10 lg:pt-12">{children}</div>
      </main>
    </div>
  );
}