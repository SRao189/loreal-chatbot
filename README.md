# L'Oreal Smart Routine & Product Advisor

A branded chatbot project for the L'Oreal assignment.

**Live site:** https://srao189.github.io/loreal-chatbot/
**Live API:** https://loreal-chatbot.srao045.workers.dev/

The frontend (`studio/`, Next.js static export) is hosted on GitHub Pages via the
`gh-pages` branch. API calls go through a Cloudflare Worker so no API key is
exposed in browser JavaScript.

## Current app: `studio/`

The canonical frontend is the Next.js app in `studio/` — a full redesign
("Midnight Atelier": near-black stage, gold as a rare accent, real domain
controls, honest status states, Georgia display + Archivo body/label
typography). See `PRODUCT.md` and `DESIGN.md` at the repo root for the design
system. To rebuild and redeploy the static site:

```powershell
cd C:\Users\sahar\loreal-chatbot\studio
npm run build
# then copy studio/out/* into a gh-pages branch checkout and push
```

## Legacy files (root)

The original vanilla-JS version, kept for reference — no longer the deployed
frontend:

- `index.html` / `styles.css` / `script.js` / `experience.js` - original studio-stage chatbot
- `RESOURCE_cloudflare-worker.js` - secure Worker proxy for OpenAI, with Gemini fallback (still live, unchanged)
- `wrangler.toml` - Cloudflare Worker configuration (`ALLOWED_ORIGIN` now points at the GitHub Pages origin)

## Local Gemini setup

The local development path uses `C:\Users\sahar\Downloads\GEMINI KEY.txt`
without exposing it to the browser. The key has been copied into `.dev.vars`,
which is ignored by git.

Run both local servers:

```powershell
cd C:\Users\sahar\loreal-chatbot
npx wrangler dev --ip 127.0.0.1 --port 8787
python -m http.server 8088 --bind 127.0.0.1
```

Then open:

```text
http://127.0.0.1:8088/
```

On localhost, `script.js` automatically sends chat requests to
`http://127.0.0.1:8787`.

## Deployment Setup

1. Deploy the Worker:

   ```powershell
   cd C:\Users\sahar\loreal-chatbot
   npx wrangler deploy
   ```

2. Add one Worker secret:

   ```powershell
   npx wrangler secret put OPENAI_API_KEY
   ```

   If using the Gemini key instead, use:

   ```powershell
   npx wrangler secret put GEMINI_API_KEY
   ```

3. Copy the deployed Worker URL into `WORKER_ENDPOINTS.production` in `script.js`.

4. Publish the folder to GitHub Pages and submit the Pages URL.

## LevelUps included

- Maintains conversation history.
- Displays the latest user question above the response area.
- Uses distinct user and assistant chat bubbles.
