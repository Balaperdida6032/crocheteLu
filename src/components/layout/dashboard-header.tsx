import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { Header, type HeaderNavItem } from "./header";
import { Button } from "@/components/ui/button";

const navItems: HeaderNavItem[] = [
  { href: "/dashboard", label: "Resumen" },
  { href: "/dashboard/products", label: "Productos" },
  { href: "/dashboard/categories", label: "Categorías" },
];

const signOut = async () => {
  "use server";
  const { createServerActionSupabaseClient } = await import("@/lib/supabase/server");
  const supabase = await createServerActionSupabaseClient();
  await supabase.auth.signOut();
  const { redirect } = await import("next/navigation");
  redirect("/login");
};

export async function DashboardHeader() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const customLogo = (
    <Link
      className="flex flex-col gap-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      href="/"
    >
      <span className="text-sm uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-foreground">
        Crochetelu
      </span>
      <span className="text-lg font-semibold">{user?.email}</span>
    </Link>
  );

  const customActions = (
    <div className="flex items-center gap-3">
      <Button asChild size="sm" variant="default">
        <Link href="/">Ir a la tienda</Link>
      </Button>
      <form action={signOut}>
        <Button size="sm" variant="outline">
          Cerrar sesión
        </Button>
      </form>
    </div>
  );

  return (
    <Header 
      navItems={navItems}
      user={user}
      showUserMenu={false}
      customLogo={customLogo}
      customActions={customActions}
    />
  );
}
