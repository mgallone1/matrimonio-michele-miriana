/**
 * GitHub Pages serve index.html con cache di circa 10 minuti, quindi il browser
 * può mostrare una versione vecchia. All'avvio scarichiamo index.html senza cache
 * e, se punta a un bundle diverso da quello in esecuzione, ricarichiamo la pagina.
 */
export function ensureLatestVersion(): void {
  if (import.meta.env.DEV) return;

  const RELOAD_KEY = 'mm_fresh_reload_at';
  const currentScript = Array.from(document.scripts)
    .map((s) => s.getAttribute('src') || '')
    .find((src) => /assets\/index-[^/]+\.js/.test(src));
  if (!currentScript) return;

  const bundleName = (src: string) => src.match(/assets\/index-[^/"']+\.js/)?.[0] || '';

  fetch(`./index.html?nocache=${Date.now()}`, { cache: 'no-store' })
    .then((res) => (res.ok ? res.text() : ''))
    .then((html) => {
      const latest = bundleName(html);
      if (!latest || latest === bundleName(currentScript)) return;

      // Evita cicli di ricarica: al massimo un tentativo ogni 60 secondi
      const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
      if (Date.now() - last < 60_000) return;
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));

      const url = new URL(window.location.href);
      url.searchParams.set('v', String(Date.now()));
      window.location.replace(url.toString());
    })
    .catch(() => {
      /* offline o errore di rete: si continua con la versione già caricata */
    });
}
