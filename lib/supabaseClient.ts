"use client";

import { createBrowserClient } from "@supabase/ssr";

// A single browser Supabase client for the admin portal.
export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
