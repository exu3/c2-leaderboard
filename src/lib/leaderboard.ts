import { sql, type DisplayFormat } from "./db";
import { donationFor, thresholdMeters } from "./donation";
import { displayName } from "./format";

export type Row = {
  id: string;
  name: string;
  meters: number; // challenge meters (BikeErg halved)
  workouts: number;
  threshold: number;
  donation: number;
};

export async function getLeaderboard(opts: { includeHidden?: boolean } = {}) {
  const rows = (await sql`
    select m.id, m.first_name, m.last_name, m.display_format, m.is_kid_adaptive, m.hidden,
           coalesce(sum(case when w.type = 'bike' then w.distance / 2.0 else w.distance end), 0)::float8 as meters,
           count(w.id)::int as workouts
    from members m
    left join workouts w on w.member_id = m.id
    group by m.id
    order by meters desc, m.created_at asc
  `) as {
    id: string;
    first_name: string;
    last_name: string;
    display_format: DisplayFormat;
    is_kid_adaptive: boolean;
    hidden: boolean;
    meters: number;
    workouts: number;
  }[];

  const all: (Row & { hidden: boolean })[] = rows.map((r) => ({
    id: r.id,
    name: displayName(r.first_name, r.last_name, r.display_format),
    meters: r.meters,
    workouts: r.workouts,
    threshold: thresholdMeters(r.is_kid_adaptive),
    donation: donationFor(r.meters, r.is_kid_adaptive),
    hidden: r.hidden,
  }));
  const visible = opts.includeHidden ? all : all.filter((r) => !r.hidden);
  // Totals include everyone (hidden members still raise money).
  const totals = {
    meters: all.reduce((s, r) => s + r.meters, 0),
    donation: all.reduce((s, r) => s + r.donation, 0),
    participants: all.length,
  };
  return { rows: visible, all, totals };
}
