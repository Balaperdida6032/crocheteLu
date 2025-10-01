import { NextResponse } from "next/server";

import type { Session } from "@supabase/supabase-js";

import { createRouteSupabaseClient } from "@/lib/supabase/route";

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

  let role =
    (session.user.app_metadata?.role as string | undefined) ??
    (session.user.user_metadata?.role as string | undefined) ??
    null;

  if (role !== "admin") {
    const { data: record } = await supabase
      .from("users")
      .select("role")
      .eq("id", session.user.id)
      .single();

    if (record?.role) {
      role = record.role as string;
    }
  }

  if (role !== "admin") {
    return {
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
      session,
      role,
    };
  }

  return { response: null, session, role };
};
