import { cookies } from "next/headers";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";

import type { Database } from "./types";

const resolveSupabaseRouteConfig = () => {
  const customDomain = process.env.NEXT_PUBLIC_SUPABASE_CUSTOM_DOMAIN?.trim();
  const fallbackUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseUrl = customDomain || fallbackUrl;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Faltan variables de entorno de Supabase para las rutas.");
  }

  return { supabaseUrl, supabaseAnonKey };
};

export const createRouteSupabaseClient = () => {
  const { supabaseUrl, supabaseAnonKey } = resolveSupabaseRouteConfig();
  return createRouteHandlerClient<Database>({ cookies }, {
    supabaseUrl,
    supabaseKey: supabaseAnonKey,
  });
};
