import Link from "next/link";
import { redirect } from "next/navigation";

import { ProfileForm } from "@/components/profile/profile-form";
import { Button } from "@/components/ui/button";
import { MainFooter } from "@/components/layout/main-footer";
import { MainHeader } from "@/components/layout/main-header";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const supabase = createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirect=/profile");
  }

  const user = session.user;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-6 py-12">
        <header className="space-y-2">
          <p className="text-sm text-muted-foreground">Tu cuenta</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Perfil</h1>
              <p className="text-sm text-muted-foreground">
                Edita tus datos visibles y actualiza tu foto de perfil para el panel.
              </p>
            </div>
          </div>
        </header>

        <ProfileForm
          email={user.email ?? ""}
          initialAvatar={(user.user_metadata?.avatar_url as string | undefined) ?? null}
          initialBio={(user.user_metadata?.bio as string | undefined) ?? ""}
          initialDisplayName={(user.user_metadata?.display_name as string | undefined) ?? ""}
        />
      </main>
    </div>
  );
}