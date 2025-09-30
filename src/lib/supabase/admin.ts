import { createClient } from "@supabase/supabase-js";

import type { Database } from "./types";

const customDomain = process.env.NEXT_PUBLIC_SUPABASE_CUSTOM_DOMAIN?.trim();
const fallbackUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const supabaseUrl = customDomain || fallbackUrl;

export const createSupabaseAdminClient = () => {
  if (!supabaseUrl) {
    throw new Error("Missing Supabase URL env variable");
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!serviceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY env variable");
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
    },
  });
};
