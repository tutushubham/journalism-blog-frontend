import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {children}
    </motion.span>
  );
}

// A paragraph that lights up word by word as you scroll through it.
export default function ScrollWords({ text, className = '', highlight = [] }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(' ');
  const marked = new Set(highlight.map((w) => w.toLowerCase()));

  return (
    <p ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">
        {words.map((w, i) => {
          const start = i / words.length;
          const plain = w.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
          return (
            <span key={i}>
              <Word progress={scrollYProgress} range={[start, start + 1 / words.length]}>
                {marked.has(plain) ? <em className="font-serif font-normal text-signal">{w}</em> : w}
              </Word>{' '}
            </span>
          );
        })}
      </span>
    </p>
  );
}
