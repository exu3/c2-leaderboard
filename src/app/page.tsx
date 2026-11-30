import Link from "next/link";
import { CHALLENGE_END, CHALLENGE_START, GYM_NAME } from "@/lib/config";
import { fmtMeters, fmtUsd } from "@/lib/format";
import { getLeaderboard } from "@/lib/leaderboard";
import { getSessionMemberId } from "@/lib/session";
import { randomFlavor } from "@/lib/flavor";
import Flavor from "./Flavor";

export const dynamic = "force-dynamic";

const fmtDate = (ymd: string) =>
  new Date(`${ymd}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ rows, totals }, meId, { error }] = await Promise.all([
    getLeaderboard(),
    getSessionMemberId(),
    searchParams,
  ]);

  return (
    <>
      <header className="top">
        <div>
          <h1>C2 Holiday Challenge: {GYM_NAME}</h1>
          <div className="sub">
            From {fmtDate(CHALLENGE_START)} to {fmtDate(CHALLENGE_END)}, RowErg,
            SkiErg &amp; BikeErg (bike meters count as half)
          </div>
          <Flavor initial={randomFlavor()} />
        </div>
        {meId ? (
          <Link className="btn secondary" href="/me">
            My settings
          </Link>
        ) : (
          <a className="btn" href="/api/auth/login">
            Join
          </a>
        )}
      </header>

      {error && (
        <div className="card notice">
          Couldn&apos;t connect to Concept2. Please try again. Contact Ella
          (ella at ella dot cx) if the problem persists.
        </div>
      )}

      <section className="stats">
        <div className="stat">
          <div className="v">{fmtMeters(totals.meters)}</div>
          <div className="l">gym meters</div>
        </div>
        <div className="stat">
          <div className="v raised">{fmtUsd(totals.donation)}</div>
          <div className="l">raised</div>
        </div>
        <div className="stat">
          <div className="v">{totals.participants}</div>
          <div className="l">participants</div>
        </div>
      </section>

      {rows.length === 0 ? (
        <div className="card empty">
          No one&apos;s on the board yet.{" "}
          <a href="/api/auth/login">Connect your Concept2 Logbook</a> to be
          first.
        </div>
      ) : (
        <ol className="board">
          {rows.map((r, i) => {
            const pct = Math.min(100, (r.meters / r.threshold) * 100);
            const done = r.meters >= r.threshold;
            return (
              <li key={r.id} className={r.id === meId ? "me" : undefined}>
                <span className="rank">{i + 1}</span>
                <span className="name">{r.name}</span>
                <span className="meters">{fmtMeters(r.meters)} m</span>
                <div className="detail">
                  <div
                    className={`bar${done ? " done" : ""}`}
                    title={`${Math.floor(pct)}% of ${r.threshold / 1000}k`}
                  >
                    <span style={{ width: `${pct}%` }} />
                  </div>
                  <span className={`money${done ? " on" : ""}`}>
                    {done
                      ? fmtUsd(r.donation)
                      : `${fmtMeters(r.threshold - r.meters)} m to ${r.threshold / 1000}k`}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <footer className="rules">
        <p>
          How fundraising works: once you reach 100k (50k for kids and adaptive
          athletes), Concept2 donates $0.02/km for the first 100km and $0.04/km
          for every kilometer after. BikeErg meters count half. Your meters only
          count if you have picked a charity on the front page of your{" "}
          <a href="https://log.concept2.com" target="_blank" rel="noreferrer">
            Concept2 Logbook
          </a>
          . Dollar amounts here are estimates. See Logbook for official totals.
        </p>
        <p>
          For leaderboard issues or questions, contact me via email at ella dot
          cx.
        </p>
      </footer>
    </>
  );
}
