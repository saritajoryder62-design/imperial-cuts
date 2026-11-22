import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/server";

/**
 * Receives one page view from PageViewTracker and saves it with the
 * `record_page_view` database function. Always answers 204, so a bad or
 * ignored request tells the sender nothing.
 */

const bodySchema = z.object({
  visitId: z.uuid(),
  path: z.string().startsWith("/").max(200),
  referrer: z.string().max(2000).optional(),
});

/** Search engines, link previews and uptime checkers are not visitors. */
const BOT_WORDS = ["bot", "crawl", "spider", "slurp", "preview", "facebookexternalhit", "headless", "lighthouse"];

function isBot(userAgent: string | null) {
  if (!userAgent) return true;
  const agent = userAgent.toLowerCase();
  return BOT_WORDS.some((word) => agent.includes(word));
}

/** Big sites send visitors from many hostnames (m.facebook.com, google.co.nz…). Count each as one source. */
const KNOWN_SOURCES = ["facebook", "instagram", "google", "bing", "duckduckgo", "tiktok"];

/**
 * Where a visit came from, from the page that linked to it.
 * "https://l.facebook.com/…" becomes "facebook", "https://www.example.co.nz/x" becomes "example.co.nz".
 * No referrer, or a link from this site, counts as "direct".
 */
function sourceOf(referrer: string | undefined, ownHost: string | null) {
  if (!referrer) return "direct";
  let host: string;
  try {
    host = new URL(referrer).hostname.replace(/^www\./, "");
  } catch {
    return "direct";
  }
  const own = ownHost?.split(":")[0].replace(/^www\./, "");
  if (!host || host === own) return "direct";
  if (host === "fb.com" || host.endsWith(".fb.com")) return "facebook";
  const parts = host.split(".");
  return KNOWN_SOURCES.find((name) => parts.includes(name)) ?? host;
}

const done = () => new Response(null, { status: 204 });

export async function POST(request: Request) {
  if (isBot(request.headers.get("user-agent"))) return done();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return done();
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return done();

  const { visitId, path, referrer } = parsed.data;
  const { error } = await createPublicClient().rpc("record_page_view", {
    p_visit_id: visitId,
    p_path: path,
    p_source: sourceOf(referrer, request.headers.get("host")),
  });
  if (error) console.error("record_page_view failed:", error.message);
  return done();
}
