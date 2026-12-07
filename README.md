
## Pubblicazione

- Il sito live su Cloudflare (`michele-e-miriana.nozze.workers.dev`) si costruisce da solo a ogni push su `main`
  (`npm run build`, poi `npx wrangler deploy`, configurazione in `wrangler.jsonc`).
- Le variabili `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` vanno impostate tra le variabili di build di Cloudflare.
- `gh-pages` resta come copia di riserva su GitHub Pages.
