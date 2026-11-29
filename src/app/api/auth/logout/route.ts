import { NextResponse, type NextRequest } from "next/server";
import { appUrl } from "@/lib/config";
import { clearSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  await clearSession();
  return NextResponse.redirect(`${appUrl(req.nextUrl.origin)}/`, 303);
}
