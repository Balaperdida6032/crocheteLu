import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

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

export const createRouteSupabaseClient = async () => {
  const { supabaseUrl, supabaseAnonKey } = resolveSupabaseRouteConfig();
  
  const cookieStore = await cookies();
  
  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // The `setAll` method was called from a Route Handler.
          // This can be ignored if you have middleware refreshing
          // user sessions.
        }
      },
    },
  });
};
