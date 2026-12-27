// The one function behind /api/*. Keeping every route in one place means they share one daily budget,
// one count of requests per visitor, and one warm start.
import duel, { plan, verdict } from '../routes/duel.js';
import evidence from '../routes/evidence.js';
import health from '../routes/health.js';
import kite from '../routes/kite.js';
import live from '../routes/live.js';
import note from '../routes/note.js';
import say from '../routes/say.js';
import story from '../routes/story.js';
import wind from '../routes/wind.js';
import words from '../routes/words.js';
import year from '../routes/year.js';

const ROUTES = { health, story, year, say, duel, plan, verdict, live, kite, note, evidence, words, wind };
export const routeNames = Object.keys(ROUTES);

/** /api/story, or /api?route=story after the rewrite in vercel.json. The voice SDK adds its own path after /api/live. */
export function routeOf(url) {
  const { pathname, searchParams } = new URL(url, 'http://x');
  const path = searchParams.get('route') || pathname.replace(/^\/api\/?/, '');
  const [name, ...rest] = path.split('/');
  return Object.hasOwn(ROUTES, name) && (!rest.length || name === 'live') ? ROUTES[name] : null;
}

export default function handle(req, res) {
  const run = routeOf(req.url);
  if (run) return run(req, res);
  res.statusCode = 404;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end('{"error":{"code":"no_route","message":"There is nothing here."}}');
}
