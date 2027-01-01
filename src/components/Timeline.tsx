import { useMemo, useState } from "react";
import { count, fyLabel, longDate } from "../domain/format";
import { groupBy } from "../domain/groupBy";
import type { Report, TimelineEvent } from "../domain/types";
import { useEvidence } from "./evidenceContext";
import { FilingRecord } from "./FilingRecord";
import { Icon } from "./Icon";
import { CATEGORY, CATEGORY_ICON } from "./labels";
import { Section } from "./Section";
import { ShowMore } from "./ShowMore";
import { Text } from "./Text";

export function Timeline({ report }: { report: Report }) {
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => [...groupBy(report.timeline, (e) => CATEGORY[e.kind])].map(([name, events]) => ({ name, total: events.length })), [report]);
  const events = useMemo(() => report.timeline.filter((e) => category === "All" || CATEGORY[e.kind] === category), [report, category]);
  const undated = events.filter((e) => !e.date);
  return (
    <Section id="timeline" title="Timeline" aside={report.timeline.length ? [count(report.timeline.length), report.timeline.length === 1 ? "event" : "events"] : undefined}
      lead="What was filed, in order of filing date. The file does not say when an event took effect, which can be earlier. Anything this report worked out is marked “Calculated”.">
      {!report.timeline.length ? <p>There are no filings to place on a timeline.</p> : (
        <>
          <div className="chips" role="group" aria-label="Show events about">
            <button type="button" aria-pressed={category === "All"} onClick={() => setCategory("All")}>All</button>
            {categories.map(({ name, total }) => (
              <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}><Icon name={CATEGORY_ICON[name]!} size={18} />{name} <span className="chip-count">{total.toLocaleString("en-IN")}</span></button>
            ))}
          </div>
          <div className="sheet pad rail">
          <ShowMore key={category} items={events.filter((e) => e.date)} limit={60} noun="events">
            {(shown) => [...groupBy(shown, (e) => e.date!.slice(0, 4))].map(([year, items]) => <Year key={year} title={year} events={items} />)}
          </ShowMore>
          {undated.length > 0 && <Year title="Date unavailable" events={undated.slice(0, 60)} />}
          </div>
        </>
      )}
    </Section>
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
          <span className="event-node"><Icon name={CATEGORY_ICON[CATEGORY[e.kind]]!} size={18} /></span>
          <span className="event-main">
            <span className="event-title"><span><Text>{e.title}</Text></span>{e.tag && <span className={e.tag === "Later revised" ? "badge" : "badge review"}>{e.tag}</span>}</span>
            <span><Text>{e.text}</Text></span>
            {e.calculated && <span className="calculated"><b>Calculated:</b> <Text>{e.calculated}</Text></span>}
            <span className="muted event-meta"><span>Filing {byKey.get(e.key)!.id}</span>{e.fy !== null && <span>Covers <Text>{fyLabel(e.fy)}</Text></span>}</span>
          </span>
          <span className="event-open"><span className="when-closed">View filing</span><span className="when-open">Hide filing</span><Icon name="down" size={18} /></span>
        </summary>
        {open && e.evidence.map((key) => <FilingRecord key={key} filing={byKey.get(key)!} />)}
      </details>
    </li>
  );
}
