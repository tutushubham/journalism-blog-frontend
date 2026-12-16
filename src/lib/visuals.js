import { parseChart, renderChart } from './chart.js';

// Turns fenced `mermaid` and `chart` blocks in rendered post HTML into drawings.
// The Markdown is sanitised first, so a fenced block arrives as <pre><code class="language-x">
// and only its text is used here.

let mermaidPromise;
function loadMermaid() {
  // Mermaid is large, so it loads only when a post has a diagram.
  mermaidPromise ??= import('mermaid').then((m) => m.default);
  return mermaidPromise;
}

function themeVariables() {
  const css = getComputedStyle(document.documentElement);
  const v = (name) => css.getPropertyValue(name).trim();
  return {
    darkMode: document.documentElement.classList.contains('dark'),
    background: v('--bg'),
    primaryColor: v('--card'),
    primaryTextColor: v('--fg'),
    primaryBorderColor: v('--signal'),
    secondaryColor: v('--bg'),
    tertiaryColor: v('--card'),
    lineColor: v('--muted'),
    textColor: v('--fg'),
    fontFamily: 'Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif',
    fontSize: '16px',
  };
}

function errorBox(message) {
  const p = document.createElement('p');
  p.className = 'post-visual-error';
  p.textContent = message;
  return p;
}

let counter = 0;

export async function enhanceVisuals(root) {
  if (!root) return;

  for (const code of root.querySelectorAll('pre > code.language-chart')) {
    const pre = code.parentElement;
    try {
      pre.replaceWith(renderChart(parseChart(code.textContent)));
    } catch (err) {
      pre.after(errorBox(err.message));
    }
  }

  const diagrams = [...root.querySelectorAll('pre > code.language-mermaid')];
  if (!diagrams.length) return;
  const mermaid = await loadMermaid();
  mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'base', themeVariables: themeVariables() });
  for (const code of diagrams) {
    const pre = code.parentElement;
    if (!pre.isConnected) continue;
    try {
      counter += 1;
      const { svg } = await mermaid.render(`post-diagram-${counter}`, code.textContent);
      const figure = document.createElement('figure');
      figure.className = 'post-diagram';
      figure.innerHTML = svg; // Mermaid sanitises its own output in strict mode.
      pre.replaceWith(figure);
    } catch {
      pre.after(errorBox('This diagram could not be drawn.'));
    }
  }
}
