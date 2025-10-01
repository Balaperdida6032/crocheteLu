import { NextRequest, NextResponse } from "next/server";

import { createRouteSupabaseClient } from "@/lib/supabase/route";

const DEFAULT_REDIRECT_PATH = "/";

const getSafeRedirect = (value: string | null) => {
  if (!value) {
    return null;
  }

  return value.startsWith("/") ? value : null;
};

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const nextParam = requestUrl.searchParams.get("next");
  const error = requestUrl.searchParams.get("error");
  const errorDescription = requestUrl.searchParams.get("error_description");

  const safeNext = getSafeRedirect(nextParam);
  const redirectPath = safeNext ?? DEFAULT_REDIRECT_PATH;

  if (error) {
    const loginUrl = new URL("/login", requestUrl.origin);

    if (safeNext) {
      loginUrl.searchParams.set("redirect", safeNext);
    }

    loginUrl.searchParams.set(
      "error",
      errorDescription ?? "No se pudo completar el inicio de sesion con Google."
    );

    return NextResponse.redirect(loginUrl);
  }

  if (code) {
    const supabase = await createRouteSupabaseClient();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      const loginUrl = new URL("/login", requestUrl.origin);

      if (safeNext) {
        loginUrl.searchParams.set("redirect", safeNext);
      }

      loginUrl.searchParams.set("error", exchangeError.message);

      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.redirect(new URL(redirectPath, requestUrl.origin));
}

export const dynamic = "force-dynamic";

