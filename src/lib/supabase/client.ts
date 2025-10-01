"use client";

import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "./types";

const resolveSupabaseClientConfig = () => {
  const customDomain = process.env.NEXT_PUBLIC_SUPABASE_CUSTOM_DOMAIN?.trim();
  const fallbackUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseUrl = customDomain || fallbackUrl;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Faltan variables de entorno de Supabase para el cliente.");
  }

  return { supabaseUrl, supabaseAnonKey };
};

export const createClientSupabase = () => {
  const { supabaseUrl, supabaseAnonKey } = resolveSupabaseClientConfig();

  return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);
};
