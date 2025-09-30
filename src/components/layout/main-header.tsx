import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const navItems = [
  { href: "/coleccion", label: "Coleccion" },
  { href: "/#destacados", label: "Destacados" },
  { href: "/#preguntas", label: "Preguntas frecuentes" },
];

export async function MainHeader() {
  const supabase = createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const user = session?.user;
  const avatarUrl =
    (user?.user_metadata?.avatar_url as string | undefined) ??
    (user?.user_metadata?.picture as string | undefined) ??
    null;
  const displayName =
    (user?.user_metadata?.display_name as string | undefined)?.trim() ??
    (user?.user_metadata?.full_name as string | undefined)?.trim() ??
    user?.email ?? "Perfil";
  const avatarFallback = displayName.slice(0, 1).toUpperCase();

  return (
    <header className="border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link className="text-2xl font-semibold tracking-tight text-foreground" href="/">
          Crochetelu
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
          {navItems.map((item) => (
            <Link key={item.href} className="hover:text-foreground" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        {user ? (
          <Link className="flex items-center gap-2" href="/profile">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
              {avatarUrl ? (
                <Image alt={displayName} height={40} src={avatarUrl} width={40} />
              ) : (
                <span className="text-sm font-semibold uppercase text-muted-foreground">{avatarFallback}</span>
              )}
            </div>
            <span className="text-sm font-medium text-foreground">{displayName}</span>
          </Link>
        ) : (
          <Button asChild size="sm" variant="outline">
            <Link href="/login">Iniciar sesion</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
