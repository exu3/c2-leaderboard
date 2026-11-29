import type { NextRequest } from "next/server";
import { syncAll } from "@/lib/sync";

export const maxDuration = 300;

// Daily safety-net sync (Vercel Cron sends `Authorization: Bearer $CRON_SECRET`).
export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("unauthorized", { status: 401 });
  }
  return Response.json(await syncAll());
}
