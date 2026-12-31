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
  MapPin,
  ExternalLink,
  Plus,
  X,
  Check,
} from "lucide-react";
import { linkedin } from "./identity.js";
import archive from "./merges.json";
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
function Header({ home }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className={home ? "pale" : undefined}>
        <div className="wrap bar">
          <a className="brand" href="/#home" aria-label="Zabeeh Ullah home">
            <img src="/zu.svg" width="62" height="38" alt="ZU" />
          </a>
          <nav id="nav">
            {["Work", "Services", "Open Source", "About", "Expertise"].map(
              (n) => (
                <a key={n} href={"/#" + n.toLowerCase().replace(" ", "-")}>
                  {n}
                </a>
              ),
            )}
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
    <>
      <section className="hero">
        <div className="cover wrap">
          <div className="issue mono">
            <span>
              <i />
              Available worldwide
            </span>
            <span>
              <MapPin /> Peshawar, PK <time /> PKT
            </span>
          </div>
          <h1 aria-label="Zabeeh Ullah">
            <svg
              aria-hidden="true"
              preserveAspectRatio="none"
              viewBox="0 0 1000 212"
            >
              <text
                y="190"
                x="0"
                textLength="480"
                lengthAdjust="spacingAndGlyphs"
              >
                ZABEEH
              </text>
              <text
                y="190"
                x="603"
                textLength="397"
                lengthAdjust="spacingAndGlyphs"
              >
                ULLAH
              </text>
            </svg>
          </h1>
          <div className="model" data-look="1">
            <img
              src="/media/editorial.webp"
              alt="Zabeeh Ullah"
              fetchPriority="high"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 500 750.73"
              preserveAspectRatio="xMidYMax meet"
              className="glasses"
            >
              <g className="pixel">
                <path
                  d="M181 81h134v10h-8v12h-7v9h-39v-8h-6V93h-15v10h-6v9h-37v-8h-7V91h-9Z"
                  fill="#080808"
                />
                <path
                  d="M198 87l15 15m-3-15 15 15m40-15 15 15m-3-15 15 15"
                  stroke="white"
                  strokeWidth="5"
                />
              </g>
            </svg>
          </div>
          <button
            id="styleMe"
            aria-label="Black sunglasses"
            aria-pressed="true"
          >
            <svg aria-hidden="true" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="var(--pop)"
                stroke="currentColor"
                strokeWidth="3"
              />
              <g fill="currentColor" className="eyes">
                <ellipse cx="36" cy="39" rx="5" ry="11" />
                <ellipse cx="64" cy="39" rx="5" ry="11" />
              </g>
              <path
                d="M22 56C33 84 67 84 78 56M16 59l11-6m46 0 11 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
            <span>Shades off</span>
          </button>
          <span className="lookStatus" role="status"></span>
          <svg className="spark" viewBox="0 0 110 105" aria-hidden="true">
            <path
              d="M40 4Q44 53 77 55Q44 60 40 101Q36 60 4 55Q36 53 40 4ZM85 1Q88 25 108 28Q88 30 85 53Q82 30 64 28Q82 25 85 1Z"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinejoin="round"
              fill="var(--flash)"
            />
          </svg>
          <div className="byline">
            <h2>
              Full-stack
              <br /> software engineer<em>.</em>
            </h2>
            <p>
              I build booking platforms, dashboards and custom web apps with
              React and Node.js.
            </p>
            <div className="actions">
              <a className="btn primary magnet" href="#contact">
                Start a project <Out />
              </a>
              <a className="viewWork" href="#work">
                View work <ArrowDown />
              </a>
            </div>
            <div className="reach">
              <Social mini />
              <CV />
              <Email />
            </div>
          </div>
          <button className="launch" data-film="all">
            <span className="teaser">
              {[1, 2, 3].map((i) => (
                <img key={i} src={"/media/" + i + "-sm.webp"} alt="" />
              ))}
              <Play />
            </span>
            <span className="mono">
              Project reel <small>01:00</small>
            </span>
          </button>
        </div>
      </section>
      <dialog id="lab" aria-label="Interactive code lab">
        <form method="dialog">
          <button aria-label="Close">
            <X />
          </button>
        </form>
        <div className="mono">CodeVerse / JavaScript</div>
        <h3>Watch a loop run</h3>
        <pre>
          {"let sum = 0\nfor (const n of [2, 4, 8, 16]) {\n  sum += n\n}"}
        </pre>
        <output aria-live="polite">sum = 0</output>
        <button className="btn primary" id="step">
          Next step
        </button>
        <a href="/work/codeverse/">
          Explore CodeVerse <Out />
        </a>
      </dialog>
    </>
  );
}
function Links({ p, study = false }) {
  return (
    <div className="links">
      <button className="btn filmBtn" data-film={p.slug}>
        <Play /> Watch demo
      </button>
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
        <img
          className="art"
          srcSet={
            "/media/" + index + "-sm.webp 720w, /media/" + index + ".webp 1536w"
          }
          sizes="(max-width: 899px) 90vw, 54vw"
          src={"/media/" + index + ".webp"}
          alt=""
          loading="lazy"
          width="1536"
          height="1024"
        />
        <img
          className="app"
          src={p.image}
          alt={p.title + " interface"}
          loading="lazy"
          width="1360"
          height="850"
        />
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
        <p>{p.summary}</p>
        <small>{p.role}</small>
        <p className="state">{p.status}</p>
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
        <button className="shuffle" type="button">
          <span aria-hidden="true">⚄</span> Surprise me
        </button>
        <div className="picker" role="group" aria-label="Choose project">
          <button aria-label="Previous project" data-step="-1">
            ←
          </button>
          {projects.map((p, index) => (
            <button
              key={p.slug}
              aria-controls={p.slug}
              aria-label={p.title}
              data-slide={index}
            >
              {num(index)} <span>{p.title}</span>
            </button>
          ))}
          <button aria-label="Next project" data-step="1">
            →
          </button>
        </div>
        <div className="showcase" aria-live="polite">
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
function Arcade({ memory = false }) {
  const id = memory ? "pairs" : "quest";
  return (
    <section
      id={memory ? "stack-match" : "merge-run"}
      className={"arcade " + id}
      aria-labelledby={id + "Title"}
      hidden
    >
      <div className="instructions">
        <div className="mono">
          <i /> Portfolio arcade / {memory ? "02" : "01"}
        </div>
        <h3 id={id + "Title"}>{memory ? "Stack Match" : "Merge Run"}</h3>
        <p>
          {memory
            ? "Flip two cards at a time. Find all four matching tech logos in as few turns as possible."
            : "Guide the robot to all three gold commits, then reach the green flag. Red bugs block your route."}
        </p>
        <div className="score mono">
          <strong />
          <span />
          <b />
        </div>
        <div className="feedback" role="status" aria-live="polite" />
        <div className="gameActions">
          <button className="reset">Restart</button>
          <a href={memory ? "#toolbox" : "#changes"}>
            {memory ? "Browse skills" : "Browse PRs"} <ArrowDown />
          </a>
        </div>
      </div>
      <div className="playfield">
        {memory ? (
          <div className="deck" aria-label="Matching cards" />
        ) : (
          <>
            <div
              className="maze"
              tabIndex="0"
              role="group"
              aria-label="Merge Run board. Use arrow keys to move."
            />
            <div className="directions">
              {["Left", "Up", "Down", "Right"].map((name, i) => (
                <button
                  type="button"
                  key={name}
                  data-dir={name}
                  aria-label={"Move " + name.toLowerCase()}
                >
                  {["←", "↑", "↓", "→"][i]}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
function Open() {
  const names = [...new Set(archive.map(repo))];
  return (
    <section id="open-source">
      <div className="chapter wrap">
        <Marker n="03" label="Source" />
        <div className="chapterBody">
          <div className="rule mono">Open source / {date(d.asOf)}</div>
          <div className="sourceLead">
            <Link
              href={d.search}
              className="giant"
              aria-label={merged + " merged pull requests on GitHub"}
            >
              <span data-count="">{merged}</span>
            </Link>
            <div>
              <h2>
                Open source<em>.</em>
              </h2>
              <p>
                Pull requests merged across {names.length} external repositories
                as of {date(d.asOf)}.
              </p>
              <Link href={d.search}>
                See merged PRs on GitHub <Out />
              </Link>
            </div>
          </div>
          <Arcade />
          <p id="changes" className="context">
            My latest fixes help developers spot an unknown stack name earlier
            and find the right installation command.
          </p>
          <div className="mergesGrid">
            {featured.map((r) => (
              <Link key={r.link} href={r.link} className="change">
                <div className="repo">
                  <GitMerge />
                  <span>
                    {repo(r)} <b>#{prNum(r)}</b>
                  </span>
                  <Out />
                </div>
                <h3>{r.title}</h3>
                <div className="diff" aria-hidden="true">
                  <span
                    style={{
                      width:
                        (100 * r.changes[1]) / (r.changes[1] + r.changes[2]) +
                        "%",
                    }}
                  />
                </div>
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
          <details className="archive">
            <summary>
              Browse all {archive.length} merged PRs <Plus />
            </summary>
            <div className="filters">
              <input
                type="search"
                id="searchPR"
                aria-label="Search merged pull requests"
                placeholder="Search by title or PR number"
              />
              <select id="repoFilter" aria-label="Filter by repository">
                <option value="">All repositories</option>
                {names.sort().map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <span id="resultCount" role="status">
                {archive.length} matches
              </span>
            </div>
            <div className="history">
              {archive.map((r) => (
                <Link key={r.link} data-repository={repo(r)} href={r.link}>
                  <small>
                    {repo(r)} #{prNum(r)}
                  </small>
                  <span>{r.title}</span>
                  <small>{date(r.date)}</small>
                  <Out />
                </Link>
              ))}
            </div>
          </details>
        </div>
      </div>
      <div className="marquee" aria-hidden="true">
        <div>
          {[0, 1, 2, 3].map((i) => (
            <span key={i}>
              {names.map((n) => (
                <b key={n}>
                  {n} <GitMerge />
                </b>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
const story = [
  [
    "More than code",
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
        <Marker n="04" label="About" />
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
          <a href="#credentials">
            View my credentials <ArrowDown />
          </a>
        </div>
      </section>
      <section className="chapter wrap" id="expertise">
        <Marker n="05" label="Skills" />
        <div className="chapterBody">
          <div className="rule mono">Technical skills</div>
          <h2>
            Tools of my trade<em>.</em>
          </h2>
          <Arcade memory />
          <a id="toolbox" className="lablink" href="#lab">
            Try the interactive code lab <ArrowRight />
          </a>
          <div className="keyboard">
            {skills.map(([name, tools], i) => (
              <div key={name}>
                <div className="mono">{name}</div>
                {tools.split(" · ").map((t) => {
                  const id =
                      {
                        Tailwind: "tailwindcss",
                        "C++": "cplusplus",
                        HTML: "html5",
                        "Node.js": "nodedotjs",
                        "Express.js": "express",
                        "Socket.io": "socketdotio",
                      }[t] || t.toLowerCase(),
                    file = "node_modules/simple-icons/icons/" + id + ".svg";
                  return (
                    <button
                      key={t}
                      aria-pressed="false"
                      data-tool={i}
                      data-skill={t}
                      data-example={evidence[i][1]}
                      data-url={path(projects[evidence[i][0]])}
                    >
                      {fs.existsSync(file) && (
                        <span
                          aria-hidden="true"
                          dangerouslySetInnerHTML={{
                            __html: fs.readFileSync(file, "utf8"),
                          }}
                        />
                      )}
                      {t}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="tool-info" aria-live="polite">
            Choose a key to see how I work.
          </div>
          <div className="matrix">
            {skills.map(([name, tools], i) => (
              <a
                href={path(projects[evidence[i][0]])}
                className="ability"
                key={name}
              >
                <strong>{name}</strong>
                <div>
                  <span>{tools}</span>
                  <div className="evidence">
                    <p>{evidence[i][1]}</p>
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
          <Marker n="02" label="Services" />
          <div className="chapterBody">
            <div className="rule mono">Services</div>
            <h2>
              How I can help<em>.</em>
            </h2>
            <p>
              These are estimates. We’ll agree on scope and timing before work
              begins.
            </p>
            <div className="offers">
              {services.map(([name, duration], i) => (
                <article key={name}>
                  <img
                    loading="lazy"
                    src={"/media/" + [2, 0, 3, 1, 4][i] + ".webp"}
                    alt=""
                  />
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
      <section className="wrap process">
        <h2>
          How we’ll work together<em>.</em>
        </h2>
        <div>
          {[
            [
              "Scope",
              "We agree on the audience, key features, budget and launch date.",
            ],
            [
              "Design",
              "You review a first screen and the main user journey before development.",
            ],
            [
              "Build",
              "I share a working preview so you can try the features and give feedback.",
            ],
            [
              "Launch",
              "We test the main flows on mobile and desktop, then review deployment and handover.",
            ],
          ].map(([title, desc], i) => (
            <article key={title}>
              <span className="mono">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
        <a className="btn primary" href="#contact">
          Tell me about your project <Out />
        </a>
      </section>
    </>
  );
}
function Credentials() {
  return (
    <>
      <section className="chapter wrap" id="credentials">
        <Marker n="06" label="Study" />
        <div className="chapterBody">
          <div className="rule mono">Certifications / {credentials.length}</div>
          <h2>
            Credentials<em>.</em>
          </h2>
          <details className="catalog">
            <summary>Browse all {credentials.length} certificates</summary>
            <div className="registry">
              {credentials.map((c, i) => (
                <div className="cert" key={c.title}>
                  <button
                    data-index={i}
                    data-src={c.image}
                    data-issuer={c.issuer}
                    aria-haspopup="dialog"
                  >
                    <img loading="lazy" src={c.image} alt="" />
                    <span>{c.title}</span>
                    <small>{c.date}</small>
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
          </details>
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
function Contact() {
  return (
    <section id="contact">
      <div className="wrap chapter">
        <Marker n="07" label="Contact" />
        <div className="chapterBody">
          <div className="rule mono">Get in touch</div>
          <div className="contactGrid">
            <div className="invitation">
              <h2>
                Let’s talk about
                <br />
                your project<em>.</em>
              </h2>
              <p>
                Tell me who will use your site, what they need to do and when
                you’d like to launch. I’ll reply with questions and a proposed
                next step.
              </p>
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
      <strong>
        <img src="/zu.svg" width="70" alt="ZU" /> {d.name}
      </strong>
      <button id="pause" aria-pressed="false">
        <Pause />
        <Play />
        <span>Pause motion</span>
      </button>
      <div role="status" id="notice" />
    </footer>
  );
}
const stories = [
  [
    "Study planning",
    "Choose your next focus session",
    "Keep the plan on hand",
    "I kept the timer, plan and quiz on one desk so a learner returning after a missed session can pick a task without rebuilding a schedule.",
    "A student can move from planning to a timed study block and a short knowledge check.",
    "Ask students to restart after a missed block and measure time to their next session.",
  ],
  [
    "Coding practice",
    "Trace the algorithm",
    "Pick a learning path",
    "I separated practice from account setup. A guest can explore the visual tools before deciding whether to save progress.",
    "The guest experience connects an exercise to a visual explanation. JavaScript runs locally and C++ uses a simulation.",
    "Test whether learners can predict the next array state after stepping through an example.",
  ],
  [
    "Local services",
    "Compare local providers",
    "Compare providers on the go",
    "I put service and location before the provider list. These two choices eliminate irrelevant results before a customer starts comparing prices.",
    "A visitor can narrow sample listings and preview a booking without sending a request to a provider.",
    "Test the search with residents, then validate provider availability before accepting real bookings.",
  ],
  [
    "Shared finances",
    "Review recent expenses",
    "Check the group total anywhere",
    "I placed balances beside spending trends. The balance answers who owes money, while the history helps a group check how it got there.",
    "A group can explore expenses and balances in one browser using sample data.",
    "Test split rounding and refunds with real groups before adding shared accounts.",
  ],
  [
    "College portal",
    "One sign-in for the college",
    "A focused mobile entry screen",
    "I separated the college identity from the sign-in form on desktop and prioritized the form on small screens. Role checks belong on the server.",
    "The deployed public entry page demonstrates the desktop and mobile layout. Access to private coursework is outside this demo.",
    "Connect authenticated roles and verify permissions with test accounts before introducing student records.",
  ],
];
function Reel() {
  return (
    <dialog id="reel" aria-label="Project demonstrations">
      <div className="rail">
        <strong id="filmName" />
        <form method="dialog">
          <button aria-label="Close reel">
            <X />
          </button>
        </form>
      </div>
      <div className="cinema">
        {projects.map((p, i) => (
          <div key={p.slug} data-movie={p.slug} hidden>
            {[
              p.image,
              p.slug === "exact-lms"
                ? p.image
                : "/workshots/" + p.slug + "-detail.webp",
              p.phone,
            ].map((src, j) => (
              <figure key={j} className={"frame angle" + j} hidden>
                <img
                  loading="lazy"
                  src={src}
                  alt={p.title + (j === 2 ? " mobile" : " desktop")}
                />
                <figcaption>{stories[i][j]}</figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
      <div className="rail">
        <button id="filmPlay" aria-label="Pause reel">
          <Pause />
        </button>
        <input
          type="range"
          min="0"
          step="0.1"
          id="scrub"
          aria-label="Reel position in seconds"
        />
        <span id="elapsed" />
        <a id="filmLink">
          Case study <Out />
        </a>
      </div>
    </dialog>
  );
}
function Study({ p }) {
  const story = stories[projects.indexOf(p)];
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
        className="caseArt"
        src={"/media/" + projects.indexOf(p) + ".webp"}
        alt=""
        style={{ viewTransitionName: p.slug }}
      />
      <img
        className="cover"
        src={p.image}
        alt={p.title + " desktop interface"}
        width="1360"
        height="850"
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
      <div className="caseNotes">
        {["Design decision", "What works today", "Next validation"].map(
          (title, i) => (
            <section key={title}>
              <small>0{i + 1}</small>
              <h3>{title}</h3>
              <p>{story[i + 3]}</p>
            </section>
          ),
        )}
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
      <a className="btn primary similar" href="/#contact">
        Discuss a similar project <Out />
      </a>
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
  "type",
  "workshots",
  "media",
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
    '<body id="home">',
    '<body id="home"><svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true"><defs>' +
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
        " merged pull requests as of " +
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
        <meta
          property="og:image"
          content={d.domain + (p ? p.image : "/workshots/fixnear.webp")}
        />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
          href="/space-grotesk.woff2"
        />
        <link
          rel="preload"
          href="/inter.woff2"
          as="font"
          crossOrigin="anonymous"
          type="font/woff2"
        />
        {!p && <link rel="preload" as="image" href="/media/editorial.webp" />}
        <link
          rel="preload"
          href="/type/antonio.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={css} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
        />
        <script defer src={js} />
      </head>
      <body id="home">
        <Header home={!p} />
        <main id="main">
          {p ? (
            <Study p={p} />
          ) : (
            <>
              <Hero />

              <Work />
              <Services />
              <Open />
              <About />
              <Credentials />
              <Contact />
            </>
          )}
        </main>
        <Footer />
        <Reel />
        <dialog id="zoom" aria-label="Screenshot">
          <form method="dialog">
            <button aria-label="Close">
              <X />
            </button>
          </form>
          <img alt="" />
        </dialog>
        <aside className="pointer" aria-hidden="true" />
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
