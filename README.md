# Zabeeh Ullah | ZU Creative Studio

My portfolio at https://zabeeh-ullah.netlify.app/ features a Three.js workspace and five case studies. The desk renders on demand. A static version with accessible links is available for reduced motion and data saver users.

## Editing the redesign

- frontend/src/site.jsx contains the React templates for the homepage and case studies.
- frontend/src/desk.js contains the interactive Three.js geometry, camera, lighting, and SVG extrusion. The desk renders on demand. The contact section reuses a warm still. Use /?evening to inspect that lighting.
- frontend/src/motion.js handles controls, forms and transitions.
- frontend/src/style.css defines responsive layouts and motion preferences.
- frontend/public/media contains five illustrated project covers and two desk renders. The applications and credentials use the original screenshots. The campus and city scenes are illustrations.

## Run locally

Use Node 24 and Python 3. Install with `npm ci` at the repository root and `npm --prefix frontend ci`. Run `npm --prefix frontend run build`, then `python3 -m http.server 3100 -d frontend/dist`. For local function development use Netlify Dev.

Edit `backend/seed.json` for published facts, links, project copy, semester grades, featured changes and the date of the curated merge count. The public search is dynamic and may include more results. Static generation never replaces the snapshot with the older Express API. The previous MongoDB application remains separate.

## Checks

Run `python3 scripts/smoke.py` with Python Playwright and Chromium installed while the static server is running. This intercepts the contact request. Run `python3 scripts/check_links.py` separately for public HTTP checks. Some providers block automated requests. Verify rendering in a browser as well.

## Screenshots

Desktop and phone images show current public interfaces, including the SlayYourDay study desk below its configuration notice and the GDC Badraga login screen. CodeVerse uses the guest frontend of learn-cpp-js-games at 66b2dc62166d685aa2501908e07232d9c2e729e9 with the OOP_SYSTEM_BLUEPRINTS export moved below the declaration of BASE_OOP_SYSTEM_BLUEPRINTS. The Netlify build runs `bash scripts/guest.sh` from the repository root after generating the site. It verifies the archive checksum, scopes routing to /demo/codeverse/ and publishes the static guest version. The upstream repository and Vercel site are unchanged. To update the demo, check the source diff, refresh both the revision and digest, and check whether the initialization fix is still needed. Credential previews are under frontend/public/credentials. Aspire has no public issuer URL.

## Contact delivery

Netlify runs netlify/functions/contact.mjs at /api/contact. A valid message is stored in the private Netlify Blobs store named portfolio-inquiries under a date and random ID. The handler reads the record back before confirming delivery. Review inquiries through the authenticated Netlify project’s Blobs storage. This does not forward mail. Remove test records and old inquiries when no longer needed. No read endpoint is exposed. The POST route is unavailable on a plain static server.
