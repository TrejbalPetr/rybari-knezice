import type { ClubEvent } from "@/lib/content";
import { dayAndMonth, formatRange } from "@/lib/format";
import SmartLink from "./SmartLink";

export default function EventList({ events, past }: { events: ClubEvent[]; past?: boolean }) {
  return (
    <ul className="border-t border-line">
      {events.map((e) => {
        const { day, month } = dayAndMonth(e.date);
        return (
          <li key={e.slug} className="flex items-center gap-5 border-b border-line py-5">
            <div aria-hidden className={`wide grid h-[72px] w-[92px] shrink-0 place-content-center rounded-br-[22px] text-center leading-none ${past ? "bg-band text-muted" : "bg-accent"}`}>
              <span className="text-2xl">{day}</span><span className="mt-1 text-sm">{month}</span>
            </div>
            <div className="min-w-0">
              <h3 className="text-lg md:text-xl">{e.title}</h3>
              <p className="mt-1 text-muted">{[formatRange(e.date, e.dateEnd), e.note, e.popis].filter(Boolean).join(" · ")}</p>
              {e.odkaz && <SmartLink href={e.odkaz} className="link mt-1 inline-block">Více informací</SmartLink>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
