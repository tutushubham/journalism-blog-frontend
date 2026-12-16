import { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { enhanceVisuals } from '../../lib/visuals.js';

// Rendered post HTML, with charts and diagrams drawn in after it mounts.
// Redrawn when the HTML or the theme changes, so diagrams follow light and dark.
export default function PostBody({ html }) {
  const ref = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.innerHTML = html;
    // Wait a frame so a theme switch has reached the page's colours first.
    const frame = requestAnimationFrame(() => enhanceVisuals(node));
    return () => cancelAnimationFrame(frame);
  }, [html, theme]);

  return <div ref={ref} className="prose" />;
}
