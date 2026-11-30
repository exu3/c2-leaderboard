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
    console.warn(
      `[webhook] rejected: ${req.nextUrl.searchParams.has("secret") ? "wrong secret" : "no secret in URL"}`,
    );
    return new Response("unauthorized", { status: 401 });
  }
  const raw = await req.text();
  let body: any = null;
  try {
    body = JSON.parse(raw);
  } catch {
    console.warn(`[webhook] body is not JSON (content-type ${req.headers.get("content-type")}): ${raw.slice(0, 300)}`);
  }
  // Docs show { data: { type, result } }; accept an unwrapped payload too.
  const data = body?.data ?? body;
  console.log(`[webhook] received ${data?.type ?? "unknown type"}`, raw.slice(0, 300));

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
    after(() =>
      syncMember(id).then((r) => console.log(`[webhook] synced member ${id}:`, JSON.stringify(r))),
    );
  } else {
    console.warn("[webhook] no member found in payload; nothing synced");
  }
  return Response.json({ ok: true });
}
