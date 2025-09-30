import { redirect } from "next/navigation";

import { createRouteSupabaseClient } from "@/lib/supabase/route";

export async function POST() {
  const supabase = createRouteSupabaseClient();

  await supabase.auth.signOut({ scope: "local" });

  redirect("/login");
}
