import { Link, redirect } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { authQuery } from "@/lib/AuthContext";

export async function requireSignedIn({ context }) {
  const auth = await context.queryClient.ensureQueryData(authQuery);
  if (!auth.user) throw redirect({ to: "/login" });
  return { user: auth.user };
}

export function AuthGateError({ error }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5">
      <section className="max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 text-center">
        <h1 className="font-display text-xl">Нэвтрэх шаардлагатай</h1>
        <p className="text-sm text-muted-foreground">{error?.message || "Энэ хуудсыг үзэхийн тулд нэвтэрнэ үү."}</p>
        <Button asChild className="rounded-xl">
          <Link to="/login">Нэвтрэх</Link>
        </Button>
      </section>
    </main>
  );
}
