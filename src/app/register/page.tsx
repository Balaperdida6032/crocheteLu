"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus, Mail, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TermsModal } from "@/components/ui/terms-modal";
import { createClientSupabase } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"terms" | "privacy">("terms");

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!acceptTerms) {
      setErrorMessage("Debe aceptar los términos y condiciones y la política de privacidad para continuar.");
      return;
    }
    
    setLoading(true);
    setErrorMessage(null);
    setInfoMessage(null);

    const supabase = createClientSupabase();
    const origin = window.location.origin;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/login`,
      },
    });

    if (error) {
      setErrorMessage(error.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push("/dashboard");
      router.refresh();
      return;
    }

    setInfoMessage(
      "Revisa tu correo para confirmar la cuenta antes de iniciar sesion.",
    );
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">Crea tu cuenta</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Configura credenciales para acceder al panel de Crochetelu.
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleRegister}>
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
              autoComplete="new-password"
              placeholder="********"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-start space-x-2">
              <input
                id="terms"
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label htmlFor="terms" className="text-sm text-muted-foreground">
                Acepto los{" "}
                <button
                  type="button"
                  onClick={() => {
                    setModalType("terms");
                    setTermsModalOpen(true);
                  }}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  términos y condiciones
                </button>{" "}
                y la{" "}
                <button
                  type="button"
                  onClick={() => {
                    setModalType("privacy");
                    setPrivacyModalOpen(true);
                  }}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  política de privacidad
                </button>
              </label>
            </div>
          </div>

          {errorMessage ? (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {errorMessage}
            </p>
          ) : null}

          {infoMessage ? (
            <p className="rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-primary">
              {infoMessage}
            </p>
          ) : null}

          <Button className="w-full" disabled={loading} type="submit">
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="mr-2 h-4 w-4" />
            )}
            {loading ? "Creando..." : "Crear cuenta"}
          </Button>
        </form>

        <p className="mt-10 text-center text-sm text-muted-foreground">
          Ya tienes una cuenta?{" "}
          <Link className="text-primary underline-offset-4 hover:underline" href="/login">
            Inicia sesion
          </Link>
        </p>
      </main>

      <TermsModal
        open={termsModalOpen}
        onOpenChange={setTermsModalOpen}
        type={modalType}
      />
      <TermsModal
        open={privacyModalOpen}
        onOpenChange={setPrivacyModalOpen}
        type={modalType}
      />
    </div>
  );
}
