# MARLBS — Articulation with logic

The cinematic portfolio of Mustafa Kapadiya, Senior UI/UX Product Designer, Dubai.
Five chapters — Craft, System, Luxury, Work, Now — told through one 3D dot field, a generative soundtrack, and a live AI assistant.

## Run locally

```bash
npm install
cp .env.example .env.local   # then paste your ANTHROPIC_API_KEY (optional)
npm run dev
```

Open http://localhost:3000

## Deploy (Vercel)

1. Replace the contents of your existing repo with this folder (keep your `.git` folder), commit and push.
2. In Vercel → Project → Settings → Environment Variables, add:
   - `ANTHROPIC_API_KEY` — turns on live answers in “Ask MARLBS”. Create it at https://console.anthropic.com. It is a pay-as-you-go API account, separate from any Claude chat subscription.
   - optional `MARLBS_AI_MODEL` — choose the model (default `claude-haiku-4-5`, fast and low-cost).
   - optional `NEXT_PUBLIC_SITE_URL` — your custom domain, for link previews.
3. Redeploy.

Without the key the site still works: the assistant shows **Demo answers** (scripted). With the key it shows **Live AI**.

## Where things live

| File | What it holds |
| --- | --- |
| `app/markup.ts` | All page text and structure (chapters, rooms, contact) |
| `app/globals.css` | All styles. Colours are the variables at the top (`--yellow`, `--blue`, `--coral`, `--mint`, `--lilac`) |
| `public/marlbs.js` | Behaviour: chapters and transitions, the 3D dot field, soundtrack, design-system playground, luxury rooms, assistant |
| `app/api/ask/route.ts` | The AI assistant endpoint. Its knowledge is the `BRIEF` text at the top — edit it to update answers |
| `app/layout.tsx` | Page title, description, social preview |
| `public/fonts/` | Self-hosted Montserrat and IBM Plex Sans Arabic |
| `public/og.png` | Link-preview image |
| `public/work/` | Project images kept for the upcoming case studies |

### Common edits

- **Add or change projects** — the `WORK` list in `public/marlbs.js` (`ch: 1` Craft, `2` System, `3` Luxury).
- **Assistant knowledge** — the `BRIEF` in `app/api/ask/route.ts`. Also update the scripted fallback (`const K=[` in `public/marlbs.js`) if you want demo answers to match.
- **Soundtrack** — `PROG` (chords), `SECTION` (how full the track is per chapter) and the tempo `104` in `public/marlbs.js`.

## The assistant endpoint

- `GET /api/ask` → `{ live: true | false }` (whether the key is set)
- `POST /api/ask` with `{ messages: [{ role, content }] }` → streamed plain text
- Runs only on the server; the key never reaches the browser. Answers are limited to the facts in `BRIEF`, capped at 12 questions per minute per visitor.
