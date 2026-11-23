/** Supabase is optional: without env values the app runs in demo (mock) mode. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const isSupabaseConfigured = () =>
  SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("your-project-ref") && SUPABASE_ANON_KEY.length > 20;

/** Routes that need a signed-in user (checked on the server in proxy.ts). */
const PROTECTED = ["/home", "/plan", "/library", "/challenges", "/coach", "/nutrition", "/settings", "/session", "/onboarding"];
export const isProtectedPath = (path: string) => PROTECTED.some((p) => path === p || path.startsWith(p + "/"));
