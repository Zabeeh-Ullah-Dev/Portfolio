# Zabeeh Ullah

The production site is https://zabeeh-ullah.netlify.app/. React builds static HTML for the homepage and five case studies. The interaction script progressively adds motion. Eligible desktop browsers also load an isolated Three.js module after the page loads, while mobile and reduced-motion users can inspect both WebP views.

## Run locally

Use Node 24 and Python 3. Install with `npm ci` at the repository root and `npm --prefix frontend ci`. Run `npm --prefix frontend run build`, then `python3 -m http.server 3100 -d frontend/dist`. For local function development use Netlify Dev.

Edit `backend/seed.json` for published facts, links, project copy, semester grades, featured changes and the date of the curated merge count. The public search is dynamic and may include more results. Static generation never replaces the snapshot with the older Express API. The previous MongoDB application remains separate.

## Checks

Run `python3 scripts/smoke.py` with Python Playwright and Chromium installed while the static server is running. This intercepts the contact request. Run `python3 scripts/check_links.py` separately for public HTTP checks. Some providers block automated requests. Verify rendering in a browser as well.

## Screenshots

Desktop and phone images show current public interfaces, including the SlayYourDay study desk below its configuration notice and the GDC Badraga login screen. CodeVerse uses the guest frontend of learn-cpp-js-games at 66b2dc62166d685aa2501908e07232d9c2e729e9 with the OOP_SYSTEM_BLUEPRINTS export moved below the declaration of BASE_OOP_SYSTEM_BLUEPRINTS. The Netlify build runs `bash scripts/guest.sh` from the repository root after generating the site. It verifies the archive checksum, scopes routing to /demo/codeverse/ and publishes the static guest version. The upstream repository and Vercel site are unchanged. To update the demo, check the source diff, refresh both the revision and digest, and check whether the initialization fix is still needed. Credential previews are under frontend/public/credentials. Aspire has no public issuer URL.

## Contact delivery

Netlify runs netlify/functions/contact.mjs at /api/contact. A valid message is stored in the private Netlify Blobs store named portfolio-inquiries under a date and random ID. The handler reads the record back before confirming delivery. Review inquiries through the authenticated Netlify project’s Blobs storage. This does not forward mail. Remove test records and old inquiries when no longer needed. No read endpoint is exposed. The POST route is unavailable on a plain static server.

## ZU Engine

The letter profiles, materials, assembly and rendering are in `frontend/src/engine.js`. After changing geometry, build and serve the static site at port 3100, then run `python3 scripts/render_engine.py` with Playwright and Chromium to refresh the WebP views. Rebuild to copy them into the output. The caps on device pixel ratio, render size and frame rate live in `frontend/src/motion.js`.

[Compare the old and new homepages](design/zu-review/README.md)
