import { useMemo, useState } from "react";
import { count, longDate } from "../domain/format";
import { groupBy } from "../domain/groupBy";
import type { Report, TimelineEvent } from "../domain/types";
import { useEvidence } from "./evidenceContext";
import { FilingRecord } from "./FilingRecord";
import { Icon } from "./Icon";
import { CATEGORY } from "./labels";
import { Section } from "./Section";
import { ShowMore } from "./ShowMore";
import { Strip } from "./Strip";
import { Text } from "./Text";

export function Timeline({ report }: { report: Report }) {
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => [...groupBy(report.timeline, (e) => CATEGORY[e.kind])].map(([name, events]) => ({ name, total: events.length })), [report]);
  const events = useMemo(() => report.timeline.filter((e) => category === "All" || CATEGORY[e.kind] === category), [report, category]);
  const undated = events.filter((e) => !e.date);
  return (
    <Section id="timeline" title="Timeline" lead="In order of filing date. The file does not say when an event took effect, which can be earlier.">
      {!report.timeline.length ? <p>There are no filings to place on a timeline.</p> : (
        <>
          <Strip className="chips" active={category} role="group" aria-label="Show events about">
            {[{ name: "All", total: report.timeline.length }, ...categories].map(({ name, total }) => (
              <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>{name} <span className="chip-count">{count(total)}</span></button>
            ))}
          </Strip>
          <div className="rail">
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
          <span className="event-date">Filed {e.date ? longDate(e.date) : "date unavailable"}</span>
          <span className="event-main">
            <span className="event-title"><span><Text>{e.title}</Text></span>{e.tag && <span className={["Later revised", "Same figures as another filing"].includes(e.tag) ? "tag" : "tag review"}>{e.tag}</span>}</span>
            <span><Text>{e.text}</Text></span>
            {e.calculated && <span className="muted">Calculated: <Text>{e.calculated}</Text></span>}
          </span>
          <span className="event-open">{byKey.get(e.key)!.id}<Icon name="down" size={18} /></span>
        </summary>
        {open && e.evidence.map((key) => <FilingRecord key={key} filing={byKey.get(key)!} />)}
      </details>
    </li>
  );
}
