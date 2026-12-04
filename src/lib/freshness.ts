/**
 * GitHub Pages serve index.html con cache di circa 10 minuti, quindi il browser
 * può mostrare una versione vecchia. Scarichiamo index.html senza cache e, se punta
 * a un bundle diverso da quello in esecuzione, ricarichiamo la pagina.
 * Il controllo avviene all'apertura e ogni volta che si torna sulla scheda.
 */
const RELOAD_KEY = 'mm_fresh_reload_at';
const bundleName = (text: string) => text.match(/assets\/index-[^/"'\s]+\.js/)?.[0] || '';

function currentBundle(): string {
  const src = Array.from(document.scripts)
    .map((s) => s.getAttribute('src') || '')
    .find((s) => /assets\/index-[^/]+\.js/.test(s));
  return src ? bundleName(src) : '';
}

async function checkForUpdate(): Promise<void> {
  const current = currentBundle();
  if (!current) return;

  try {
    const res = await fetch(`./index.html?nocache=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const latest = bundleName(await res.text());
    if (!latest || latest === current) return;

    // Evita cicli di ricarica: al massimo un tentativo ogni 60 secondi
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < 60_000) return;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));

    const url = new URL(window.location.href);
    url.searchParams.set('v', String(Date.now()));
    window.location.replace(url.toString());
  } catch {
    /* offline o errore di rete: si continua con la versione già caricata */
  }
}

export function ensureLatestVersion(): void {
  if (import.meta.env.DEV) return;

  // Tolgo il parametro ?v= dall'indirizzo, resta solo il sito pulito
  const url = new URL(window.location.href);
  if (url.searchParams.has('v')) {
    url.searchParams.delete('v');
    window.history.replaceState(null, '', url.toString());
  }

  checkForUpdate();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForUpdate();
  });
}
