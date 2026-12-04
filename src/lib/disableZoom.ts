/**
 * Blocca lo zoom della pagina. iOS Safari ignora user-scalable=no,
 * quindi servono anche gli eventi di gesto e il doppio tocco.
 */
export function disablePageZoom(): void {
  const stop = (e: Event) => e.preventDefault();

  // Pizzico con due dita (Safari iOS)
  document.addEventListener('gesturestart', stop);
  document.addEventListener('gesturechange', stop);
  document.addEventListener('gestureend', stop);

  // Pizzico su altri browser touch
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 1) e.preventDefault();
    },
    { passive: false }
  );

  // Doppio tocco veloce
  let lastTouchEnd = 0;
  document.addEventListener(
    'touchend',
    (e) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300) e.preventDefault();
      lastTouchEnd = now;
    },
    { passive: false }
  );

  // Ctrl + rotellina e Ctrl + più/meno su computer
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) e.preventDefault();
  });
}
