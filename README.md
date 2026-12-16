# MARLBS — Articulation with logic

The cinematic portfolio of Mustafa Kapadiya, Senior UI/UX Product Designer, Dubai.
A single scrolling page in flat, solid colour blocks: a hero kit of design props you can throw around, then four chapters — Craft, System, Luxury, Work — each with its own hands-on prop and a generative soundtrack, plus full case studies.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy (Vercel)

1. Replace the contents of your existing repo with this folder (keep your `.git` folder), commit and push.
2. Optional, in Vercel → Project → Settings → Environment Variables: `NEXT_PUBLIC_SITE_URL` — your custom domain, for link previews.
3. Redeploy.

## Where things live

| File | What it holds |
| --- | --- |
| `design/markup.html` | All page text and structure. After editing, run `node design/build-markup.mjs` to regenerate `app/markup.ts` |
| `app/markup.ts` | Generated from `design/markup.html` — don't edit by hand |
| `app/globals.css` | All styles. Colours are the variables at the top (`--lime`, `--blue`, `--coral`, `--lilac`, `--ink`, `--paper`) |
| `public/marlbs.js` | Behaviour: hero physics kit (`ITEMS` list), print-register prop, system playground, luxury card deck, work list, soundtrack |
| `app/work/uae-design-system/page.tsx`, `app/work/mohre/page.tsx` | The two case-study pages (title, description, link preview) |
| `app/work/cases.ts` | Case-study text and structure |
| `public/case.js` | Case-study behaviour: hero animations, chapter index, EN/AR slider, 60/40 split, gallery, lightbox |
| `public/work/cs/` | Case-study images |
| `public/vendor/matter.min.js` | Matter.js physics engine for the hero kit |
| `app/layout.tsx` | Page title, description, social preview |
| `public/fonts/` | Self-hosted Archivo (variable width + weight), JetBrains Mono, IBM Plex Sans Arabic |
| `public/og.png` | Link-preview image |
| `public/work/` | Project images |

### Common edits

- **Add or change projects** — the `WORK` list in `public/marlbs.js` (`ch: 1` Craft, `2` System, `3` Luxury).
- **Hero props** — the `ITEMS` list in `public/marlbs.js`: `[type, label, background, text colour, width]`, types `pill`, `circ`, `key`, `tgl`, `star`, `arrow`.
- **Case studies** — edit `app/work/cases.ts`; home cards are in `design/markup.html` (the `pair` block). A work-list row links to a case study when its `WORK` entry has `cs:'/work/…'`.
- **Soundtrack** — `PROG` (chords), `SECTION` (how full the track is per chapter) and the tempo `104` in `public/marlbs.js`.
