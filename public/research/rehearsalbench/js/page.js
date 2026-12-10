// RehearsalBench page behaviour, mounted by components/rehearsal-bench.tsx. Everything here is an
// enhancement: the page reads completely without it. mount() returns a cleanup function.
import {mountStory} from './story.js';

export function mount(root) {
  const cleanups = [];
  const listen = (target, type, handler, options) => { target.addEventListener(type, handler, options); cleanups.push(() => target.removeEventListener(type, handler, options)); };
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');

  // Particle stories. If the renderer can't start, the static diagrams fade in instead.
  root.querySelectorAll('.particle-story').forEach(story => {
    try { cleanups.push(mountStory(story)); }
    catch (error) { story.classList.add('cinema-fallback'); console.error('Particle story unavailable', error); }
  });

  // Leaderboard sorting. Ranked models re-order; partial and baseline rows stay below.
  const body = root.querySelector('.lb-ranked'), table = root.querySelector('.leaderboard');
  const buttons = [...root.querySelectorAll('.lb-controls button')];
  const order = {save: (a, b) => b.dataset.save - a.dataset.save, acc: (a, b) => b.dataset.acc - a.dataset.acc, cost: (a, b) => a.dataset.cost - b.dataset.cost};
  buttons.forEach(btn => listen(btn, 'click', () => {
    const rows = [...body.rows], first = new Map(rows.map(r => [r, r.getBoundingClientRect().top]));
    rows.sort(order[btn.dataset.sort]).forEach((r, i) => { r.querySelector('.lb-rank').textContent = i + 1; body.append(r); });
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    table.dataset.sort = btn.dataset.sort;
    if (reduced.matches) return;
    rows.forEach(r => { const dy = first.get(r) - r.getBoundingClientRect().top; if (dy) r.animate([{transform: `translateY(${dy}px)`}, {transform: 'none'}], {duration: 520, easing: 'cubic-bezier(.16,1,.3,1)'}); });
  }));

  // Bars and dots grow in once, when their figure first scrolls into view.
  const grow = [...root.querySelectorAll('.leaderboard, .missed, .h2h, .scatter, .ranks')];
  if (!reduced.matches && 'IntersectionObserver' in window) {
    grow.forEach(el => { if (el.getBoundingClientRect().top > innerHeight) el.classList.add('pre-reveal'); });
    const io = new IntersectionObserver(entries => entries.forEach(({isIntersecting, target}) => {
      if (!isIntersecting) return; io.unobserve(target);
      requestAnimationFrame(() => target.classList.replace('pre-reveal', 'revealed'));
    }), {threshold: .25});
    grow.forEach(el => io.observe(el));
    cleanups.push(() => io.disconnect());
  }

  // The four headline numbers count up from zero on the flow curve when they arrive, 0.08s apart, as the home page's results do.
  const counts = root.querySelector('[data-count-up]');
  if (counts && !reduced.matches && 'IntersectionObserver' in window) {
    const flow = x => { const X = t => 3 * .32 * t * (1 - t) * (1 - t) + t * t * t, Y = t => 3 * t * t * (1 - t) + t * t * t; let lo = 0, hi = 1, t = .5; for (let i = 0; i < 26; i++) { t = (lo + hi) / 2; if (X(t) < x) lo = t; else hi = t; } return Y(t); };
    const nums = [...counts.querySelectorAll('strong')].map(el => { const node = el.firstChild, to = parseFloat(node.textContent), dp = (node.textContent.split('.')[1] || '').length; return {node, to, dp, text: node.textContent}; });
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const tick = now => { let live = false;
        nums.forEach((n, i) => { const x = Math.min(1, Math.max(0, (now - t0 - i * 80) / 1200)); n.node.textContent = x >= 1 ? n.text : (n.to * flow(x)).toFixed(n.dp); if (x < 1) live = true; });
        raf = live ? requestAnimationFrame(tick) : 0; };
      raf = requestAnimationFrame(tick);
    }, {threshold: .4});
    io.observe(counts);
    cleanups.push(() => { io.disconnect(); cancelAnimationFrame(raf); nums.forEach(n => { n.node.textContent = n.text; }); });
  }

  // Rank chart: hovering a model highlights its line on both sides.
  const ranks = root.querySelector('.rk-plot');
  if (ranks) {
    const parts = model => ranks.querySelectorAll(`[data-model="${CSS.escape(model)}"]`);
    listen(ranks, 'pointerover', e => { const m = e.target.closest('[data-model]')?.dataset.model; if (!m) return; ranks.classList.add('focus'); parts(m).forEach(p => p.classList.add('on')); });
    listen(ranks, 'pointerout', e => { const m = e.target.closest('[data-model]')?.dataset.model; if (!m) return; ranks.classList.remove('focus'); parts(m).forEach(p => p.classList.remove('on')); });
  }

  return () => cleanups.reverse().forEach(cleanup => cleanup());
}
