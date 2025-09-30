import Link from "next/link";
import type { User } from "@supabase/supabase-js";

import { UserMenu } from "@/components/layout/user-menu";
import { Button } from "@/components/ui/button";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const navItems = [
  { href: "/coleccion", label: "Coleccion" },
  { href: "/#destacados", label: "Destacados" },
  { href: "/#preguntas", label: "Preguntas frecuentes" },
];

const ADMIN_KEYWORDS = ["admin", "administrator", "administrador", "superuser"];

const isBooleanTrue = (value: unknown) => {
  if (value === true) return true;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return normalized === "true" || normalized === "1";
  }
  if (typeof value === "number") {
    return value === 1;
  }
  return false;
};

const containsAdminKeyword = (value: unknown): boolean => {
  if (!value) return false;
  if (typeof value === "string") {
    const normalized = value.toLowerCase();
    return ADMIN_KEYWORDS.some((keyword) => normalized.includes(keyword));
  }
  if (Array.isArray(value)) {
    return value.some((item) => containsAdminKeyword(item));
  }
  if (typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some((entry) => containsAdminKeyword(entry));
  }
  return false;
};

const isUserAdmin = (user: User | undefined) => {
  if (!user) {
    return false;
  }

  const booleanFlags = [
    user.app_metadata?.is_admin,
    user.user_metadata?.is_admin,
    user.app_metadata?.admin,
    user.user_metadata?.admin,
  ];

  if (booleanFlags.some(isBooleanTrue)) {
    return true;
  }

  const metadataCandidates: unknown[] = [
    user.app_metadata,
    user.user_metadata,
    (user.app_metadata?.claims as Record<string, unknown> | undefined) ?? null,
    (user.user_metadata?.claims as Record<string, unknown> | undefined) ?? null,
  ];

  return metadataCandidates.some((candidate) => containsAdminKeyword(candidate));
};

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
  const email = user?.email ?? "";

  const isAdmin = isUserAdmin(user);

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
          <UserMenu
            avatarUrl={avatarUrl}
            displayName={displayName}
            email={email}
            isAdmin={isAdmin}
          />
        ) : (
          <Button asChild size="sm" variant="outline">
            <Link href="/login">Iniciar sesion</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
