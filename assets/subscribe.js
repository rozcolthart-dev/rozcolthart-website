// Sends a sign up to /api/subscribe (Netlify function that talks to Flodesk).
window.rcSubscribe = async function (payload) {
  const r = await fetch('/api/subscribe', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  let out = {};
  try { out = await r.json(); } catch (e) {}
  if (!r.ok || !out.ok) throw new Error(out.error || 'Something went wrong, please try again');
  return out;
};
