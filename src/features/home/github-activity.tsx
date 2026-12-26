import { cacheLife } from "next/cache";
import { Suspense } from "react";
import { Section } from "../../components/ui";

const username = "mrfarvees-official";
const profile = `https://github.com/${username}`;
const month = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });

async function getCalendar() {
  "use cache";
  cacheLife("hours");

  try {
    const response = await fetch(`https://github.com/users/${username}/contributions`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const html = await response.text();
    // GitHub returns cells grouped by weekday and associates each count by tooltip ID.
    const counts = new Map<string, number>();
    for (const match of html.matchAll(/<tool-tip\b[^>]*\bfor="(contribution-day-component-[\d-]+)"[^>]*>\s*(No|[\d,]+) contributions?/gi)) {
      counts.set(match[1], match[2] === "No" ? 0 : Number(match[2].replaceAll(",", "")));
    }
    const days = [];
    for (const cell of html.matchAll(/<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
      const id = cell[0].match(/\bid="([^"]+)"/)?.[1];
      const level = cell[0].match(/data-level="([0-4])"/)?.[1];
      const count = id && counts.get(id);
      if (!level || typeof count !== "number" || !Number.isFinite(count)) return null;
      days.push({ date: cell[1], level, count });
    }
    if (!days.length) return null;
    return days.sort((a,b) => a.date.localeCompare(b.date));
  } catch {
    return null;
  }
}

async function Calendar() {
  const days = await getCalendar();
  if (!days) return <p>Activity is temporarily unavailable. View contributions on GitHub.</p>;
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const offset = new Date(days[0].date).getUTCDay();
  const weeks = Math.ceil((days.length + offset) / 7);
  return (
    <>
      <p>{total.toLocaleString("en-US")} contributions in the last year</p>
      <div className="calendar-scroll" dir="rtl" tabIndex={0} role="region" aria-label="Daily GitHub contributions, most recent weeks on the right">
        <div className="calendar-days" dir="ltr" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
          {days.map(({ date, count, level }, i) => {
            const column = Math.floor((i + offset) / 7) + 1;
            const label = `${date}: ${count} contribution${count === 1 ? "" : "s"}`;
            return (
              <div key={date} style={{ gridColumn: column, gridRow: (i + offset) % 7 + 2 }}>
                {date.endsWith("-01") && column < weeks && <span>{month.format(new Date(date))}</span>}
                <div className="activity-day" data-level={level} role="img" aria-label={label} title={label}/>
              </div>
            );
          })}
        </div>
      </div>
      <div className="calendar-key" aria-hidden="true">Less
        {[0,1,2,3,4].map(level => <span key={level} className="activity-day" data-level={level}/>)}
        More
      </div>
    </>
  );
}

export function GitHubActivity() {
  return (
    <Section id="github" title="GitHub activity">
      <div className="calendar-panel panel">
        <a className="text-link" href={profile}>@{username} ↗</a>
        <Suspense fallback={<p>Loading contributions…</p>}>
          <Calendar/>
        </Suspense>
      </div>
    </Section>
  );
}
