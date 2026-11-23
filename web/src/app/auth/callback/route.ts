import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

/** OAuth (PKCE) return: exchange the code for a session, then route new users to onboarding. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  if (!code) return NextResponse.redirect(`${origin}/?signin=failed`);

  const supabase = await supabaseServer();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(`${origin}/?signin=failed`);

  const { data: profile } = await supabase.from("profiles").select("onboarded_at").maybeSingle();
  return NextResponse.redirect(`${origin}${profile?.onboarded_at ? "/home" : "/onboarding"}`);
}
