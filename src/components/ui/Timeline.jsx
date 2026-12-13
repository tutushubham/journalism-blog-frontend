import { useRef } from 'react';
import Reveal from '../motion/Reveal.jsx';
import ScrollLine from './ScrollLine.jsx';

// Aceternity-style timeline, written for this site. Each entry's label sticks while you read it,
// and a line fills in down the left side as you scroll.
export default function Timeline({ entries }) {
  const ref = useRef(null);
  return (
    <div ref={ref} className="relative">
      <ScrollLine target={ref} className="left-[7px] md:left-[calc(33.333%+7px)]" />
      <ol>
        {entries.map((e, i) => (
          <li key={e.key} className="relative grid gap-4 pb-14 pl-10 md:grid-cols-3 md:pl-0">
            <div className="md:sticky md:top-28 md:self-start md:pr-10">
              <span aria-hidden="true" className="absolute top-2 left-[2px] size-3 rounded-full border-2 border-fg bg-bg md:left-[calc(33.333%+2px)]" />
              <p className="comic text-[clamp(2.6rem,6vw,4.5rem)] leading-none text-signal">{e.marker}</p>
              <p className="label mt-2">{e.sub}</p>
            </div>
            <Reveal delay={Math.min(i, 3) * 0.04} className="md:col-span-2 md:pl-12">
              {e.content}
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}
