import { cookies } from "next/headers";
import {
  createServerActionClient,
  createServerComponentClient,
} from "@supabase/auth-helpers-nextjs";

import type { Database } from "./types";

export const createServerSupabaseClient = () =>
  createServerComponentClient<Database>({ cookies });

export const createServerActionSupabaseClient = () =>
  createServerActionClient<Database>({ cookies });
