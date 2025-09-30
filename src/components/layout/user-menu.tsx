"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface UserMenuProps {
  avatarUrl: string | null;
  displayName: string;
  email: string;
  isAdmin: boolean;
}

export function UserMenu({ avatarUrl, displayName, email, isAdmin }: UserMenuProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await fetch("/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    });
  };

  const displayInitial = displayName.slice(0, 1).toUpperCase();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center gap-3 rounded-full px-2 py-1 text-left hover:bg-muted"
        >
          <div className="relative h-10 w-10 overflow-hidden rounded-full border border-border bg-muted">
            {avatarUrl ? (
              <Image alt={displayName} fill src={avatarUrl} className="object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-sm font-semibold uppercase text-muted-foreground">
                {displayInitial}
              </span>
            )}
          </div>
          <div className="flex flex-col text-start">
            <span className="text-sm font-medium text-foreground">{displayName}</span>
            <span className="text-xs text-muted-foreground">{email}</span>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 space-y-2 p-3">
        <div className="pb-2 text-sm">
          <p className="font-medium text-foreground">Hola, {displayName}</p>
          <p className="text-muted-foreground">Gestiona tu cuenta</p>
        </div>
        <nav className="grid gap-1 text-sm">
          <Button asChild variant="ghost" className="justify-start gap-2">
            <Link href="/profile">Perfil</Link>
          </Button>
          <Button asChild variant="ghost" className="justify-start gap-2">
            <Link href="/profile#likes">Me gustas</Link>
          </Button>
          {isAdmin ? (
            <Button asChild variant="ghost" className="justify-start gap-2">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : null}
          <Button
            onClick={handleLogout}
            variant="destructive"
            disabled={isPending}
            className="justify-start gap-2"
          >
            {isPending ? "Cerrando..." : "Cerrar sesion"}
          </Button>
        </nav>
      </PopoverContent>
    </Popover>
  );
}
