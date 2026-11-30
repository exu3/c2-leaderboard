import Link from "next/link";
import { redirect } from "next/navigation";
import { sql, type Member } from "@/lib/db";
import { DISPLAY_FORMATS, displayName, fmtMeters, fmtUsd } from "@/lib/format";
import { getLeaderboard } from "@/lib/leaderboard";
import { getSessionMemberId } from "@/lib/session";
import LocalTime from "../LocalTime";
import { deleteMe, saveSettings, syncNow } from "./actions";

export const dynamic = "force-dynamic";

export default async function MePage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string; saved?: string; synced?: string }>;
}) {
  const id = await getSessionMemberId();
  if (!id) redirect("/api/auth/login");
  const rows = (await sql`select * from members where id = ${id}`) as Member[];
  const m = rows[0];
  if (!m) redirect("/api/auth/login");

  const [{ all }, sp] = await Promise.all([
    getLeaderboard({ includeHidden: true }),
    searchParams,
  ]);
  const rank = all.findIndex((r) => r.id === m.id);
  const mine = all[rank];

  return (
    <>
      <header className="top">
        <div>
          <h1>{displayName(m.first_name, m.last_name, "full")}</h1>
          <div className="sub">
            {m.last_synced_at ? (
              <>
                Last synced{" "}
                <LocalTime iso={new Date(m.last_synced_at).toISOString()} />
              </>
            ) : (
              "Not synced yet"
            )}
          </div>
        </div>
        <Link className="btn secondary" href="/">
          Leaderboard
        </Link>
      </header>

      {sp.welcome && (
        <div className="card notice">
          <strong>You&apos;re on the board!</strong> Pick how your name appears
          below. And make sure to choose a charity on the front page of your{" "}
          <a href="https://log.concept2.com" target="_blank" rel="noreferrer">
            Concept2 Logbook
          </a>
          so your meters count towards fundraising.
        </div>
      )}
      {sp.saved && <div className="card notice">Settings saved.</div>}
      {sp.synced && <div className="card notice">Synced with Concept2.</div>}
      {m.sync_error && (
        <div className="card notice">
          The last sync with Concept2 failed. Try &ldquo;Sync now&rdquo;. If it
          keeps failing, <a href="/api/auth/login">reconnect your logbook</a>.
        </div>
      )}

      {mine && (
        <section className="stats">
          <div className="stat">
            <div className="v">{fmtMeters(mine.meters)}</div>
            <div className="l">challenge meters</div>
          </div>
          <div className="stat">
            <div className="v">{fmtUsd(mine.donation)}</div>
            <div className="l">your donation</div>
          </div>
          <div className="stat">
            <div className="v">#{rank + 1}</div>
            <div className="l">of {all.length}</div>
          </div>
        </section>
      )}

      <form className="card" action={saveSettings}>
        <h2>Settings</h2>
        <fieldset>
          <legend>Show my name as</legend>
          {DISPLAY_FORMATS.map((f) => (
            <label className="opt" key={f.value}>
              <input
                type="radio"
                name="display_format"
                value={f.value}
                defaultChecked={m.display_format === f.value}
              />
              {displayName(m.first_name, m.last_name, f.value)}
            </label>
          ))}
        </fieldset>
        <fieldset>
          <label className="opt">
            <input
              type="checkbox"
              name="is_kid_adaptive"
              defaultChecked={m.is_kid_adaptive}
            />
            I am an adaptive athlete or a kid. (donations start at 50k)
          </label>
          <label className="opt">
            <input type="checkbox" name="hidden" defaultChecked={m.hidden} />
            Hide my name from the leaderboard (meters still count toward the gym
            total)
          </label>
        </fieldset>
        <button className="btn" type="submit">
          Save
        </button>
      </form>

      <div className="card">
        <h2>Sync</h2>
        <p className="note">
          New workouts usually show up within a minute of reaching your logbook.
          If something looks off, sync manually.
        </p>
        <div className="row">
          <form action={syncNow}>
            <button className="btn secondary" type="submit">
              Sync now
            </button>
          </form>
          <form action="/api/auth/logout" method="post">
            <button className="btn secondary" type="submit">
              Log out
            </button>
          </form>
        </div>
      </div>

      <form className="card" action={deleteMe}>
        <h2>Leave the leaderboard</h2>
        <p className="note">
          Deletes your workouts and Concept2 connection from this site. Your
          Concept2 Logbook isn&apos;t affected.
        </p>
        <button className="btn danger" type="submit">
          Delete my data
        </button>
      </form>
    </>
  );
}
