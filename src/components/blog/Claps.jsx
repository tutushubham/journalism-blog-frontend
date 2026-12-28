import toast from 'react-hot-toast';
import { motion } from 'motion/react';

const count = (n) => new Intl.NumberFormat('en').format(n);

// One clap per reader, like a like on LinkedIn. Pressing it again takes the clap back.
export default function Claps({ stats, onToggle, busy }) {
  if (!stats) return null;
  const { claps, clapped } = stats;

  async function press() {
    try {
      await onToggle();
    } catch (err) {
      toast.error(err.message || 'That clap did not go through. Try again.');
    }
  }

  return (
    <div className="mt-14 flex flex-wrap items-center gap-4">
      <motion.button
        type="button"
        onClick={press}
        disabled={busy}
        aria-pressed={clapped}
        whileTap={{ scale: 0.9 }}
        className={`inline-flex items-center gap-3 rounded-full border px-5 py-2.5 text-base transition-colors disabled:opacity-60 ${
          clapped ? 'border-signal bg-signal text-[#0e0e0c]' : 'border-line text-fg hover:border-signal'
        }`}
      >
        <motion.span
          aria-hidden="true"
          key={clapped ? 'on' : 'off'}
          initial={{ scale: clapped ? 0.6 : 1, rotate: clapped ? -15 : 0 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
          className="text-xl leading-none"
        >
          👏
        </motion.span>
        <span>{clapped ? 'You clapped' : 'Clap'}</span>
      </motion.button>
      <p className="label !text-muted" aria-live="polite">
        {claps === 0 ? 'Be the first to clap' : `${count(claps)} ${claps === 1 ? 'clap' : 'claps'}`}
      </p>
    </div>
  );
}
