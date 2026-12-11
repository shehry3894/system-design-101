// Lesson player: a lesson is nodes, links and steps. Each step adds nodes, tags some,
// and plays its packets one after another along their paths, then repeats.
const NS = 'http://www.w3.org/2000/svg';
const NODE_W = 180, NODE_H = 52;
const SPEED = 260, GAP = 0.25, PAUSE = 1.2; // pixels per second, seconds
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function svg(name, attrs, parent) {
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent?.append(e);
  return e;
}

function pointAt(p, d) {
  for (let k = 0; k < p.lens.length; k++) {
    if (d <= p.lens[k] || k === p.lens.length - 1) {
      const a = p.pts[k], b = p.pts[k + 1], f = Math.min(1, d / p.lens[k]);
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    }
    d -= p.lens[k];
  }
}

export function mountLesson(root, lesson, { onStep } = {}) {
  root.innerHTML = `
    <header class="lp-head"><h1>${lesson.title}</h1><p>${lesson.intro}</p></header>
    <div class="lp-body">
      <figure class="lp-stage">
        <svg viewBox="0 0 900 520" role="img"></svg>
        <figcaption>
          <span class="key request">request</span><span class="key response">response</span><span class="key handshake">handshake</span>
          <button class="lp-replay" title="Replay (R)">↺ Replay</button><button class="lp-pause" title="Pause (Space)">❚❚ Pause</button>
        </figcaption>
      </figure>
      <section class="lp-panel" aria-live="polite">
        <p class="lp-count"></p><h2></h2><p class="lp-text"></p>
        <div class="lp-nav"><button class="lp-back">← Back</button><button class="lp-next">Next →</button></div>
        <p class="lp-keys"><kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</p>
        <p class="lp-source">Full page with sources: <code>${lesson.page}</code></p>
      </section>
    </div>
    <ol class="lp-dots"></ol>`;
  const $ = (s) => root.querySelector(s);
  const stage = $('svg');
  const links = svg('g', {}, stage), nodes = svg('g', {}, stage), moving = svg('g', {}, stage);
  let current = -1, packets = [], cycle = 1, t0 = 0, pausedAt = null, alive = true;

  lesson.steps.forEach((s, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button aria-label="Step ${i + 1}: ${s.title}">${i + 1}</button>`;
    li.firstChild.onclick = () => go(i);
    $('.lp-dots').append(li);
  });

  function draw(i) {
    const s = lesson.steps[i];
    const seen = new Set(lesson.steps.slice(0, i + 1).flatMap((x) => x.add || []));
    links.replaceChildren(); nodes.replaceChildren(); moving.replaceChildren();
    for (const l of lesson.links) {
      if (!seen.has(l.from) || !seen.has(l.to)) continue;
      const a = lesson.nodes[l.from], b = lesson.nodes[l.to];
      svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: l.dashed ? 'link dashed' : 'link' }, links);
    }
    for (const id of seen) {
      const n = lesson.nodes[id];
      const cls = ['node', s.focus?.includes(id) && 'focus', s.add?.includes(id) && 'fresh'].filter(Boolean).join(' ');
      const g = svg('g', { class: cls, transform: `translate(${n.x} ${n.y})` }, nodes);
      svg('rect', { x: -NODE_W / 2, y: -NODE_H / 2, width: NODE_W, height: NODE_H, rx: 10 }, g);
      svg('text', { 'text-anchor': 'middle', dy: '0.35em' }, g).textContent = n.label;
      const tag = s.tags?.[id];
      if (tag) {
        const w = tag.length * 8 + 24; // shortcut: width guessed from length, measure text if labels get long
        svg('rect', { class: 'tag', x: -w / 2, y: -NODE_H / 2 - 34, width: w, height: 26, rx: 13 }, g);
        svg('text', { class: 'tag-text', 'text-anchor': 'middle', y: -NODE_H / 2 - 16 }, g).textContent = tag;
      }
    }
    let offset = 0;
    packets = (s.flows || []).map((f) => {
      const pts = f.path.map((id) => lesson.nodes[id]);
      const lens = pts.slice(1).map((p, k) => Math.hypot(p.x - pts[k].x, p.y - pts[k].y));
      const g = svg('g', { class: `packet ${f.kind}` }, moving);
      svg('circle', { r: 8 }, g);
      if (f.label) svg('text', { y: -15, 'text-anchor': 'middle' }, g).textContent = f.label;
      const total = lens.reduce((a, b) => a + b, 0);
      const p = { g, pts, lens, total, start: offset, dur: total / SPEED };
      offset += p.dur + GAP;
      return p;
    });
    cycle = offset + PAUSE;
    stage.setAttribute('aria-label', `Diagram, step ${i + 1}: ${s.title}`);
    restart();
  }

  function restart() { t0 = performance.now(); if (pausedAt !== null) pausedAt = t0; }

  function frame(now) {
    if (!alive) return;
    const t = (((pausedAt ?? now) - t0) / 1000) % cycle;
    for (const p of packets) {
      const u = still ? p.dur / 2 : t - p.start; // reduced motion: park each packet mid-path
      const on = still || (u >= 0 && u <= p.dur);
      p.g.style.display = on ? '' : 'none';
      if (on) { const { x, y } = pointAt(p, u * SPEED); p.g.setAttribute('transform', `translate(${x} ${y})`); }
    }
    requestAnimationFrame(frame);
  }

  function togglePause() {
    const now = performance.now();
    if (pausedAt === null) pausedAt = now; else { t0 += now - pausedAt; pausedAt = null; }
    $('.lp-pause').textContent = pausedAt === null ? '❚❚ Pause' : '▶ Play';
  }

  function go(i) {
    i = Math.max(0, Math.min(lesson.steps.length - 1, i));
    if (i === current) return;
    current = i;
    const s = lesson.steps[i];
    $('.lp-count').textContent = `Step ${i + 1} of ${lesson.steps.length}`;
    $('.lp-panel h2').textContent = s.title;
    $('.lp-text').innerHTML = s.text; // trusted: lesson text is written in this repo
    $('.lp-back').disabled = i === 0;
    $('.lp-next').disabled = i === lesson.steps.length - 1;
    root.querySelectorAll('.lp-dots button').forEach((b, k) => {
      b.classList.toggle('done', k < i);
      if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    draw(i);
    onStep?.(i);
  }

  const onKey = (e) => {
    if (e.key === 'ArrowRight') go(current + 1);
    else if (e.key === 'ArrowLeft') go(current - 1);
    else if (e.key === 'r' || e.key === 'R') restart();
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); togglePause(); }
  };
  document.addEventListener('keydown', onKey);
  $('.lp-back').onclick = () => go(current - 1);
  $('.lp-next').onclick = () => go(current + 1);
  $('.lp-replay').onclick = restart;
  $('.lp-pause').onclick = togglePause;
  requestAnimationFrame(frame);

  return { go, destroy() { alive = false; document.removeEventListener('keydown', onKey); } };
}
