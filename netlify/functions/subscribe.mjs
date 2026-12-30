// Adds a subscriber to Flodesk and puts them in the right segments.
// The Flodesk API key lives in Netlify (Site settings > Environment variables > FLODESK_API_KEY),
// never in this file or in the browser.

// Which Flodesk segment each choice on the site goes into.
// The names on the right must match the segment names in Flodesk exactly.
const SEGMENTS = {
  // Free tools (link in bio and Positive Psychology page)
  impostor:   'impostor 5 shifts',
  confidence: 'Quiet Confidence',
  goals:      'Goal Setting',
  decisions:  'decision making toolkit',
  strengths:  'strengths analysis',
  // Other audiences (new segments to create in Flodesk: Speaking and Podcasts, Luxury Real Estate)
  speaking:   'Speaking and Podcasts',
  property:   'Luxury Real Estate',
  salon:      'www.salonstudios.co.uk',
  // Where they signed up
  'source:instagram': 'Instagram Link in Bio', // new segment to create in Flodesk
  'source:website':   'RozColthart.com maillist sign up',
};

const API = 'https://api.flodesk.com/v1';
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'POST only' }, 405);
  const key = process.env.FLODESK_API_KEY;
  if (!key) return json({ ok: false, error: 'Flodesk is not connected yet' }, 500);

  let data;
  try { data = await req.json(); } catch { return json({ ok: false, error: 'Bad request' }, 400); }
  if (data.company) return json({ ok: true }); // honeypot: bots fill this, people don't see it

  const email = String(data.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: 'Please check your email address' }, 400);
  const first_name = String(data.first_name || '').trim().slice(0, 80);
  const last_name = String(data.last_name || '').trim().slice(0, 80);
  const choices = (Array.isArray(data.choices) ? data.choices : []).filter((c) => c in SEGMENTS).slice(0, 20);

  const headers = {
    Authorization: 'Basic ' + Buffer.from(key + ':').toString('base64'),
    'Content-Type': 'application/json',
    'User-Agent': 'rozcolthart.com (netlify function)',
  };

  // Look up the segment ids by name
  const wanted = new Set(choices.map((c) => SEGMENTS[c]));
  const byName = {};
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`${API}/segments?per_page=100&page=${page}`, { headers });
    if (!r.ok) return json({ ok: false, error: 'Could not reach Flodesk' }, 502);
    const { data: segs = [], meta = {} } = await r.json();
    for (const s of segs) byName[s.name.trim().toLowerCase()] = s.id;
    if (!meta.total_pages || page >= meta.total_pages) break;
  }
  const segment_ids = [];
  const missing = [];
  for (const name of wanted) {
    const id = byName[name.toLowerCase()];
    id ? segment_ids.push(id) : missing.push(name);
  }
  if (missing.length) console.warn('Flodesk segments not found:', missing.join(', '));

  // Create or update the subscriber
  const body = { email, segment_ids };
  if (first_name) body.first_name = first_name;
  if (last_name) body.last_name = last_name;
  const r = await fetch(`${API}/subscribers`, { method: 'POST', headers, body: JSON.stringify(body) });
  if (!r.ok) {
    console.error('Flodesk subscriber error', r.status, await r.text());
    return json({ ok: false, error: 'Something went wrong, please try again' }, 502);
  }
  // Existing subscribers: make sure the new segments are added too
  if (segment_ids.length) {
    await fetch(`${API}/subscribers/${encodeURIComponent(email)}/segments`, {
      method: 'POST', headers, body: JSON.stringify({ segment_ids }),
    });
  }
  return json({ ok: true });
};

export const config = { path: '/api/subscribe' };
