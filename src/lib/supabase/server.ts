import { cookies } from "next/headers";
import {
  createServerActionClient,
  createServerComponentClient,
} from "@supabase/auth-helpers-nextjs";

import type { Database } from "./types";

const resolveSupabaseConfig = () => {
  const customDomain = process.env.NEXT_PUBLIC_SUPABASE_CUSTOM_DOMAIN?.trim();
  const fallbackUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseUrl = customDomain || fallbackUrl;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Faltan variables de entorno de Supabase para el servidor.");
  }

  return { supabaseUrl, supabaseAnonKey };
};

export const createServerSupabaseClient = () => {
  const { supabaseUrl, supabaseAnonKey } = resolveSupabaseConfig();
  return createServerComponentClient<Database>({ cookies }, {
    supabaseUrl,
    supabaseKey: supabaseAnonKey,
  });
};

export const createServerActionSupabaseClient = () => {
  const { supabaseUrl, supabaseAnonKey } = resolveSupabaseConfig();
  return createServerActionClient<Database>({ cookies }, {
    supabaseUrl,
    supabaseKey: supabaseAnonKey,
  });
};
