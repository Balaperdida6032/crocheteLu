import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface HeaderNavItem {
  href: string;
  label: string;
}

export interface HeaderProps {
  navItems: HeaderNavItem[];
  showUserMenu?: boolean;
  user?: {
    id: string;
    email?: string;
    user_metadata?: {
      avatar_url?: string;
      picture?: string;
      display_name?: string;
      full_name?: string;
      role?: string;
      is_admin?: boolean;
    };
  } | null;
  isAdmin?: boolean;
  customLogo?: React.ReactNode;
  customActions?: React.ReactNode;
}


export function Header({ 
  navItems, 
  showUserMenu = true, 
  user, 
  isAdmin = false, 
  customLogo,
  customActions 
}: HeaderProps) {
  const avatarUrl =
    (user?.user_metadata?.avatar_url as string | undefined) ??
    (user?.user_metadata?.picture as string | undefined) ??
    null;
  const displayName =
    (user?.user_metadata?.display_name as string | undefined)?.trim() ??
    (user?.user_metadata?.full_name as string | undefined)?.trim() ??
    user?.email ?? "Perfil";
  const avatarFallback = displayName.slice(0, 1).toUpperCase();

  const defaultLogo = (
    <Link className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl" href="/">
      <Image src="/images/logotipo.png" alt="Made ByLu" width={28} height={28} className="sm:w-8 sm:h-8" />
      <span className="hidden xs:inline">Made ByLu</span>
      <span className="xs:hidden">ByLu</span>
    </Link>
  );

  return (
    <header className="border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
        {customLogo || defaultLogo}
        
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          {navItems.map((item) => (
            <Link key={item.href} className="hover:text-foreground" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        
        {/* Menú móvil */}
        <div className="flex items-center gap-2 lg:hidden">
          <Popover>
            <PopoverTrigger asChild>
              <Button size="sm" variant="ghost" className="p-2">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Abrir menú</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-56 p-0">
              <div className="flex flex-col">
                {navItems.map((item) => (
                  <Link 
                    key={item.href} 
                    className="px-4 py-3 text-sm hover:bg-muted border-b border-border" 
                    href={item.href}
                  >
                    {item.label}
                  </Link>
                ))}
                {showUserMenu && user ? (
                  <>
                    <div className="border-t border-border">
                      <Link className="px-4 py-3 text-sm hover:bg-muted block border-b border-border" href="/profile">
                        Perfil
                      </Link>
                      <Link className="px-4 py-3 text-sm hover:bg-muted block border-b border-border" href="/profile/likes">
                        Me gustas
                      </Link>
                      {isAdmin && (
                        <Link className="px-4 py-3 text-sm hover:bg-muted block border-b border-border" href="/dashboard">
                          Dashboard
                        </Link>
                      )}
                    </div>
                    <div className="p-3">
                      <Button asChild className="w-full" variant="destructive" size="sm">
                        <Link href="/logout">Cerrar sesión</Link>
                      </Button>
                    </div>
                  </>
                ) : showUserMenu && !user ? (
                  <div className="p-3">
                    <Button asChild size="sm" variant="outline" className="w-full">
                      <Link href="/login">Iniciar sesión</Link>
                    </Button>
                  </div>
                ) : null}
              </div>
            </PopoverContent>
          </Popover>
        </div>
        
        {/* Menú desktop */}
        <div className="hidden lg:flex items-center gap-2">
          {customActions ? (
            customActions
          ) : showUserMenu && user ? (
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
                  <div className="flex flex-col">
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
                  <form action="/logout" method="POST">
                    <Button type="submit" className="w-full" variant="destructive">
                      Cerrar sesión
                    </Button>
                  </form>
                </div>
              </PopoverContent>
            </Popover>
          ) : showUserMenu && !user ? (
            <Button asChild size="sm" variant="outline">
              <Link href="/login">Iniciar sesión</Link>
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
