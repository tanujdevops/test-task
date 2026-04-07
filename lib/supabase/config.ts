export class MissingSupabaseEnvError extends Error {
  constructor(readonly missingKeys: string[]) {
    super(
      `Missing Supabase environment variables: ${missingKeys.join(", ")}`
    );
    this.name = "MissingSupabaseEnvError";
  }
}

export function getSupabaseConfig(): {
  anonKey: string;
  url: string;
} {
  const env = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  } as const;

  const missingKeys = Object.entries(env)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missingKeys.length > 0) {
    throw new MissingSupabaseEnvError(missingKeys);
  }

  return {
    url: env.NEXT_PUBLIC_SUPABASE_URL as string,
    anonKey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
  };
}
