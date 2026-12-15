/**
 * /hi/blog/rss.xml — RSS 2.0 feed of the Hindi blog edition (S38).
 * The builder lives in src/lib/rss.ts and is shared with /blog/rss.xml.
 */
import { buildRssFeed, rssResponse } from "../../../lib/rss";

export async function GET() {
  return rssResponse(await buildRssFeed("hi"));
}
