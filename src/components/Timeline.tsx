import { useMemo, useState } from "react";
import { fyLabel, longDate } from "../domain/format";
import { groupBy } from "../domain/groupBy";
import type { Report, TimelineEvent } from "../domain/types";
import { useEvidence } from "./evidenceContext";
import { FilingRecord } from "./FilingRecord";
import { CATEGORY } from "./labels";
import { ShowMore } from "./ShowMore";
import { Text } from "./Text";

export function Timeline({ report }: { report: Report }) {
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => [...groupBy(report.timeline, (e) => CATEGORY[e.kind])].map(([name, events]) => ({ name, total: events.length })), [report]);
  const events = useMemo(() => report.timeline.filter((e) => category === "All" || CATEGORY[e.kind] === category), [report, category]);
  const undated = events.filter((e) => !e.date);
  return (
    <section id="timeline" className="section" aria-labelledby="timeline-title">
      <h2 id="timeline-title">Timeline</h2>
      <p className="lead">Dates are filing dates. The file does not say when an event took effect, which can be earlier. Names and amounts come from the filings, and anything this report worked out is marked “Calculated”. Open an event to see its filing.</p>
      {!report.timeline.length ? <p>There are no filings to place on a timeline.</p> : (
        <>
          <div className="chips" role="group" aria-label="Show events about">
            <button type="button" aria-pressed={category === "All"} onClick={() => setCategory("All")}>All</button>
            {categories.map(({ name, total }) => (
              <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>{name} <span className="chip-count">{total.toLocaleString("en-IN")}</span></button>
            ))}
          </div>
          <ShowMore key={category} items={events.filter((e) => e.date)} limit={60} noun="events">
            {(shown) => [...groupBy(shown, (e) => e.date!.slice(0, 4))].map(([year, items]) => <Year key={year} title={year} events={items} />)}
          </ShowMore>
          {undated.length > 0 && <Year title="Date unavailable" events={undated.slice(0, 60)} />}
        </>
      )}
    </section>
  );
}

const Year = ({ title, events }: { title: string; events: TimelineEvent[] }) => (
  <div className="year"><h3>{title}</h3><ul>{events.map((e) => <Event key={e.key} event={e} />)}</ul></div>
);

function Event({ event: e }: { event: TimelineEvent }) {
  const { byKey } = useEvidence();
  const [open, setOpen] = useState(false);
  return (
    <li>
      <details onToggle={(t) => setOpen(t.currentTarget.open)}>
        <summary className="event">
          <span className="event-date"><span className="muted">Filed</span> {e.date ? longDate(e.date) : "date unavailable"}</span>
          <span className="event-main">
            <span className="event-title"><span><Text>{e.title}</Text></span>{e.tag && <span className={e.tag === "Later revised" ? "badge" : "badge review"}>{e.tag}</span>}</span>
            <span><Text>{e.text}</Text></span>
            {e.calculated && <span className="muted">Calculated: <Text>{e.calculated}</Text></span>}
            <span className="muted event-meta">Filing {byKey.get(e.key)!.id}{e.fy !== null && <>, covers <Text>{fyLabel(e.fy)}</Text></>}</span>
          </span>
        </summary>
        {open && e.evidence.map((key) => <FilingRecord key={key} filing={byKey.get(key)!} />)}
      </details>
    </li>
  );
}
