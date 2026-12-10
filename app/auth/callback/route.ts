import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "../../../lib/supabase/env";
import { createClient } from "../../../lib/supabase/server";

// Ters vekil (Cloudflare Tunnel, Coolify) arkasında request.url konteynerin iç adresini
// gösterebilir; bu yüzden origin, isteğin başlıklarından okunur.
function getOrigin(request: NextRequest) {
  const first = (name: string) => request.headers.get(name)?.split(",")[0].trim();
  const host = first("x-forwarded-host") ?? first("host");
  const protocol = first("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  return host ? `${protocol}://${host}` : request.nextUrl.origin;
}

export async function GET(request: NextRequest) {
  const origin = getOrigin(request);
  const code = request.nextUrl.searchParams.get("code");

  if (code && isSupabaseConfigured) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/`);
  }

  return NextResponse.redirect(`${origin}/login?error=callback`);
}
