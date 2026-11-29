import { after, type NextRequest } from "next/server";
import { sql } from "@/lib/db";
import { syncMember } from "@/lib/sync";

/**
 * Concept2 webhook (result-added / result-updated / result-deleted).
 * Concept2 doesn't sign webhooks, so the URL carries a secret and we never trust the
 * payload's numbers: we just re-sync that member straight from the API.
 */
export async function POST(req: NextRequest) {
  if (!process.env.WEBHOOK_SECRET || req.nextUrl.searchParams.get("secret") !== process.env.WEBHOOK_SECRET) {
    return new Response("unauthorized", { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const data = body?.data;

  let memberId: string | number | undefined;
  if (data?.type === "result-deleted") {
    const rows = (await sql`select member_id from workouts where id = ${Number(data.result_id) || 0}`) as {
      member_id: string;
    }[];
    memberId = rows[0]?.member_id;
  } else if (data?.result?.user_id) {
    memberId = Number(data.result.user_id);
  }

  if (memberId) {
    const id = memberId;
    after(() => syncMember(id).then(() => undefined));
  }
  return Response.json({ ok: true });
}
