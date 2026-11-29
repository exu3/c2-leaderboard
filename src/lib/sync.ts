import { CHALLENGE_END, CHALLENGE_START, COUNTED_TYPES } from "./config";
import { getResults, refreshToken } from "./concept2";
import { sql, type Member } from "./db";

function dayAfter(ymd: string) {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

async function validAccessToken(m: Member): Promise<string> {
  // Refresh if the token expires within the next hour.
  if (new Date(m.token_expires_at).getTime() > Date.now() + 60 * 60 * 1000) return m.access_token;
  const t = await refreshToken(m.refresh_token);
  const expires = new Date(Date.now() + t.expires_in * 1000).toISOString();
  await sql`update members
            set access_token = ${t.access_token}, refresh_token = ${t.refresh_token}, token_expires_at = ${expires}
            where id = ${m.id}`;
  return t.access_token;
}

/**
 * Re-pull a member's challenge-window workouts from Concept2 and replace what we have.
 * Full replace keeps edits and deletions in sync without trusting webhook payloads.
 */
export async function syncMember(memberId: string | number): Promise<{ ok: boolean; count?: number; error?: string }> {
  const rows = (await sql`select * from members where id = ${memberId}`) as Member[];
  const m = rows[0];
  if (!m) return { ok: false, error: "not a member" };
  try {
    const token = await validAccessToken(m);
    const results = await getResults(token, CHALLENGE_START, dayAfter(CHALLENGE_END));
    const counted = results.filter((r) => {
      const day = r.date.slice(0, 10);
      return (
        (COUNTED_TYPES as readonly string[]).includes(r.type) &&
        day >= CHALLENGE_START &&
        day <= CHALLENGE_END &&
        r.distance > 0
      );
    });
    await sql.transaction([
      sql`delete from workouts where member_id = ${m.id}`,
      ...counted.map(
        (r) => sql`insert into workouts (id, member_id, workout_date, type, distance)
                   values (${r.id}, ${m.id}, ${r.date}, ${r.type}, ${Math.round(r.distance)})
                   on conflict (id) do update set member_id = excluded.member_id,
                     workout_date = excluded.workout_date, type = excluded.type, distance = excluded.distance`,
      ),
      sql`update members set last_synced_at = now(), sync_error = null where id = ${m.id}`,
    ]);
    return { ok: true, count: counted.length };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    await sql`update members set sync_error = ${error.slice(0, 500)} where id = ${m.id}`;
    console.error(`sync failed for member ${m.id}:`, error);
    return { ok: false, error };
  }
}

export async function syncAll() {
  const ids = (await sql`select id from members`) as { id: string }[];
  const out: Record<string, unknown> = {};
  for (const { id } of ids) out[id] = await syncMember(id);
  return out;
}
