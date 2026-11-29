import { NextResponse, type NextRequest } from "next/server";
import { exchangeCode, getMe } from "@/lib/concept2";
import { appUrl } from "@/lib/config";
import { sql } from "@/lib/db";
import { setSession } from "@/lib/session";
import { syncMember } from "@/lib/sync";

export async function GET(req: NextRequest) {
  const base = appUrl(req.nextUrl.origin);
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const expected = req.cookies.get("lb_oauth_state")?.value;

  if (!code || !state || state !== expected) {
    return NextResponse.redirect(`${base}/?error=login`);
  }

  try {
    const token = await exchangeCode(code, `${base}/api/auth/callback`);
    const me = await getMe(token.access_token);
    const expires = new Date(Date.now() + token.expires_in * 1000).toISOString();

    // Keep display preferences if the member reconnects.
    await sql`
      insert into members (id, first_name, last_name, access_token, refresh_token, token_expires_at)
      values (${me.id}, ${me.first_name ?? ""}, ${me.last_name ?? ""}, ${token.access_token}, ${token.refresh_token}, ${expires})
      on conflict (id) do update set
        first_name = excluded.first_name, last_name = excluded.last_name,
        access_token = excluded.access_token, refresh_token = excluded.refresh_token,
        token_expires_at = excluded.token_expires_at, sync_error = null`;

    await syncMember(me.id);
    await setSession(me.id);
  } catch (e) {
    console.error("OAuth callback failed:", e);
    return NextResponse.redirect(`${base}/?error=login`);
  }

  const res = NextResponse.redirect(`${base}/me?welcome=1`);
  res.cookies.delete("lb_oauth_state");
  return res;
}
