import { buildSync, transformSync } from "esbuild";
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
  MapPin,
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
  ["Business websites", "1–2 weeks"],
  ["Full-stack MERN applications", "4–8 weeks"],
  ["React dashboards", "2–3 weeks"],
  ["REST APIs and integrations", "1–3 weeks"],
  ["Fixes and deployment", "1–5 days"],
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
            <span>{d.name}</span>
          </a>
          <nav id="nav">
            {["Work", "Open Source", "About", "Contact"].map((n) => (
              <a key={n} href={"/#" + n.toLowerCase().replace(" ", "-")}>
                {n}
              </a>
            ))}
          </nav>
          <CV button />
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
    <section className="hero">
      <figure className="studio">
        <img
          id="still"
          fetchPriority="high"
          src="/atelier.webp"
          srcSet="/atelier-small.webp 750w, /atelier.webp 1250w"
          sizes="(max-width: 720px) 108vw, 72vw"
          width="1250"
          height="1000"
          alt="Zabeeh Ullah with the SlayYourDay study desk and CodeVerse programming playground"
        />
        <canvas data-module={moduleURL} aria-hidden="true" hidden />
      </figure>
      <div className="wrap">
        <div className="lead">
          <div className="available">
            <i />
            Available for remote internships and freelance projects
          </div>
          <h1>
            Building software
            <br /> for the
            <br /> <em>real world.</em>
          </h1>
          <h2>
            {d.role.split(" & ")[0]} &amp; <span>{d.role.split(" & ")[1]}</span>
          </h2>
          <p>{d.intro}</p>
          <div className="actions">
            <a className="btn primary magnet" href="#work">
              Explore my work <ArrowDown />
            </a>
            <CV button />
          </div>
          <div className="reach">
            <Email />
            <Social mini />
          </div>
        </div>
      </div>
    </section>
  );
}
function Proof() {
  return (
    <div
      className="strip"
      aria-label="Portfolio highlights"
      role="region"
      id="proof"
    >
      <div className="wrap">
        {[
          [merged, "Merged PRs", d.search, "Curated " + date(d.asOf)],
          [cgpa, "CGPA", "#education", "Out of 4.00"],
          [projects.length, "Featured projects", "#work", "View selected work"],
          [
            credentials.length,
            "Credentials",
            "#credentials",
            "View certificates",
          ],
        ].map(([v, k, url, sub]) => (
          <a key={k} href={url}>
            <strong>{v}</strong>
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
const num = (i) => String(i + 1).padStart(2, "0");
function Marker({ n, label }) {
  return (
    <div className="marker mono">
      <span>{n}</span>
      {label}
    </div>
  );
}
function Feature({ p, index }) {
  return (
    <article className="project" id={p.slug}>
      <a
        className="shot"
        href={path(p)}
        aria-label={"Explore " + p.title}
        style={{ viewTransitionName: p.slug }}
      >
        <div className="screen">
          <div className="bezel" aria-hidden="true">
            <i /> {p.title.split(" (")[0]}
          </div>
          <img
            src={"/workshots/" + p.slug + "-card.webp"}
            srcSet={
              "/workshots/" + p.slug + "-card.webp 680w, " + p.image + " 1360w"
            }
            sizes="(max-width: 800px) 83vw, 48vw"
            loading="lazy"
            decoding="async"
            width="1360"
            height="850"
            alt={p.title + " interface"}
          />
        </div>
        {index === 0 && (
          <img
            className="handset"
            loading="lazy"
            width="412"
            height="870"
            src={p.phone}
            alt="SlayYourDay mobile view"
          />
        )}
        <span>
          <Out />
        </span>
      </a>
      <div className="caption">
        <div className="ordinal">
          <b aria-hidden="true">{num(index)}</b>
          <span className="mono">{p.category}</span>
        </div>
        <h3 className="mask">
          <span>{p.title}</span>
        </h3>
        <p>
          <strong>{p.problem}</strong> {p.summary}
        </p>
        <small className="status">
          {p.role} · {p.status}
        </small>
        <Tags p={p} />
        <Links p={p} />
      </div>
    </article>
  );
}
function Work() {
  return (
    <section className="chapter wrap" id="work">
      <Marker n="01" label="Work" />
      <div className="chapterBody">
        <div className="rule mono">
          Project index / 01–{num(projects.length - 1)}
        </div>
        <h2>
          Selected work<em>.</em>
        </h2>
        <div className="showcase">
          <div className="ruler" aria-hidden="true">
            <span />
          </div>
          {projects.map((p, index) => (
            <Feature key={p.slug} p={p} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
function Open() {
  const names = [...new Set(featured.map(repo))];
  return (
    <section id="open-source">
      <div className="chapter wrap">
        <Marker n="02" label="Source" />
        <div className="chapterBody">
          <div className="rule mono">Open source / {date(d.asOf)}</div>
          <div className="sourceLead">
            <Link
              href={d.search}
              className="giant"
              aria-label={merged + " curated merged pull requests on GitHub"}
            >
              <span>{merged}</span>
            </Link>
            <div>
              <h2>
                Merged in other people’s codebases<em>.</em>
              </h2>
              <p>
                Curated pull requests merged into other people’s repositories as
                of {date(d.asOf)}.
              </p>
              <Link href={d.search}>
                See merged PRs on GitHub <Out />
              </Link>
            </div>
          </div>
          <div className="timeline">
            <div
              className="map"
              role="group"
              aria-label="Filter featured pull requests by repository"
              hidden
            >
              <button aria-pressed="true" data-repo="">
                All {featured.length} featured PRs
              </button>
              {names.map((name) => (
                <button key={name} aria-pressed="false" data-repo={name}>
                  {name.split("/")[1]}
                </button>
              ))}
            </div>
            <div className="bands" aria-label="Featured merges by day">
              {[...new Set(featured.map((r) => r.date.slice(0, 10)))]
                .sort()
                .map((day) => (
                  <div key={day}>
                    <span className="mono">{date(day)}</span>
                    {featured
                      .filter((r) => r.date.startsWith(day))
                      .map((r) => (
                        <Link
                          href={r.link}
                          key={r.link}
                          data-band={repo(r)}
                          aria-label={r.title}
                        >
                          {repo(r).split("/")[1]} · #{prNum(r)}
                        </Link>
                      ))}
                  </div>
                ))}
            </div>
            <div className="mergesGrid" aria-live="polite">
              {featured.map((r) => (
                <Link
                  key={r.link}
                  href={r.link}
                  className="change"
                  data-source={repo(r)}
                >
                  <div className="repo">
                    <GitMerge />
                    <span>
                      {repo(r)} <b>#{prNum(r)}</b>
                    </span>
                    <Out />
                  </div>
                  <h3>{r.title}</h3>
                  <small>
                    {date(r.date)}{" "}
                    <span>
                      {r.changes[0]} {r.changes[0] === 1 ? "file" : "files"} · +
                      {r.changes[1]} / −{r.changes[2]} lines
                    </span>
                  </small>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
const story = [
  [
    "Behind the code",
    "I’m Zabeeh, a Computer Science student at CUSIT in Peshawar. I like problems I can see up close. How do I get back on track after missing a study session? How much do I owe a friend after a trip?",
  ],
  [
    "What I build",
    "Those questions became SlayYourDay and ExpenseSplit. I build full-stack web apps with React, Node.js, Express and MongoDB.",
  ],
  [
    "How I work",
    "I start with the decision someone needs to make. On FixNear, that meant asking for the trade and neighborhood before showing a list of professionals.",
  ],
  [
    "Open source",
    "I work on the small details that make a developer’s day easier, from clearer warnings about skipped services to commands that work with spaces in file paths.",
  ],
];
function Education() {
  const points = d.gpas.map(([grade], i) => [
    42 + 116 * i,
    44 + (4 - grade) * 165,
  ]);
  return (
    <section className="studyRecord" id="education">
      <div className="rule mono">Education</div>
      <div className="record">
        <div className="lineage">
          {[
            [
              semester + " semester · Sep 2024 – Present",
              d.degree,
              d.school + " (CUSIT)",
              "Expected graduation " + d.graduation,
            ],
            [
              "Jan – Dec 2024",
              "Diploma in Information Technology",
              "Charsadda Institute of Technology, Mandani",
              "753 / 1000",
            ],
            [
              "2021 – 2023",
              "FSc (Pre-Medical)",
              "MM College Peshawar",
              "942 / 1100",
            ],
            [
              "2019 – 2021",
              "Matriculation (Science)",
              "Hira Model High School Mandani",
              "1020 / 1100",
            ],
          ].map(([when, what, where, score]) => (
            <article key={what}>
              <div className="mono">{when}</div>
              <h3>{what}</h3>
              <p>{where}</p>
              <strong>{score}</strong>
            </article>
          ))}
        </div>
        <figure className="gradesPlot">
          <div className="mono">Cumulative GPA</div>
          <strong>{cgpa}</strong> / 4.00
          <svg
            viewBox="0 0 432 210"
            role="img"
            aria-label={
              "Semester GPA. " +
              d.gpas
                .map(([g], i) => "Semester " + (i + 1) + ", " + g)
                .join(". ")
            }
          >
            {[44, 85, 126, 167].map((y) => (
              <path
                key={y}
                d={"M10 " + y + "H422"}
                stroke="currentColor"
                opacity=".16"
              />
            ))}
            <polyline
              pathLength="1"
              points={points.map((p) => p.join(",")).join(" ")}
              fill="none"
              stroke="var(--teal)"
              strokeWidth="4"
            />
            {points.map(([x, y], i) => (
              <g key={x} textAnchor="middle">
                <circle
                  cx={x}
                  cy={y}
                  r="7"
                  fill="var(--mint)"
                  stroke="var(--pine)"
                  strokeWidth="3"
                />
                <text x={x} y={y - 28}>
                  {d.gpas[i][0]}
                </text>
                <text x={x} y="198">
                  S{num(i)}
                </text>
              </g>
            ))}
          </svg>
          <figcaption>Semester GPA · Completed terms</figcaption>
        </figure>
      </div>
    </section>
  );
}
const evidence = [
  [
    0,
    "I brought study plans, timers and quizzes together in SlayYourDay’s React interface.",
  ],
  [
    1,
    "CodeVerse separates in-browser practice from its Express account service.",
  ],
  [
    0,
    "SlayYourDay supports MongoDB persistence when a database is configured.",
  ],
  [1, "CodeVerse runs JavaScript exercises and simulates C++ step by step."],
  [2, "I published FixNear from a GitHub project to a Vercel demo."],
  [
    0,
    "SlayYourDay turns a study goal into a plan, a focus session and a quiz.",
  ],
];
function About() {
  return (
    <>
      <section className="chapter wrap" id="about">
        <Marker n="03" label="About" />
        <div className="chapterBody">
          <div className="portraitStory">
            <figure className="portrait">
              <img
                loading="lazy"
                src="/photo.jpg"
                width="300"
                height="400"
                alt={d.name}
              />
              <figcaption>
                <strong>{d.name}</strong>
                <span>{d.location}</span>
                <span className="mono">
                  <time /> PKT
                </span>
              </figcaption>
            </figure>
            <div>
              {story.map(([title, body], i) => (
                <article key={title}>
                  <div className="rule mono">{num(i)} / 04</div>
                  {i === 0 ? (
                    <h2>
                      {title}
                      <em>.</em>
                    </h2>
                  ) : (
                    <h3>{title}</h3>
                  )}
                  <p>{body}</p>
                  {i === 0 ? (
                    <CV />
                  ) : i === 3 ? (
                    <a href="#open-source">
                      Explore contributions <ArrowUp />
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
          <Education />
        </div>
      </section>
      <section className="chapter wrap" id="skills">
        <Marker n="04" label="Skills" />
        <div className="chapterBody">
          <div className="rule mono">Technical skills</div>
          <h2>
            Engineering toolkit<em>.</em>
          </h2>
          <div className="matrix">
            {skills.map(([name, tools], i) => (
              <a
                href={path(projects[evidence[i][0]])}
                className="ability"
                key={name}
              >
                <strong>
                  <svg viewBox="0 0 32 32" className="glyph" aria-hidden="true">
                    <path
                      d={
                        [
                          "M3 5H29V26H3ZM3 11H29M10 11V26",
                          "M4 4H28V14H4ZM4 18H28V28H4ZM8 9H12M8 23H12",
                          "M5 8C5 2 27 2 27 8V24C27 30 5 30 5 24ZM5 8C5 14 27 14 27 8M5 16C5 22 27 22 27 16",
                          "M10 8L2 16L10 24M22 8L30 16L22 24M19 3L13 29",
                          "M7 4V28M7 19Q25 19 25 7M19 10L25 4L30 10",
                          "M2 12L16 4L30 12L16 20ZM3 20L16 28L29 20",
                        ][i]
                      }
                    />
                  </svg>{" "}
                  {name}
                </strong>
                <div>
                  <span>{tools}</span>
                  <div className="evidence">
                    <p>{evidence[i][1]}</p>
                    <span className="route">
                      {projects[evidence[i][0]].title.split(" (")[0]}
                    </span>
                  </div>
                </div>
                <ArrowRight />
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
const offering = [
  [
    "Local businesses that need more direct inquiries.",
    [
      "Responsive service pages",
      "Location and contact information",
      "Mobile quote form",
    ],
  ],
  [
    "Teams turning a product idea into a working web app.",
    ["React interface", "Express API", "MongoDB data model"],
  ],
  [
    "Teams that need to compare and act on their data.",
    ["Filterable tables", "Interactive charts", "Responsive reports"],
  ],
  [
    "Product teams connecting different systems.",
    ["Validated endpoints", "Integration tests", "Usage examples"],
  ],
  [
    "Developers with a bug or a blocked release.",
    ["Reproducible fix", "Regression checks", "Deployment handoff"],
  ],
];
function Services() {
  return (
    <>
      <section id="services" className="wash">
        <div className="chapter wrap">
          <Marker n="05" label="Services" />
          <div className="chapterBody">
            <div className="rule mono">Services</div>
            <h2>
              What I build<em>.</em>
            </h2>
            <p>Typical timelines depend on scope.</p>
            <div className="offers">
              {services.map(([name, duration], i) => (
                <article key={name}>
                  <div className={"model m" + i} aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((n) => (
                      <i style={{ "--i": n }} key={n} />
                    ))}
                  </div>
                  <div className="mono">
                    {num(i)} / {duration}
                  </div>
                  <h3>{name}</h3>
                  <p>{offering[i][0]}</p>
                  <ul>
                    {offering[i][1].map((text) => (
                      <li key={text}>
                        <Check />
                        {text}
                      </li>
                    ))}
                  </ul>
                  <div className="steps">
                    {["Discover", "Build", "Launch"].map((step, n) => (
                      <span key={step}>
                        <b>{num(n)}</b>
                        {step}
                      </span>
                    ))}
                  </div>
                  <a
                    className="btn primary"
                    href="#contact"
                    data-service={name}
                  >
                    Discuss project <Out />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="chapter wrap" id="credentials">
        <Marker n="06" label="Study" />
        <div className="chapterBody">
          <div className="rule mono">Certifications / {credentials.length}</div>
          <h2>
            Credentials<em>.</em>
          </h2>
          <div className="registry">
            {credentials
              .slice()
              .sort((a, b) => credentialRank(a) - credentialRank(b))
              .map((c, i) => (
                <div className="cert" key={c.title}>
                  <button
                    data-index={i}
                    data-src={c.image}
                    data-issuer={c.issuer}
                    aria-haspopup="dialog"
                  >
                    <img
                      loading="lazy"
                      src={c.image}
                      alt=""
                      width="85"
                      height="62"
                    />
                    <span>
                      {c.title}
                      <small>
                        {c.issuer} · {c.date}
                      </small>
                    </span>

                    <Plus />
                  </button>
                  {c.link && (
                    <Link aria-label={"Verify " + c.title} href={c.link}>
                      <ExternalLink />
                    </Link>
                  )}
                </div>
              ))}
          </div>
          <dialog id="certificate" aria-label="Credential preview">
            <form method="dialog">
              <button aria-label="Close certificate">
                <X />
              </button>
            </form>
            <img alt="" />
            <Link href="#">
              Verify with issuer <Out />
            </Link>
          </dialog>
        </div>
      </section>
    </>
  );
}
function credentialRank(c) {
  const i = credentials.indexOf(c);
  return i < 5 ? i : c.issuer.startsWith("Cisco") ? 5 : 6;
}
function Contact() {
  return (
    <section id="contact">
      <div className="wrap chapter">
        <Marker n="07" label="Contact" />
        <div className="chapterBody">
          <div className="rule mono">Get in touch</div>
          <div className="invitationHeadline">
            <h2>
              Let’s build something <i>extraordinary.</i>
            </h2>
            <div aria-hidden="true" className="horizon">
              {[0, 1, 2, 3, 4].map((n) => (
                <i style={{ "--i": n }} key={n} />
              ))}
            </div>
          </div>
          <div className="contactGrid">
            <div className="invitation">
              <CV />
              <p>Available for remote internships and freelance projects</p>
              <Email />
              <Social />
              <div className="mono">
                {d.location} · <time /> PKT
              </div>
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
                At least 15 characters. I store your details privately to reply
                to this inquiry.
              </small>
              <button className="btn primary">
                Send message <ArrowRight />
              </button>
              <p role="status" />
            </form>
          </div>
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
      <div className="rule mono">
        Case {num(projects.indexOf(p))} / {p.category}
      </div>
      <div className={"studyLead variant" + projects.indexOf(p)}>
        <div>
          <h1>{p.title}</h1>
          <h3>{p.problem}</h3>
          <p>{p.status}</p>
          <Links p={p} study />
        </div>
        <img
          className="cover"
          src={p.image}
          alt={p.title + " desktop interface"}
          width="1360"
          height="850"
          style={{ viewTransitionName: p.slug }}
        />
      </div>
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
  "atelier.webp",
  "atelier-small.webp",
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
for (const style of ["normal", "italic"])
  fs.copyFileSync(
    "node_modules/@fontsource/newsreader/files/newsreader-latin-400-" +
      style +
      ".woff2",
    dist + "news-" + style + ".woff2",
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
const bundle = buildSync({
  entryPoints: ["src/atelier.js"],
  bundle: true,
  minify: true,
  format: "esm",
  outdir: dist,
  entryNames: "[name]-[hash]",
  metafile: true,
});
const moduleURL =
  "/" + Object.keys(bundle.metafile.outputs)[0].slice(dist.length);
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
// Store each repeating icon geometry once per static page.
function reuseIcons(html) {
  const icons = new Map();
  const result = html.replace(
    /<svg ([^>]+class="lucide lucide-([a-z0-9-]+)"[^>]*)>(.*?)<\/svg>/g,
    (_, attributes, name, paths) => {
      icons.set(name, paths);
      return (
        '<svg class="lucide lucide-' +
        name +
        '" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-' +
        name +
        '"/></svg>'
      );
    },
  );
  const defs = [...icons]
    .map(([name, paths]) => '<g id="icon-' + name + '">' + paths + "</g>")
    .join("");
  return result.replace(
    /<body[^>]*>/,
    '$&<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true"><defs>' +
      defs +
      "</defs></svg>",
  );
}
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
          href="/news-normal.woff2"
        />
        <link
          rel="preload"
          href="/inter.woff2"
          as="font"
          crossOrigin="anonymous"
          type="font/woff2"
        />
        {!p && (
          <link
            rel="preload"
            href="/atelier.webp"
            imageSrcSet="/atelier-small.webp 750w, /atelier.webp 1250w"
            imageSizes="(max-width: 720px) 108vw, 72vw"
            as="image"
            fetchPriority="high"
          />
        )}
        <link rel="stylesheet" href={css} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
        />
        <script defer src={js} />
      </head>
      <body id="home" className={p ? "detail" : "landing"}>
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
      </body>
    </html>,
  );
  fs.mkdirSync(dist + route, { recursive: true });
  fs.writeFileSync(
    dist + route + "index.html",
    "<!doctype html>" + reuseIcons(markup),
  );
}
fs.writeFileSync(
  dist + "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => "<url><loc>" + u + "</loc></url>").join("") +
    "</urlset>",
);
