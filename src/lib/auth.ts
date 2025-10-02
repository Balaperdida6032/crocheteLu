import { NextResponse } from "next/server";

import type { Session } from "@supabase/supabase-js";

import { createRouteSupabaseClient } from "@/lib/supabase/route";
import { isUserAdmin } from "@/lib/utils";

interface AdminCheck {
  response: NextResponse | null;
  session: Session | null;
  role: string | null;
}

export const requireAdminSession = async (): Promise<AdminCheck> => {
  const supabase = await createRouteSupabaseClient();
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    return {
      response: NextResponse.json({ error: error.message }, { status: 500 }),
      session: null,
      role: null,
    };
  }

  if (!session) {
    return {
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      session: null,
      role: null,
    };
  }

  // Usar la función centralizada para verificar si es admin
  const isAdmin = isUserAdmin(session.user);

  if (!isAdmin) {
    return {
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
      session,
      role: null,
    };
  }

  return { response: null, session, role: "admin" };
};
