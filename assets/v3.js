{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Years of experience since graduating in August 2021
  const now = new Date(), yrs = now.getFullYear() - 2021 - (now.getMonth() < 7 ? 1 : 0);
  document.querySelectorAll('[data-years]').forEach(el => { el.textContent = yrs; });

  // Hero figure: layers drift with the pointer, by depth (hairline-style)
  const fig = document.querySelector('.hero .fig');
  if (fig && !reduce) {
    const layers = [...fig.querySelectorAll('.ly')];
    const stage = fig.closest('.stage');
    const move = (dx, dy) => layers.forEach(l => {
      const d = +l.dataset.depth;
      l.style.transform = `translate(${(dx * d * 14).toFixed(1)}px, ${(dy * d * 10).toFixed(1)}px)`;
    });
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      move((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5);
    });
    stage.addEventListener('pointerleave', () => move(0, 0));
  }

  // Pipeline: the sticky screen follows the stage in view
  const steps = [...document.querySelectorAll('.st')];
  const view = document.querySelector('.view');
  let cur = null;
  const show = s => {
    if (!view || s === cur) return; cur = s;
    steps.forEach(x => x.classList.toggle('on', x === s));
    const img = view.querySelector('img');
    img.classList.add('out');
    setTimeout(() => {
      img.src = s.dataset.src; img.alt = s.dataset.alt;
      img.classList.toggle('fit', s.dataset.fit === '1');
      const done = () => img.classList.remove('out');
      if (img.complete) done(); else img.onload = done;
    }, reduce ? 0 : 160);
  };
  if (steps.length) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) show(e.target); }), {rootMargin: '-45% 0px -45% 0px'});
    steps.forEach(s => io.observe(s));
    show(steps[0]);
  }

  // One entrance: the hero figure draws itself once (a single timeline, stroke by stroke)
  if (fig && !reduce) {
    const strokes = [...fig.querySelectorAll('.ed[pathLength], .md[pathLength], .ladder')];
    strokes.forEach((p, i) => p.style.setProperty('--d', (i * 0.025).toFixed(3) + 's'));
    fig.classList.add('drawing');
  }

  // One scroll moment: the rail fills as you move through the pipeline
  const rail = document.querySelector('.rail i'), pipe = document.querySelector('.pipe');
  if (rail && pipe && !reduce) {
    let ticking = false;
    const fill = () => {
      const r = pipe.getBoundingClientRect(), mid = innerHeight * 0.55;
      const t = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      rail.style.transform = `scaleY(${t.toFixed(3)})`; ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(fill); } }, {passive: true});
    fill();
  } else if (rail) rail.style.transform = 'scaleY(1)';
}
