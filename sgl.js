/* SGL cursor layer (Ali's request): hero layers drift at different depths with the cursor, and a soft light
   follows the cursor over photos, cards and the dark band. Mouse and trackpad only; off under reduced motion. */
(() => {
  const ok = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!ok) return;

  // depth layers: each [data-depth] moves by its depth in px against the cursor, eased
  document.querySelectorAll('[data-depth-scene]').forEach((scene) => {
    const layers = [...scene.querySelectorAll('[data-depth]')];
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      for (const l of layers) { const d = +l.dataset.depth; l.style.translate = `${(-cx * d).toFixed(2)}px ${(-cy * d).toFixed(2)}px`; }
      raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
    // the whole hero listens, so the layers answer as soon as the cursor is on the first screen
    const area = scene.closest('.hero') || scene;
    area.addEventListener('pointermove', (e) => {
      const r = scene.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      go();
    }, { passive: true });
    area.addEventListener('pointerleave', () => { tx = 0; ty = 0; go(); });
  });

  // light: photos, cards and dark bands carry --gx/--gy where the cursor is
  const lit = document.querySelectorAll('.card, .frame--photo, .develop, .hero__media, .ground-inverse');
  lit.forEach((el) => el.classList.add('lit'));
  document.addEventListener('pointermove', (e) => {
    // a card inside the dark band lights both: walk every lit ancestor
    let el = e.target.closest && e.target.closest('.lit');
    while (el) {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--gx', `${e.clientX - r.left}px`);
      el.style.setProperty('--gy', `${e.clientY - r.top}px`);
      el = el.parentElement && el.parentElement.closest('.lit');
    }
  }, { passive: true });
})();
