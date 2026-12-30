# rozcolthart.com

Roz Colthart's personal website. Plain HTML pages, hosted on Netlify.

- Every push to `main` republishes the site automatically.
- `netlify.toml` holds the redirects (link in bio and old Squarespace addresses).
- `netlify/functions/subscribe.mjs` adds sign-ups to Flodesk. It needs the `FLODESK_API_KEY` environment variable set in Netlify.
- `assets/site-data.js` holds the figures that change (sales total, years, Instagram followers).
