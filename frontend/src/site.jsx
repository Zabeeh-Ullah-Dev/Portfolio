import { transformSync } from "esbuild";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ArrowUpRight as Out,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  Download,
  Menu,
  Pause,
  Play,
  Copy,
  GitMerge,
  GraduationCap,
  Mail,
  ExternalLink,
  Plus,
  X,
  Check,
} from "lucide-react";
import { linkedin } from "./identity.js";
import d from "../../backend/seed.json";

const {
  projects,
  credentials,
  featured,
  social,
  merged,
  cgpa,
  semester,
  cv,
  email,
} = d;
const date = (s) =>
  new Date(s).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const repo = (r) => r.link.split("/").slice(3, 5).join("/");
const prNum = (r) => r.link.split("/").pop();
const path = (p) => "/work/" + p.slug + "/";
const icons = {
  LinkedIn: linkedin,
  GitHub: fs.readFileSync("node_modules/simple-icons/icons/github.svg", "utf8"),
};
const services = [
  [
    "Business websites",
    "Responsive pages, service listings and a mobile quote form.",
    "1–2 weeks",
    "Map content → design pages → publish",
  ],
  [
    "Full-stack MERN applications",
    "React screens, an Express API and a MongoDB data model.",
    "4–8 weeks",
    "Scope workflows → build features → test and deploy",
  ],
  [
    "React dashboards",
    "Filterable tables, charts and responsive reporting views.",
    "2–3 weeks",
    "Define metrics → connect data → check edge cases",
  ],
  [
    "REST APIs and integrations",
    "Validated endpoints, integration tests and usage examples.",
    "1–3 weeks",
    "Agree on contracts → implement → verify responses",
  ],
  [
    "Fixes and deployment",
    "A reproducible fix, regression checks and a release handoff.",
    "1–5 days",
    "Reproduce → patch → verify the release",
  ],
];
const skills = [
  ["Frontend", "React · JavaScript · HTML · CSS · Tailwind · TypeScript"],
  ["Backend", "Node.js · Express.js · REST APIs · Socket.io"],
  ["Databases", "MongoDB · MySQL · Supabase"],
  ["Languages", "JavaScript · C++ · PHP · Python"],
  ["Workflow", "Git · GitHub · Vercel · Netlify"],
  ["Practice", "AI fundamentals · Prompt engineering · Project management"],
];
function Link({ href, children, ...props }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}
function Email() {
  return (
    <span className="email">
      <a href={"mailto:" + email}>{email}</a>
      <button
        aria-label="Copy email address"
        title="Copy email address"
        data-copy=""
      >
        <Copy />
        <Check />
      </button>
    </span>
  );
}
function Social({ mini = false }) {
  return (
    <div className="social">
      {Object.entries(social)
        .slice(0, mini ? 2 : 5)
        .map(([label, url]) => (
          <Link key={label} href={url} aria-label={label}>
            {mini ? (
              <span dangerouslySetInnerHTML={{ __html: icons[label] }} />
            ) : (
              <>
                {label}
                <Out />
              </>
            )}
          </Link>
        ))}
    </div>
  );
}
function CV({ button = false }) {
  return (
    <Link href={cv} className={button ? "btn" : "cv"}>
      Download CV <Download />
    </Link>
  );
}
function Header() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <a href="/#home" aria-label="Zabeeh Ullah home">
            <img src="/zu.svg" width="62" height="38" alt="ZU" />
          </a>
          <nav id="nav">
            {["Work", "Proof", "About", "Services", "Contact"].map((n) => (
              <a key={n} href={"/#" + n.toLowerCase()}>
                {n}
              </a>
            ))}
            <CV />
          </nav>
          <a href="/#contact" className="btn primary">
            Let’s talk <Out />
          </a>
          <button
            id="menu"
            aria-controls="nav"
            aria-expanded="false"
            aria-label="Menu"
          >
            <Menu />
            <X />
          </button>
        </div>
      </header>
    </>
  );
}
function Hero() {
  return (
    <section className="hero wrap">
      <div className="lead">
        <div className="available">
          <i />
          Available for remote internships and freelance projects
        </div>
        <h1 aria-label={d.name}>
          {d.name.split(" ").map((n) => (
            <span key={n}>
              <b>{n}</b>
            </span>
          ))}
          <svg className="mark" viewBox="0 0 340 28" aria-hidden="true">
            <path d="M4 23 Q121 -3 334 8 Q208 10 155 25" pathLength="1" />
          </svg>
        </h1>
        <h2>
          {d.role.split("Full-Stack")[0]}
          <span style={{ whiteSpace: "nowrap" }}>Full-Stack</span>
          {d.role.split("Full-Stack")[1]}
        </h2>
        <p>{d.intro}</p>
        <div className="actions">
          <a className="btn primary magnet" href="#work">
            View my work <ArrowDown />
          </a>
          <CV button />
        </div>
        <div className="reach">
          <Email />
          <Social mini />
        </div>
      </div>
      <div className="visual">
        <div className="arch">
          <img
            fetchPriority="high"
            src="/photo.jpg"
            alt="Zabeeh Ullah"
            width="300"
            height="400"
          />
        </div>
        <div className="seal" aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <defs>
              <path
                id="circle"
                d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"
              />
            </defs>
            <text>
              <textPath href="#circle" textLength="287">
                PESHAWAR • MERN • OPEN SOURCE •{" "}
              </textPath>
            </text>
          </svg>
          <Out />
        </div>
        <Link className="instrument merges" href={d.search}>
          <GitMerge />
          <strong data-count="">{merged}</strong>
          <span>Merged PRs</span>
        </Link>
        <a className="instrument grades" href="#education">
          <GraduationCap />
          <strong>
            {cgpa} <small>CGPA</small>
          </strong>
          <span>{semester} semester</span>
        </a>
        <div className="instrument ticker">
          <span className="mono">
            <i />
            Latest merged PRs
          </span>
          {featured.map((r, i) => (
            <Link key={r.link} hidden={i !== 0} href={r.link}>
              {repo(r)} #{prNum(r)} <Out />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
function Proof() {
  return (
    <div className="strip" id="proof">
      <div className="wrap">
        {[
          [merged, "Merged PRs", d.search, "Curated " + date(d.asOf)],
          [cgpa, "CGPA", "#education", "Out of 4.00"],
          [projects.length, "Shipped projects", "#work", "View selected work"],
          [
            credentials.length,
            "Credentials",
            "#credentials",
            "View certificates",
          ],
        ].map(([v, k, url, sub]) => (
          <a key={k} href={url}>
            <strong data-count="">{v}</strong>
            <span>
              {k}
              <small>{sub}</small>
            </span>
            <Out />
          </a>
        ))}
      </div>
    </div>
  );
}
function Title({ label, children }) {
  return (
    <>
      <div className="rule mono">{label}</div>
      <h2>
        {children}
        <em>.</em>
      </h2>
    </>
  );
}
function Links({ p, study = false }) {
  return (
    <div className="links">
      {p.link && (
        <Link href={p.link} className="btn primary">
          Live Demo <Out />
        </Link>
      )}
      <Link href={p.repo} className="btn">
        GitHub <Out />
      </Link>
      {!study && (
        <a href={path(p)}>
          Case study <ArrowRight />
        </a>
      )}
    </div>
  );
}
function Tags({ p }) {
  return (
    <div className="tags">
      {p.tags.split(",").map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}
function Work() {
  return (
    <section id="work" className="block wrap">
      <Title label="01 / Projects">Selected work</Title>
      <div className="railTools">
        <span className="mono" id="position" aria-live="polite">
          01 / 0{projects.length}
        </span>
        <button aria-label="Previous project" id="prev">
          <ArrowLeft />
        </button>
        <button aria-label="Next project" id="next">
          <ArrowRight />
        </button>
      </div>
      <div
        className="rail"
        role="region"
        aria-label="Projects, use left and right arrows"
        tabIndex="0"
      >
        {projects.map((p, i) => (
          <article className="project" key={p.slug}>
            <a
              className="shot"
              href={path(p)}
              style={{ viewTransitionName: p.slug }}
            >
              <img
                src={"/workshots/" + p.slug + "-card.webp"}
                fetchPriority="low"
                decoding="async"
                width="1360"
                height="850"
                loading="lazy"
                alt={p.title + " case study"}
              />
            </a>
            <div className="info">
              <div className="mono">
                0{i + 1} / {p.category}
              </div>
              <h3>{p.title}</h3>
              <p>{p.problem}</p>
              <Tags p={p} />
              <Links p={p} />
            </div>
          </article>
        ))}
      </div>
      <div className="track">
        <div />
      </div>
    </section>
  );
}
function Open() {
  const names = [...new Set([...featured.map(repo), "Base UI", "Recharts"])];
  return (
    <section className="wash" id="open-source">
      <div className="wrap block">
        <Title label="02 / Open source">Merged in public</Title>
        <div className="split">
          <div>
            <Link className="big" href={d.search}>
              <span data-count="">{merged}</span>
              <Out />
            </Link>
            <p>
              Curated pull requests merged into other people’s repositories as
              of {date(d.asOf)}.
            </p>
            <Link href={d.search}>
              See merged PRs on GitHub <Out />
            </Link>
          </div>
          <div>
            {featured.map((r) => (
              <Link className="pr" href={r.link} key={r.link}>
                <span className="mono">
                  <GitMerge />
                  {repo(r)} #{prNum(r)} <Out />
                </span>
                <h3>{r.title}</h3>
                <small>
                  {date(r.date)} · {r.changes[0]}{" "}
                  {r.changes[0] === 1 ? "file" : "files"} · +{r.changes[1]} / −
                  {r.changes[2]} lines
                </small>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="marquee" aria-hidden="true">
        <div>
          {[0, 1, 2, 3].map((i) => (
            <span key={i}>{names.join("   /   ")} / </span>
          ))}
        </div>
      </div>
    </section>
  );
}
function About() {
  return (
    <section className="wrap block" id="about">
      <Title label="03 / About">Behind the code</Title>
      <div className="split bio">
        <figure>
          <img
            loading="lazy"
            src="/photo.jpg"
            width="300"
            height="400"
            alt={d.name}
          />
          <figcaption className="mono">
            {d.location} · <time /> PKT
          </figcaption>
        </figure>
        <div>
          <h3>I’m Zabeeh, a Computer Science student at CUSIT in Peshawar.</h3>
          <p>
            I build full-stack web apps with React, Node.js, Express and
            MongoDB.
          </p>
          <p>
            I like problems I can see up close. How do I get back on track after
            missing a study session? How much do I owe a friend after a trip?
            Those questions became SlayYourDay and ExpenseSplit.
          </p>
          <p>
            In open source, I’ve been working on the small details that make a
            developer’s day easier, from clearer warnings to commands that work
            with spaces in file paths.
          </p>
          <CV />
        </div>
      </div>
      <div id="education" className="split">
        <div>
          <div className="mono">Education / {semester} semester</div>
          <h3>{d.degree}</h3>
          <p>{d.school} (CUSIT)</p>
          <p>
            Sep 2024 – Present
            <br />
            Expected graduation {d.graduation}
          </p>
          <details>
            <summary>
              Earlier studies <Plus />
            </summary>
            <p>
              Diploma in Information Technology · Charsadda Institute of
              Technology, Mandani · Jan – Dec 2024 · 753 / 1000
            </p>
            <p>
              FSc (Pre-Medical) · MM College Peshawar · 2021 – 2023 · 942 / 1100
            </p>
            <p>
              Matriculation (Science) · Hira Model High School Mandani · 2019 –
              2021 · 1020 / 1100
            </p>
          </details>
        </div>
        <div className="chart">
          <strong>{cgpa} / 4.00 CGPA</strong>
          <div className="mono">Semester GPA</div>
          <div>
            {d.gpas.map(([v, c], i) => (
              <div key={i} title={"Cumulative GPA " + (c ?? cgpa)}>
                <b>{v}</b>
                <div style={{ height: v * 31 }} />
                <small>Sem {i + 1}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div id="skills">
        <Title label="04 / Skills">Capability matrix</Title>
        {skills.map(([k, v]) => (
          <div className="row" key={k}>
            <strong>{k}</strong>
            <span>{v}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
function Services() {
  return (
    <>
      <section id="services" className="wash">
        <div className="wrap block">
          <Title label="05 / Services">What I build</Title>
          <p>Planning estimates depend on scope.</p>
          <div className="services">
            {services.map(([name, result, duration, process], i) => (
              <article key={name}>
                <span className="mono">
                  0{i + 1} / {duration}
                </span>
                <h3>{name}</h3>
                <p>{result}</p>
                <small>{process}</small>
                <a href="#contact" data-service={name}>
                  Discuss project <Out />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="credentials" className="wrap block">
        <Title label="06 / Certifications">Credentials</Title>
        {credentials.map((c, i) => (
          <div className="cert" key={c.title}>
            <button data-index={i} aria-haspopup="dialog">
              <span>{c.title}</span>
              <small>{c.date}</small>
              <Plus />
            </button>
            {c.link && (
              <Link aria-label={"Verify " + c.title} href={c.link}>
                <ExternalLink />
              </Link>
            )}
            <dialog aria-label={c.title}>
              <form method="dialog">
                <button aria-label="Close certificate">
                  <X />
                </button>
              </form>
              <img data-src={c.image} alt={c.title + " — " + c.issuer} />
              {c.link && (
                <Link href={c.link}>
                  Verify with {c.issuer} <Out />
                </Link>
              )}
            </dialog>
          </div>
        ))}
      </section>
    </>
  );
}
function Contact() {
  return (
    <section className="wash" id="contact">
      <div className="wrap block">
        <div className="rule mono">07 / Contact</div>
        <h2>
          Let’s build
          <br />
          <i>something extraordinary.</i>
        </h2>
        <div className="split">
          <div>
            <Email />
            <Social />
          </div>
          <form id="inquiry" method="POST" action="/api/contact">
            <fieldset>
              <legend>What’s on your mind?</legend>
              {["Freelance project", "Internship"].map((s, i) => (
                <label key={s}>
                  <input
                    type="radio"
                    name="type"
                    value={s}
                    defaultChecked={!i}
                  />
                  {s}
                </label>
              ))}
            </fieldset>
            <div className="fields">
              <label>
                Your name
                <input
                  name="name"
                  autoComplete="name"
                  minLength="2"
                  maxLength="90"
                  required
                />
              </label>
              <label>
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  name="email"
                  maxLength="254"
                  required
                />
              </label>
            </div>
            <div className="fields" id="freelance">
              <label>
                Project type
                <select name="service">
                  {["Other", ...services.map((s) => s[0])].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label>
                Budget (USD)
                <select name="budget">
                  {[
                    "To discuss",
                    "Under $500",
                    "$500 – $1,000",
                    "$1,000 – $3,000",
                    "$3,000+",
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
            <label hidden>
              Website
              <input name="website" tabIndex="-1" autoComplete="off" />
            </label>
            <label>
              Message <small id="length">0 / 3000</small>
              <textarea
                name="message"
                minLength="15"
                maxLength="3000"
                required
                rows="5"
                aria-describedby="privacy"
              />
            </label>
            <small id="privacy">
              At least 15 characters. I store your details privately to reply to
              this inquiry.
            </small>
            <button className="btn primary">
              Send message <ArrowRight />
            </button>
            <p role="status" />
          </form>
        </div>
      </div>
    </section>
  );
}
function Footer() {
  return (
    <footer className="wrap">
      <div>
        <Email />
        <CV />
        <a href="#home">
          Back to top <ArrowUp />
        </a>
      </div>
      <Social />
      <strong>{d.name}</strong>
      <button id="pause" aria-pressed="false">
        <Pause />
        <Play />
        <span>Pause motion</span>
      </button>
      <div role="status" id="notice" />
    </footer>
  );
}
function Study({ p }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  return (
    <article className="case wrap block">
      <a href="/#work">
        <ArrowLeft /> Selected work
      </a>
      <div className="rule mono">{p.category}</div>
      <h1>{p.title}</h1>
      <h3>{p.problem}</h3>
      <Links p={p} study />
      <img
        className="cover"
        src={p.image}
        alt={p.title + " desktop interface"}
        width="1360"
        height="850"
        style={{ viewTransitionName: p.slug }}
      />
      <div className="split">
        <div>
          <div className="mono">My role</div>
          <h3>{p.role}</h3>
          <Tags p={p} />
        </div>
        <div>
          <h3>The problem</h3>
          <p>{p.challenge}</p>
        </div>
      </div>
      <div className="rule mono">Architecture</div>
      <ol className="flow">
        {p.flow.map((s, i) => (
          <li key={s}>
            {s}
            {i < 2 && <ArrowRight />}
          </li>
        ))}
      </ol>
      <p>{p.architecture}</p>
      <div className="split built">
        <img
          loading="lazy"
          src={p.phone}
          alt={p.title + " phone interface"}
          width="412"
          height="870"
        />
        <div>
          <h2>What I built</h2>
          <p>{p.summary}</p>
          <p className="note">{p.status}</p>
          <h2>What I learned</h2>
          <p>{p.lesson}</p>
          <Links p={p} study />
        </div>
      </div>
      <a className="next" href={path(next)}>
        Next project{" "}
        <strong>
          {next.title} <ArrowRight />
        </strong>
      </a>
    </article>
  );
}
const dist = "dist/";
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);
for (const item of [
  "zu.svg",
  "photo.jpg",
  "credentials",
  "robots.txt",
  "preview.jpg",
  "workshots",
])
  fs.cpSync("public/" + item, dist + item, { recursive: true });
for (const name of ["space-grotesk", "inter", "jetbrains-mono"])
  fs.copyFileSync(
    "node_modules/@fontsource-variable/" +
      name +
      "/files/" +
      name +
      "-latin-wght-normal.woff2",
    dist + name + ".woff2",
  );
function asset(name, ext) {
  const source = transformSync(fs.readFileSync("src/" + name + "." + ext), {
    loader: ext,
    minify: true,
  }).code;
  const filename =
    name +
    "-" +
    createHash("sha256").update(source).digest("hex").slice(0, 10) +
    "." +
    ext;
  fs.writeFileSync(dist + filename, source);
  return "/" + filename;
}
const css = asset("style", "css"),
  js = asset("motion", "js");
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: d.name,
  jobTitle: d.role,
  url: d.domain,
  email: d.email,
  image: d.domain + "/photo.jpg",
  sameAs: Object.values(social).slice(0, 4),
};
const urls = [];
for (const p of [null, ...projects]) {
  const route = p ? path(p) : "/",
    canonical = d.domain + route,
    title = p ? p.title + " — " + d.name : d.name + " | " + d.role,
    desc = p
      ? p.summary
      : d.intro +
        " " +
        merged +
        " curated merged pull requests as of " +
        date(d.asOf) +
        ".";
  urls.push(canonical);
  const markup = renderToStaticMarkup(
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={canonical} />
        <link rel="icon" href="/zu.svg" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={d.domain + "/preview.jpg"} />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
          href="/space-grotesk.woff2"
        />
        <link rel="stylesheet" href={css} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
        />
        <script defer src={js} />
      </head>
      <body id="home">
        <Header />
        <main id="main">
          {p ? (
            <Study p={p} />
          ) : (
            <>
              <Hero />
              <Proof />
              <Work />
              <Open />
              <About />
              <Services />
              <Contact />
            </>
          )}
        </main>
        <Footer />
        <aside className="pointer" aria-hidden="true" />
      </body>
    </html>,
  );
  fs.mkdirSync(dist + route, { recursive: true });
  fs.writeFileSync(dist + route + "index.html", "<!doctype html>" + markup);
}
fs.writeFileSync(
  dist + "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => "<url><loc>" + u + "</loc></url>").join("") +
    "</urlset>",
);
