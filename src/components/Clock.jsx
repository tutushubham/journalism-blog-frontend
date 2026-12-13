import { useIndiaTime } from '../lib/motion.js';

// "IN · IST 21:04:09", with a blinking colon.
export default function Clock({ className = '', seconds = true }) {
  const { hh, mm, ss } = useIndiaTime();
  return (
    <span className={`label tabular-nums ${className}`}>
      India · IST {hh}
      <span className="animate-pulse">:</span>
      {mm}
      {seconds && (
        <>
          <span className="animate-pulse">:</span>
          {ss}
        </>
      )}
    </span>
  );
}
