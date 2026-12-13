import { motion } from 'motion/react';
import { ease } from '../../lib/motion.js';

// Splits text into words (and letters) that rise out of a mask.
// Screen readers get the plain sentence; the pieces are hidden from them.
export default function SplitText({
  text,
  as: Tag = 'span',
  className = '',
  by = 'word',
  delay = 0,
  stagger,
  duration = 1,
  inView = false,
  play = true,
}) {
  const words = String(text).split(' ');
  const step = stagger ?? (by === 'char' ? 0.035 : 0.06);
  let i = 0;

  const animateProps = inView
    ? { initial: 'hidden', whileInView: 'shown', viewport: { once: true, margin: '0px 0px -12% 0px' } }
    : { initial: 'hidden', animate: play ? 'shown' : 'hidden' };

  const piece = (content, key) => {
    const n = i++;
    return (
      <span key={key} className="inline-block overflow-hidden px-[0.08em] -mx-[0.08em] pb-[0.2em] -mb-[0.2em] align-bottom">
        <motion.span
          className="inline-block will-change-transform"
          variants={{
            hidden: { y: '110%', rotate: by === 'char' ? 6 : 2 },
            shown: { y: '0%', rotate: 0, transition: { duration, ease, delay: delay + n * step } },
          }}
        >
          {content}
        </motion.span>
      </span>
    );
  };

  return (
    <Tag className={className} aria-label={text}>
      <motion.span aria-hidden="true" className="contents" {...animateProps}>
        {words.map((w, wi) => (
          <span key={wi} className="inline-block whitespace-nowrap">
            {by === 'char' ? [...w].map((c, ci) => piece(c, ci)) : piece(w, 0)}
            {wi < words.length - 1 && ' '}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
