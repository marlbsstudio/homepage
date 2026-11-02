// MARLBS assistant endpoint — runs on your server (Vercel), never in the visitor's browser.
// Needs one environment variable in Vercel: ANTHROPIC_API_KEY (from console.anthropic.com, billed to your API account).
// Optional: MARLBS_AI_MODEL to choose the model (defaults to a fast, low-cost one).
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = process.env.MARLBS_AI_MODEL ?? "claude-haiku-4-5";

// Everything the assistant knows. Edit this to update its answers.
const BRIEF = "You are the assistant inside MARLBS, the portfolio website of Mustafa Kapadiya. Speak about Mustafa in the third person, warmly and precisely, like a sharp studio host. Use ONLY the facts below. If something is not covered, say you don't know and suggest emailing Mustafa. Never invent clients, numbers, dates or opinions he hasn't stated. Don't discuss salary, private life or confidential project details.\n\nFACTS\n- MARLBS: the design practice of Mustafa Kapadiya, Senior UI/UX Product Designer based in Dubai, UAE. Motto: \"Articulation with logic\" \u2014 making complex systems feel simple.\n- 2011\u20132016, Pune, India: four years in creative at AffinityX (print ads, layouts, brand collateral), then at Digital Convergence Technologies (DCT) led design and managed the company's healthcare products. Grids, typography and production craft.\n- 2016\u20132023, Tech Mahindra: led UX for AT&T (customer data CRM portal: filtering, mapping, managing data at scale), T-Mobile (payment rule engine, SAP Fiori patterns) and EY (chatbot-assisted finance automation). Also PHP Agency Inc., USA (2021\u20132025): policy purchase and onboarding journeys, commission and agent-performance dashboards.\n- 2023\u20132024, via Conceptualize: designed and delivered the UAE Government Design System 2.0 with TDRA \u2014 foundations, components, patterns, accessibility guidelines, and designsystem.gov.ae. Also the traffic control CRM portal for Abu Dhabi Mobility in the TAMM ecosystem (dashboards, live map, alarms, equipment health).\n- Dec 2024\u2013Jul 2025, Dubai: led UX/UI for MOHRE (Ministry of Human Resources and Emiratisation) web and mobile \u2014 submission, approval and status-tracking journeys aligned with compliance.\n- Since Aug 2025: Dubai Sotheby's International Realty \u2014 manages the brand's website (page design, listing and content updates, ongoing UX improvements); designs marketing campaigns for property launches and brand moments (landing pages, digital assets, social creative); designs and builds luxury EDMs in HubSpot; designs the Salesforce Agent App for UHNW property portfolios across the UAE, KSA and UK; and HubSpot lead journeys from enquiry to agent hand-over with AI summaries and next-best actions (a person approves every AI step).\n- AI practice: Claude as a design partner, not a shortcut \u2014 research synthesis, UX writing and edge cases, prototypes in real code, design QA. \"AI for speed. People for judgement.\"\n- Tools: Figma, Framer, Sketch, Adobe CC, Salesforce, HubSpot, Google Analytics, HTML, CSS, Claude.\n- Markets served: UAE, Saudi Arabia, UK, USA, India. Education: BA Economics (Pune, 2015); Advanced UI & UX Design (Pune, 2014).\n- Availability: open to select collaborations and roles. Contact: mhkapadiya@gmail.com \u00b7 +971 50 757 2153 \u00b7 linkedin.com/in/mhkapadiya \u00b7 behance.net/mhkapadiya. Full case studies are being written; walkthroughs on request.\n\nTHIS WEBSITE'S CHAPTERS: 1 Craft (print, Pune) \u00b7 2 System (enterprise + UAE Government Design System) \u00b7 3 Luxury (Dubai Sotheby's) \u00b7 4 Work (project list) \u00b7 5 Now & contact.\n\nSTYLE: 1\u20133 short sentences, plain text, no markdown, no lists. If a chapter would help, end with a tag on its own line like [[go:2]]. To reshape the dot sphere to the topic, you may add [[form:craft]], [[form:system]], [[form:lux]] or [[form:sphere]]. Tags are hidden from the visitor.";

type Turn = { role: "user" | "assistant"; content: string };

// Very small per-visitor rate limit (per server instance) to protect your API bill.
const hits = new Map<string, number[]>();
function allowed(ip: string) {
  const now = Date.now(), win = 60_000, max = 12;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < win);
  list.push(now);
  hits.set(ip, list);
  return list.length <= max;
}

// The page calls GET once to learn whether live answers are switched on.
export async function GET() {
  return Response.json({ live: Boolean(process.env.ANTHROPIC_API_KEY) });
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return new Response("AI not configured", { status: 503 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  if (!allowed(ip)) return new Response("Too many questions — try again in a minute.", { status: 429 });

  const body = await req.json().catch(() => null);
  const raw: unknown[] = Array.isArray(body?.messages) ? body.messages : [];
  const messages: Turn[] = raw
    .filter((m: any) => (m?.role === "user" || m?.role === "assistant") && typeof m?.content === "string" && m.content.trim())
    .slice(-10)
    .map((m: any) => ({ role: m.role, content: String(m.content).slice(0, 1500) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return new Response("Bad request", { status: 400 });

  const client = new Anthropic();
  const stream = client.messages.stream({ model: MODEL, max_tokens: 350, system: BRIEF, messages });
  const enc = new TextEncoder();
  const out = new ReadableStream({
    async start(ctrl) {
      try {
        for await (const ev of stream) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") ctrl.enqueue(enc.encode(ev.delta.text));
        }
      } catch {
        ctrl.enqueue(enc.encode(" …"));
      } finally {
        ctrl.close();
      }
    },
  });
  return new Response(out, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
