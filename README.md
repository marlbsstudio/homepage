# MARLBS — Articulation with logic

The cinematic portfolio of Mustafa Kapadiya, Senior UI/UX Product Designer, Dubai.
A single scrolling page in flat, solid colour blocks: a hero kit of design props you can throw around, then five chapters — Craft, System, Luxury, Work, Ask — each with its own hands-on prop, a generative soundtrack, and an AI assistant.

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
| `design/markup.html` | All page text and structure. After editing, run `node design/build-markup.mjs` to regenerate `app/markup.ts` |
| `app/markup.ts` | Generated from `design/markup.html` — don't edit by hand |
| `app/globals.css` | All styles. Colours are the variables at the top (`--lime`, `--blue`, `--coral`, `--lilac`, `--ink`, `--paper`) |
| `public/marlbs.js` | Behaviour: hero physics kit (`ITEMS` list), print-register prop, system playground, luxury card deck, work list, assistant, soundtrack |
| `public/vendor/matter.min.js` | Matter.js physics engine for the hero kit |
| `app/api/ask/route.ts` | The AI assistant endpoint. Its knowledge is the `BRIEF` text at the top — edit it to update answers |
| `app/layout.tsx` | Page title, description, social preview |
| `public/fonts/` | Self-hosted Archivo (variable width + weight), JetBrains Mono, IBM Plex Sans Arabic |
| `public/og.png` | Link-preview image |
| `public/work/` | Project images kept for the upcoming case studies |

### Common edits

- **Add or change projects** — the `WORK` list in `public/marlbs.js` (`ch: 1` Craft, `2` System, `3` Luxury).
- **Hero props** — the `ITEMS` list in `public/marlbs.js`: `[type, label, background, text colour, width]`, types `pill`, `circ`, `key`, `tgl`, `star`, `arrow`.
- **Assistant knowledge** — the `BRIEF` in `app/api/ask/route.ts`. Also update the scripted fallback (`const K=[` in `public/marlbs.js`) if you want demo answers to match.
- **Soundtrack** — `PROG` (chords), `SECTION` (how full the track is per chapter) and the tempo `104` in `public/marlbs.js`.

## The assistant endpoint

- `GET /api/ask` → `{ live: true | false }` (whether the key is set)
- `POST /api/ask` with `{ messages: [{ role, content }] }` → streamed plain text
- Runs only on the server; the key never reaches the browser. Answers are limited to the facts in `BRIEF`, capped at 12 questions per minute per visitor.
