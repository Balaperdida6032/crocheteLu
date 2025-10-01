import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  createServerActionSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";

const ADMIN_ROLE = "admin";

const navItems = [
  { href: "/dashboard", label: "Resumen" },
  { href: "/dashboard/products", label: "Productos" },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirect=/dashboard");
  }

  const metadataRole =
    (session.user.app_metadata?.role as string | undefined) ??
    (session.user.user_metadata?.role as string | undefined) ??
    null;

  let role = metadataRole;

  if (!role) {
    const { data, error } = await supabase
      .from("users")
      .select("role")
      .eq("id", session.user.id)
      .single();

    if (!error && data?.role) {
      role = data.role as string;
    }
  }

  if (role !== ADMIN_ROLE) {
    redirect("/");
  }

  const signOut = async () => {
    "use server";

    const actionClient = await createServerActionSupabaseClient();
    await actionClient.auth.signOut();
    redirect("/login");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link
            className="flex flex-col gap-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            href="/"
          >
            <span className="text-sm uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-foreground">
              Crochetelu
            </span>
            <span className="text-lg font-semibold">{session.user.email}</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
            {navItems.map((item) => (
              <Link key={item.href} className="hover:text-foreground" href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Button asChild size="sm" variant="default">
              <Link href="/">Ir a la tienda</Link>
            </Button>
            <form action={signOut}>
              <Button size="sm" variant="outline">
                Cerrar sesion
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
