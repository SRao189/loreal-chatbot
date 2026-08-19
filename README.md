# L'Oreal Smart Routine & Product Advisor

A branded chatbot project for the L'Oreal assignment. The static frontend can be
hosted on GitHub Pages, while API calls go through a Cloudflare Worker so no API
key is exposed in browser JavaScript.

## Files

- `index.html` - page structure and chat interface
- `styles.css` - L'Oreal-inspired visual styling
- `script.js` - chat UI, latest question display, and conversation history
- `experience.js` - native WebGL beauty shader, cursor lens, and story reveals
- `RESOURCE_cloudflare-worker.js` - secure Worker proxy for OpenAI, with Gemini fallback
- `wrangler.toml` - Cloudflare Worker configuration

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
