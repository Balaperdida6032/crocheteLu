"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, LogIn, Mail, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClientSupabase } from "@/lib/supabase/client";

const GOOGLE_PROVIDER = "google";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const oauthErrorMessage = searchParams.get("error");
  const activeErrorMessage = errorMessage ?? oauthErrorMessage;

  const handleEmailLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    const supabase = createClientSupabase();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMessage(error.message);
      setLoading(false);
      return;
    }

    router.push(redirectTo);
    router.refresh();
  };

  const handleGoogleLogin = async () => {
    setErrorMessage(null);

    const supabase = createClientSupabase();
    const origin = window.location.origin;
    const callbackUrl = new URL("/auth/callback", origin);

    if (redirectTo) {
      callbackUrl.searchParams.set("next", redirectTo);
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: GOOGLE_PROVIDER,
      options: {
        redirectTo: callbackUrl.toString(),
      },
    });

    if (error) {
      setErrorMessage(error.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">Inicia sesion</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Administracion exclusiva para el equipo de Crochetelu.
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleEmailLogin}>
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4" /> Correo electronico
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="admin@crochetelu.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="flex items-center gap-2 text-sm">
              <Lock className="h-4 w-4" /> Contrasena
            </Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="********"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          {activeErrorMessage ? (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {activeErrorMessage}
            </p>
          ) : null}

          <Button className="w-full" disabled={loading} type="submit">
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="mr-2 h-4 w-4" />
            )}
            {loading ? "Ingresando..." : "Iniciar sesion"}
          </Button>
        </form>

        <div className="mt-8">
          <Button className="w-full" onClick={handleGoogleLogin} type="button" variant="outline">
            <LogIn className="mr-2 h-4 w-4" /> Iniciar sesion con Google
          </Button>
        </div>

        <p className="mt-10 text-center text-sm text-muted-foreground">
          Aun no tienes una cuenta?{" "}
          <Link className="text-primary underline-offset-4 hover:underline" href="/register">
            Registrate
          </Link>
        </p>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <LoginForm />
    </Suspense>
  );
}


