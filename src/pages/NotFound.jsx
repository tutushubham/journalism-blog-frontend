import { Link } from 'react-router';
import { motion } from 'motion/react';
import Magnetic from '../components/motion/Magnetic.jsx';
import { ease } from '../lib/motion.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="flex min-h-[70svh] flex-col items-center justify-center py-16 text-center">
      <p aria-hidden="true" className="flex font-display text-[38vw] leading-[0.8] font-extrabold tracking-[-0.06em] sm:text-[22rem]">
        {['4', '0', '4'].map((d, i) => (
          <motion.span
            key={i}
            className={i === 1 ? 'text-signal' : ''}
            initial={{ y: '60%', opacity: 0, rotate: i === 1 ? -20 : 10 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{ duration: 1.1, ease, delay: 0.1 + i * 0.08 }}
            drag
            dragSnapToOrigin
            whileDrag={{ scale: 1.1, cursor: 'grabbing' }}
            style={{ cursor: 'grab', touchAction: 'none' }}
          >
            {d}
          </motion.span>
        ))}
      </p>
      <h1 className="mt-6 font-serif text-4xl italic">This page wandered off.</h1>
      <p className="mt-3 text-muted">The link may be old, or the page may have moved. You can throw the numbers around while you&apos;re here.</p>
      <Magnetic className="mt-10">
        <Link to="/" className="inline-flex size-28 items-center justify-center rounded-full bg-signal font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#0e0e0c]">
          Go home
        </Link>
      </Magnetic>
    </div>
  );
}
