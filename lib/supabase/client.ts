import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/types";

function createConfiguredClient(): SupabaseClient<Database, "public"> {
  const { url, anonKey } = getSupabaseConfig();

  return createClient<Database>(url, anonKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
    },
  }) as unknown as SupabaseClient<Database, "public">;
}

let browserClient: ReturnType<typeof createConfiguredClient> | undefined;

export function createBrowserSupabaseClient(): ReturnType<
  typeof createConfiguredClient
> {
  if (browserClient) {
    return browserClient;
  }

  browserClient = createConfiguredClient();

  return browserClient;
}
