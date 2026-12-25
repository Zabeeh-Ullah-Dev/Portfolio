# Zabeeh Ullah — The Developer’s Digital Studio

React and Vite portfolio with a separately deployable Express API. Use Node.js 24 and MongoDB 8 or Atlas. The canonical production domain is https://zabeeh-ullah.netlify.app/.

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

Public projects and credentials live in backend/seed.json. Seeding updates matching titles without clearing collections. Mirror changes in frontend/src/services/data.json for offline rendering. GitHub merged PRs refresh on request every 15 minutes, with a public snapshot in backend/merged.json and the frontend fallback. GitHub credentials stay on the server.

The SVG is a hand trace of the submitted ZU logo. The original portrait from the previous site's assets/photo.jpg is clipped using a CSS and SVG mask. A CSS mask keeps the original logo paths and matches the selected accent. CSS shadows and edge lighting follow the same theme without changing the portrait file. The studio portrait uses the original pixels with a grayscale CSS treatment over a generated architectural background. The opening uses GSAP, the desk photo uses Motion for React and the project carousel uses CSS transforms. The interactive request diagram uses CSS perspective. Reduced-motion settings disable the entrance and parallax animations. WhatsApp uses the confirmed number in frontend/src/components/Opening.jsx and opens a message for review. No message is sent automatically. The desktop and mobile tabs show captures of the deployments, except CodeVerse. SlayYourDay’s promotional layers show the local repository’s built-in sample study history. Exact LMS dashboard and course images come from its own student components mounted locally with its course and academic fixtures. Hosted authentication is still pending. The ExpenseSplit form was captured by navigating from its dashboard. CodeVerse’s live bundle threw a JavaScript initialization error. For those screenshots only, a local copy moved OOP_SYSTEM_BLUEPRINTS below BASE_OOP_SYSTEM_BLUEPRINTS in frontend/src/data/oop/modules.js. No external code or deployment was changed. Recheck the live demo before removing the warning.

The gallery has eleven credentials. Eight previews are WebP renders of Zabeeh’s supplied PDFs. The McKinsey badge, IBM coursework and WordPress course previews come from the existing issuer pages. Source PDFs and their metadata are excluded. The Coursera verification codes for Google AI Professional and AI Fundamentals come from the supplied PDFs. Cisco verification requires sign-in. Aspire has no public verification URL. Run `npm run seed` from the backend directory after updating a previously seeded database to synchronize the credential records.

## Project exhibition

Five project panels move between persistent positions using CSS perspective and pointer lighting. Select a side panel to center it or select the featured panel to open the case study. Mobile screens show the active project and the edges of its nearest neighbors. GSAP handles the opening and section entrances.

Use the previous and next buttons, the named selectors, horizontal swipes or the left and right keys while the showcase is active. Open the visual or the case-study link to inspect the original screens and deployment notes. Escape closes the dialog. System reduced motion skips 3D movement and scroll reveals.

The original data is in src/services/data.json inside frontend. Additional capture metadata lives in frontend/src/components/Work.jsx in project order. Keep those records aligned when editing this fixed five-project selection.

## Studio controls

- The small circle beside Hire Me cycles through ember, ice, mint and rose. The selection stays in local browser storage. Browsers without the View Transition API and devices requesting reduced motion apply changes instantly.
- Select Terminal in the hero to open the full-screen portfolio shell. Use `whoami`, `ls`, `cd skills`, `cd projects`, `cd education`, `cd certificates`, `cd experience`, `cd services`, or `cd contact`. Type `cd ..` to return home. The shell also supports `pwd`, `help`, `clear`, Tab completion and arrow-key history. Press Escape or type `exit` to return to the graphical page. Commands run locally as predefined interface actions. The app never runs operating system commands.
- The education timeline and the terminal share `frontend/src/services/education.js`, based on the [public CV](https://github.com/Zabeeh-Ullah-Dev/zabeeh-ullah-cv/blob/main/src/data/cvData.ts). Select a semester to inspect its SGPA and CGPA. The certificate gallery supports grid and list views, categories and a keyboard-navigable full-size viewer. Terminal users can open each certificate from `cd certificates`.
- Studio view uses five Blender renders with actual screen captures on the devices. The full-size images are lazy-loaded near the gallery. Interface view shows detail crops, while the case studies provide original screenshots. See the project notes for any limitations of the hosted versions.
- A static build can display all sections using the local snapshot. The contact form needs the running Express service and MongoDB. On a static host, set VITE_API_URL before building. The app only confirms receipt when the API reports a successful save.

## Regenerating the Studio images

The optimized files are already included. To rebuild from the screen captures, run these commands from the repository root with Blender 4.3.2 and ImageMagick installed. Use `draft` in place of `final` for a quick preview, and supply only the project numbers you need.

```sh
blender -b -P design/product.py -- final 0 1 2 3 4
for i in 0 1 2 3 4; do
  convert "design/renders/real$i.png" -quality 89 "frontend/public/studio/$i.webp"
  convert "design/renders/real$i.png" -resize 224x140 -quality 82 "frontend/public/studio/small$i.webp"
done
```

The service sculptures can also be rebuilt with `blender -b -P design/services.py`. Convert each resulting `design/renders/artN.png` to `frontend/public/objectN.webp` at quality 90.
