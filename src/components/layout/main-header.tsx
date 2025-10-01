import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { createServerActionSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";

const navItems = [
  { href: "/coleccion", label: "Coleccion" }, 
  { href: "/pedido", label: "Realizar Pedido" },
];

const signOut = async () => {
  "use server";
  const supabase = await createServerActionSupabaseClient();
  await supabase.auth.signOut();
  redirect("/login");
};

export async function MainHeader() {
  const supabase = await createServerSupabaseClient();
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
  
  // Verificar si el usuario es admin
  const isAdmin = user?.user_metadata?.role === 'admin' || 
                  user?.user_metadata?.is_admin === true ||
                  user?.email === 'bartaburuagustin@gmail.com' ||
                  user?.email === 'admin@crochetelu.com';

  return (
    <header className="border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-foreground" href="/">
        <Image src="/images/logotipo.png" alt="Made ByLu" width={32} height={32} />
          Made ByLu
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
          {navItems.map((item) => (
            <Link key={item.href} className="hover:text-foreground" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        {user ? (
          <Popover>
            <PopoverTrigger asChild>
              <button className="flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-left text-sm font-medium text-foreground hover:bg-muted/70">
                <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
                  {avatarUrl ? (
                    <Image alt={displayName} height={36} src={avatarUrl} width={36} />
                  ) : (
                    <span className="text-sm font-semibold uppercase text-muted-foreground">{avatarFallback}</span>
                  )}
                </div>
                <div className="hidden sm:flex sm:flex-col">
                  <span>{displayName}</span>
                  <span className="text-xs text-muted-foreground">{user.email}</span>
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-56 p-0" sideOffset={12}>
              <div className="flex flex-col gap-1 p-3 text-sm">
                <p className="text-xs font-semibold text-muted-foreground">Hola, {displayName}</p>
                <p className="text-xs text-muted-foreground">Gestiona tu cuenta</p>
              </div>
              <div className="flex flex-col">
                <Link className="px-3 py-2 text-sm hover:bg-muted" href="/profile">
                  Perfil
                </Link>
                <Link className="px-3 py-2 text-sm hover:bg-muted" href="/profile/likes">
                  Me gustas
                </Link>
                {isAdmin && (
                  <Link className="px-3 py-2 text-sm hover:bg-muted" href="/dashboard">
                    Dashboard
                  </Link>
                )}
              </div>
              <div className="border-t border-border p-3">
                <form action={signOut}>
                  <Button className="w-full" type="submit" variant="destructive">
                    Cerrar sesion
                  </Button>
                </form>
              </div>
            </PopoverContent>
          </Popover>
        ) : (
          <Button asChild size="sm" variant="outline">
            <Link href="/login">Iniciar sesion</Link>
          </Button>
        )}
      </div>
    </header>
  );
}