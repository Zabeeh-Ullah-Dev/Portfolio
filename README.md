# Zabeeh Ullah — Lunar Studio

React, Tailwind CSS and Vite portfolio with a Node.js and Express API. Use Node.js 24, Python 3.10+ and MongoDB 8 or Atlas. Python prepares the offline data, validates the images and builds the optional Blender artwork. The canonical production domain is https://zabeeh-ullah.netlify.app/.

## Local setup

Copy .env.example to .env in the project root. Start MongoDB on loopback or set MONGODB_URI to an Atlas connection string including a dedicated database name. Use a database user restricted to this database. Never commit .env.

In one terminal run

    cd backend
    npm ci
    npm test
    npm run seed
    npm start

In a second terminal run

    cd frontend
    npm ci
    npm run dev

Visit http://localhost:3000. The development and preview servers proxy /api to port 4100. To test production assets run npm run build followed by npm run preview after stopping the dev server.

## Hosting

1. Create an Atlas cluster. Allow the API host's outbound IPs, enable TLS, and use a strong password. On a Node host such as Render select backend as root, npm ci as build command and npm start as start command. Set MONGODB_URI and CLIENT_ORIGIN (exact HTTPS frontend origin without trailing slash). Keep the provider's PORT. GITHUB_TOKEN is optional for higher read limits. Run npm run seed once from the host's shell. Verify GET /api/portfolio. Ensure rate limits use the correct client address behind your host's trusted proxy before opening to traffic.
2. For Netlify, use the included netlify.toml from the repository root. On Vercel select frontend as root, Vite, npm run build and dist as output. Configure VITE_API_URL as the HTTPS API origin without trailing slash, then build. All VITE_ values are public. Update index.html, robots.txt and sitemap.xml if changing the final domain.
3. Test the form on the final domain. A 201 response means MongoDB saved the inquiry. Review the contacts collection privately through Atlas. There is no public read route, email forwarding or admin UI. Configure a retention policy for inquiries before launch.

## Content and verification

Public projects and credentials live in backend/seed.json. Seeding updates matching titles without clearing collections. The frontend predev and prebuild hooks run scripts/prepare.py to validate public URLs, check WebP dimensions and regenerate frontend/src/services/data.json for offline rendering. No pip packages are required. GitHub merged PRs refresh on request every 15 minutes, with a public snapshot in backend/merged.json and the frontend fallback. GitHub credentials stay on the server.

The SVG is a hand trace of the submitted ZU logo. The original portrait from the previous site's assets/photo.jpg is clipped using a CSS and SVG mask. A CSS mask keeps the original logo paths and matches the selected accent. CSS shadows and edge lighting follow the same theme without changing the portrait file. The studio portrait uses the original pixels with a grayscale CSS treatment over a procedurally rendered eclipse. The opening uses GSAP and sections animate with ScrollTrigger. Motion for React coordinates perspective changes between product renders. The interactive request diagram uses CSS perspective. Reduced-motion settings disable the entrance and parallax animations. WhatsApp uses the confirmed number in frontend/src/components/Opening.jsx and opens a message for review. No message is sent automatically. The desktop and mobile tabs show captures of the deployments, except CodeVerse. SlayYourDay’s promotional layers show the local repository’s built-in sample study history. Exact LMS uses the deployed sign-in screen only. Hosted authentication is still pending. The ExpenseSplit form was captured by navigating from its dashboard. CodeVerse’s live bundle threw a JavaScript initialization error. For those screenshots only, a local copy moved OOP_SYSTEM_BLUEPRINTS below BASE_OOP_SYSTEM_BLUEPRINTS in frontend/src/data/oop/modules.js. No external code or deployment was changed. Recheck the live demo before removing the warning.

The gallery has eleven credentials. Eight previews are WebP renders of Zabeeh’s supplied PDFs. The McKinsey badge, IBM coursework and WordPress course previews come from the existing issuer pages. Source PDFs and their metadata are excluded. The Coursera verification codes for Google AI Professional and AI Fundamentals come from the supplied PDFs. Cisco verification requires sign-in. Aspire has no public verification URL. Run `npm run seed` from the backend directory after updating a previously seeded database to synchronize the credential records.

## Project exhibition

The gallery shows one project at a time. Each product display uses a render of the real interface mapped to a different three-dimensional scene. CSS adds pointer lighting and depth without requiring WebGL. Five smaller images provide direct navigation.

Use the previous and next buttons, the named selectors, horizontal swipes or the left and right keys while the showcase is active. Open the visual or the case-study link to inspect the original screens and deployment notes. Escape closes the dialog. System reduced motion skips 3D movement and scroll reveals.

Edit backend/seed.json for project data. Additional capture metadata lives in frontend/src/components/Work.jsx in project order. Keep those records aligned when editing this fixed five-project selection.

## Studio controls

- The small circle beside Hire Me cycles through lunar blue, mint, rose and gold. The selection stays in local browser storage. Browsers without the View Transition API and devices requesting reduced motion apply changes instantly.
- Select Terminal in the header to open the full-screen portfolio shell. Use `whoami`, `ls`, `cd skills`, `cd projects`, `cd education`, `cd certificates`, `cd experience`, `cd services`, or `cd contact`. Type `cd ..` to return home. The shell also supports `pwd`, `help`, `clear`, Tab completion and arrow-key history. Press Escape or type `exit` to return to the graphical page. Commands run locally as predefined interface actions. The app never runs operating system commands.
- The education timeline and the terminal share `frontend/src/services/education.js`, based on the [public CV](https://github.com/Zabeeh-Ullah-Dev/zabeeh-ullah-cv/blob/main/src/data/cvData.ts). Select a semester to inspect its SGPA and CGPA. The certificate gallery supports category filters and a keyboard-navigable full-size viewer. Terminal users can open each certificate from `cd certificates`.
- Studio view uses five Blender renders with actual screen captures on the devices. The full-size images are lazy-loaded near the gallery. Case studies provide original screenshots and implementation notes. See the project notes for any limitations of the hosted versions.
- A static build can display all sections using the local snapshot. The contact form needs the running Express service and MongoDB. On a static host, set VITE_API_URL before building. The app only confirms receipt when the API reports a successful save.

## Regenerating the Studio images

The optimized files are already included. To rebuild from the screen captures, run these commands from the repository root with Blender 4.3.2 and ImageMagick installed. Use `draft` in place of `final` for a quick preview, and supply only the project numbers you need.

```sh
blender -b -P design/gallery.py -- final 0 1 2 3 4
```

The service sculptures can also be rebuilt with `blender -b -P design/services.py`. Convert each resulting `design/renders/artN.png` to `frontend/public/objectN.webp` at quality 90.

## Browser checks

With the local preview running on port 3000, install Playwright in a Python virtual environment and run the regression checks from the repository root.

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/smoke.py
```

The script checks desktop and phone layouts with reduced motion, changes colors, opens the terminal and project studies, checks project links and screen captures, opens the certificate previews and exercises the form’s offline state. It intercepts the contact request before it reaches the server. Keep server validation covered with `npm --prefix backend test`.

## Lunar artwork

The hero uses the original portrait file. The corona and sky are generated from seeded noise. To rebuild the two WebP textures, install NumPy, SciPy and Pillow in a Python virtual environment and run `python design/eclipse.py`. They are already included in the production build.

The draggable globe loads near the About section. It uses D3’s orthographic projection and Natural Earth land geometry distributed by world-atlas. Arrow keys rotate the globe. The locate button restores the initial view.
