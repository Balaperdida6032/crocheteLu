import { NextResponse } from "next/server";

import type { User } from "@supabase/supabase-js";

import { createRouteSupabaseClient } from "@/lib/supabase/route";
import { isUserAdmin } from "@/lib/utils";

interface AdminCheck {
  response: NextResponse | null;
  user: User | null;
  role: string | null;
}

export const requireAdminSession = async (): Promise<AdminCheck> => {
  const supabase = await createRouteSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    return {
      response: NextResponse.json({ error: error.message }, { status: 500 }),
      user: null,
      role: null,
    };
  }

  if (!user) {
    return {
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      user: null,
      role: null,
    };
  }

  // Usar la función centralizada para verificar si es admin
  const isAdmin = isUserAdmin(user);

  if (!isAdmin) {
    return {
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
      user,
      role: null,
    };
  }

  return { response: null, user, role: "admin" };
};
