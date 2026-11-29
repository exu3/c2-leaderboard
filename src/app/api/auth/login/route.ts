import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { authorizeUrl } from "@/lib/concept2";
import { appUrl } from "@/lib/config";

export async function GET(req: NextRequest) {
  const state = randomBytes(16).toString("hex");
  const redirectUri = `${appUrl(req.nextUrl.origin)}/api/auth/callback`;
  const res = NextResponse.redirect(authorizeUrl(redirectUri, state));
  res.cookies.set("lb_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return res;
}
