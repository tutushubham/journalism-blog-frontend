// Charts in posts: a fenced block marked `chart` holds JSON, for example
//
//   ```chart
//   { "type": "bar", "title": "Builds per day", "unit": "min",
//     "labels": ["Mon", "Tue"], "series": [{ "name": "Before", "values": [12, 9] }],
//     "note": "Example values" }
//   ```
//
// The chart is drawn as SVG with DOM calls (no HTML strings), and every bar or point
// can be hovered, focused or tapped to read its value.

const SVG = 'http://www.w3.org/2000/svg';
const W = 640;
const H = 320;
const PAD = { top: 24, right: 16, bottom: 48, left: 52 };
const SERIES_COLOURS = ['var(--signal)', 'var(--fg)', 'var(--muted)', '#ff9a7a'];

export function parseChart(text) {
  let spec;
  try {
    spec = JSON.parse(text);
  } catch {
    throw new Error('Chart is not valid JSON');
  }
  const type = spec.type === 'line' ? 'line' : 'bar';
  const labels = Array.isArray(spec.labels) ? spec.labels.map(String) : [];
  const series = (Array.isArray(spec.series) ? spec.series : [])
    .map((s, i) => ({
      name: String(s?.name ?? `Series ${i + 1}`),
      values: labels.map((_, j) => Number(s?.values?.[j] ?? 0)),
    }))
    .filter((s) => s.values.every(Number.isFinite));
  if (!labels.length || !series.length) throw new Error('Chart needs labels and at least one series');
  return {
    type,
    labels,
    series,
    title: spec.title ? String(spec.title) : '',
    unit: spec.unit ? String(spec.unit) : '',
    note: spec.note ? String(spec.note) : '',
  };
}

function el(name, attrs = {}, text) {
  const node = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text != null) node.textContent = text;
  return node;
}

// The top of the axis, rounded so its four gridline steps are round numbers.
export function niceMax(max) {
  if (max <= 0) return 4;
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough);
  return step * 4;
}

export function formatValue(v, unit) {
  const n = Number.isInteger(v) ? String(v) : v.toFixed(1);
  if (!unit) return n;
  return unit === '%' ? `${n}%` : `${n} ${unit}`;
}

export function renderChart(spec) {
  const figure = document.createElement('figure');
  figure.className = 'post-chart';
  if (spec.title) {
    const cap = document.createElement('figcaption');
    cap.className = 'post-chart-title';
    cap.textContent = spec.title;
    figure.append(cap);
  }

  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': spec.title || 'Chart' });
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const max = niceMax(Math.max(...spec.series.flatMap((s) => s.values)));
  const y = (v) => PAD.top + plotH - (Math.max(v, 0) / max) * plotH;

  for (let i = 0; i <= 4; i += 1) {
    const v = (max / 4) * i;
    svg.append(el('line', { x1: PAD.left, x2: W - PAD.right, y1: y(v), y2: y(v), class: 'post-chart-grid' }));
    svg.append(el('text', { x: PAD.left - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'post-chart-axis' }, formatValue(v, '')));
  }

  const band = plotW / spec.labels.length;
  spec.labels.forEach((label, j) => {
    svg.append(el('text', { x: PAD.left + band * j + band / 2, y: H - PAD.bottom + 22, 'text-anchor': 'middle', class: 'post-chart-axis' }, label));
  });

  const readout = document.createElement('p');
  readout.className = 'post-chart-readout';
  readout.setAttribute('aria-live', 'polite');
  readout.textContent = 'Tap or hover a point to see its value.';

  const marks = [];
  const show = (mark, s, j) => {
    for (const m of marks) m.classList.toggle('is-active', m === mark);
    const who = spec.series.length > 1 ? `${s.name}, ` : '';
    readout.textContent = `${who}${spec.labels[j]}: ${formatValue(s.values[j], spec.unit)}`;
  };
  const wire = (mark, s, j) => {
    mark.setAttribute('tabindex', '0');
    mark.setAttribute('class', `${mark.getAttribute('class')} post-chart-mark`);
    mark.append(el('title', {}, `${s.name}, ${spec.labels[j]}: ${formatValue(s.values[j], spec.unit)}`));
    for (const ev of ['mouseenter', 'focus', 'click']) mark.addEventListener(ev, () => show(mark, s, j));
    marks.push(mark);
  };

  if (spec.type === 'bar') {
    const groupW = band * 0.7;
    const barW = groupW / spec.series.length;
    spec.series.forEach((s, i) => {
      s.values.forEach((v, j) => {
        const x = PAD.left + band * j + (band - groupW) / 2 + barW * i;
        const bar = el('rect', { x: x + 1, y: y(v), width: Math.max(barW - 2, 1), height: PAD.top + plotH - y(v), rx: 3, fill: SERIES_COLOURS[i % SERIES_COLOURS.length], class: 'post-chart-bar' });
        wire(bar, s, j);
        svg.append(bar);
      });
    });
  } else {
    spec.series.forEach((s, i) => {
      const colour = SERIES_COLOURS[i % SERIES_COLOURS.length];
      const points = s.values.map((v, j) => [PAD.left + band * j + band / 2, y(v)]);
      svg.append(el('polyline', { points: points.map((p) => p.join(',')).join(' '), fill: 'none', stroke: colour, 'stroke-width': 3, class: 'post-chart-line' }));
      points.forEach(([cx, cy], j) => {
        const dot = el('circle', { cx, cy, r: 6, fill: colour, class: 'post-chart-dot' });
        wire(dot, s, j);
        svg.append(dot);
      });
    });
  }

  figure.append(svg);

  if (spec.series.length > 1) {
    const legend = document.createElement('ul');
    legend.className = 'post-chart-legend';
    spec.series.forEach((s, i) => {
      const li = document.createElement('li');
      const swatch = document.createElement('span');
      swatch.style.background = SERIES_COLOURS[i % SERIES_COLOURS.length];
      li.append(swatch, document.createTextNode(s.name));
      legend.append(li);
    });
    figure.append(legend);
  }

  figure.append(readout);
  if (spec.note) {
    const note = document.createElement('p');
    note.className = 'post-chart-note';
    note.textContent = spec.note;
    figure.append(note);
  }
  return figure;
}
