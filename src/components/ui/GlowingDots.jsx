import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../lib/motion.js';

// Aceternity-style glowing dot field, written for this site. A grid of ink dots twinkles
// softly and lights up orange near the pointer. With reduced motion it is drawn once and stays still.
export default function GlowingDots({ className = '', gap = 22 }) {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let dots = [];
    let raf = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999 };
    const styles = getComputedStyle(document.documentElement);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = gap / 2; y < h; y += gap) {
        for (let x = gap / 2; x < w; x += gap) dots.push({ x, y, p: Math.random() * Math.PI * 2, s: 0.4 + Math.random() * 0.8 });
      }
    };

    const draw = (t) => {
      const fg = styles.getPropertyValue('--fg').trim() || '#0e0e0c';
      const signal = styles.getPropertyValue('--signal').trim() || '#ff4d1c';
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const dist = Math.hypot(d.x - pointer.x, d.y - pointer.y);
        const near = Math.max(0, 1 - dist / 160);
        const twinkle = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t / 900 * d.s + d.p);
        if (near > 0) {
          ctx.globalAlpha = 0.25 + near * 0.75;
          ctx.fillStyle = signal;
          ctx.beginPath();
          ctx.arc(d.x, d.y, 1.3 + near * 1.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.08 + twinkle * 0.14;
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(d.x, d.y, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t) => {
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      if (reduced) draw(0);
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
      if (reduced) draw(0);
    };

    resize();
    draw(0);
    const ro = new ResizeObserver(() => {
      resize();
      draw(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(canvas);
    const host = canvas.parentElement;
    host?.addEventListener('pointermove', onMove);
    host?.addEventListener('pointerleave', onLeave);
    if (!reduced) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host?.removeEventListener('pointermove', onMove);
      host?.removeEventListener('pointerleave', onLeave);
    };
  }, [gap, reduced]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 h-full w-full [mask-image:radial-gradient(ellipse_at_center,#000_35%,transparent_80%)] ${className}`}
    />
  );
}
