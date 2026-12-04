/**
 * Quando si tocca un campo e si apre la tastiera, porta il campo al centro dello
 * spazio visibile, così non resta nascosto sotto la tastiera.
 */
export function keepFocusedFieldVisible(): void {
  const isField = (el: EventTarget | null): el is HTMLElement =>
    el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement;

  const center = (el: HTMLElement) => {
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  document.addEventListener('focusin', (e) => {
    const target = e.target;
    if (!isField(target)) return;
    if (target instanceof HTMLInputElement && ['checkbox', 'radio', 'button', 'submit'].includes(target.type)) return;
    // La tastiera impiega un attimo ad aprirsi e a ridimensionare l'area visibile
    window.setTimeout(() => center(target), 350);
  });

  // Se l'area visibile cambia (tastiera aperta o chiusa) mentre un campo è attivo, ricentra
  window.visualViewport?.addEventListener('resize', () => {
    const active = document.activeElement;
    if (isField(active)) center(active);
  });
}
