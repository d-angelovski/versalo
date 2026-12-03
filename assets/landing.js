(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const preview = document.querySelector('.demo');
  const canvas = preview.querySelector('canvas');
  const artwork = canvas.parentElement;
  let scene, loading, frame, lastTime;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let visible = true, failed = false, tapped = false;

  function allowed() {
    return visible && !document.hidden && !motion.matches && !navigator.connection?.saveData && !failed;
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  }
  function update(now) {
    frame = 0;
    if (!scene || !allowed()) return;
    const step = 1 - Math.exp(-Math.min(now - (lastTime || now - 16), 64) / 90);
    lastTime = now;
    x += (targetX - x) * step;
    y += (targetY - y) * step;
    const moving = Math.abs(targetX - x) + Math.abs(targetY - y) > .006;
    if (!moving) { x = targetX; y = targetY; }
    scene.draw(x, y);
    artwork.classList.add('is-live');
    if (moving) frame = requestAnimationFrame(update);
    else lastTime = 0;
  }
  function schedule() {
    if (!frame && scene && allowed()) frame = requestAnimationFrame(update);
  }
  async function activate() {
    if (!allowed()) return;
    if (!scene) {
      // Keep the renderer off the loading path, even on a fast desktop.
      try {
        loading ||= import('./vase.min.js');
        const module = await loading;
        if (!allowed()) return;
        if (!scene) {
          scene = module.createVase(canvas);
          new ResizeObserver(() => { scene.resize(); schedule(); }).observe(artwork);
        }
      } catch {
        failed = true;
        return;
      }
    }
    schedule();
  }
  function point(event) {
    const box = preview.getBoundingClientRect();
    targetX = Math.max(-1, Math.min(1, 2 * (event.clientX - box.left) / box.width - 1));
    targetY = Math.max(-1, Math.min(1, 1 - 2 * (event.clientY - box.top) / box.height));
  }
  preview.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !allowed()) return;
    point(event);
    activate();
  }, { passive: true });
  preview.addEventListener('pointerleave', () => { targetX = targetY = 0; schedule(); });
  preview.addEventListener('click', event => {
    if (!allowed()) return;
    point(event);
    if (event.pointerType === 'touch' || matchMedia('(hover: none)').matches) {
      tapped = !tapped;
      targetX = tapped ? .9 : 0;
    }
    activate();
  });
  canvas.addEventListener('webglcontextlost', () => {
    stop();
    failed = true;
    artwork.classList.remove('is-live');
  });
  function sync() {
    if (allowed()) schedule();
    else {
      stop();
      x = y = targetX = targetY = 0;
      artwork.classList.remove('is-live');
    }
  }
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(preview);
  }
})();
