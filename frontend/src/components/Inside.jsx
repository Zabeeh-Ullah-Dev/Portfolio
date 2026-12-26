import Activity from "./Activity";
import { education, results } from "../services/education";
import { lazy, Suspense, useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  FileText,
  GitMerge,
  MapPin,
  Plus,
  Rocket,
  Pause,
  Play,
  Clock3,
  Maximize2,
  X,
} from "lucide-react";
import { Sculpture, Channel, Logo, Networks, resume } from "./Opening";
import mongo from "simple-icons/icons/mongodb.svg?raw";
import node from "simple-icons/icons/nodedotjs.svg?raw";
import react from "simple-icons/icons/react.svg?raw";
import express from "simple-icons/icons/express.svg?raw";
import js from "simple-icons/icons/javascript.svg?raw";
import github from "simple-icons/icons/github.svg?raw";
import git from "simple-icons/icons/git.svg?raw";
import cpp from "simple-icons/icons/cplusplus.svg?raw";
import mysql from "simple-icons/icons/mysql.svg?raw";
import vercel from "simple-icons/icons/vercel.svg?raw";
import netlify from "simple-icons/icons/netlify.svg?raw";
import tailwind from "simple-icons/icons/tailwindcss.svg?raw";
import python from "simple-icons/icons/python.svg?raw";
import html from "simple-icons/icons/html5.svg?raw";
import css from "simple-icons/icons/css.svg?raw";

const count = (i) => String(i).padStart(2, "0");
function SymbolMark({ icon }) {
  return (
    <span
      className="symbolMark"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: icon }}
    />
  );
}

function Illuminated({ text }) {
  return (
    <p className="words">
      {text.split(" ").map((part, index) => (
        <span key={index}>{part} </span>
      ))}
    </p>
  );
}
const Globe = lazy(() => import("./Globe"));
export function About() {
  const [near, setNear] = useState(false);
  const frame = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "500px" },
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);
  return (
    <section className="slab paper" id="about">
      <div className="bound bio grid items-center gap-12 md:grid-cols-[1fr_36%] lg:gap-[8vw]">
        <figure ref={frame} className="portraitFrame relative">
          <div className="portrait">
            <img
              src="/photo.jpg"
              alt="Zabeeh Ullah"
              loading="lazy"
              width="300"
              height="400"
            />
          </div>
          <div className="architectural">
            {near && (
              <Suspense fallback={null}>
                <Globe />
              </Suspense>
            )}
          </div>
          <figcaption className="spread micro">
            <span>Drag to rotate</span>
            <Clock />
          </figcaption>
        </figure>
        <div className="story">
          <div className="kicker">About me</div>
          <h2>
            Behind the code<span>.</span>
          </h2>
          <Illuminated text="I’m Zabeeh, a Computer Science student at CUSIT in Peshawar. I build full-stack web apps with React, Node.js, Express and MongoDB." />
          <Illuminated text="I like problems I can see up close. How do I get back on track after missing a study session? How much do I owe a friend after a trip? Those questions became SlayYourDay and ExpenseSplit." />
          <Illuminated text="In open source, I’ve been working on the small details that make a developer’s day easier, from clearer warnings to commands that work with spaces in file paths." />
          <div className="local micro flex-wrap">
            <span>
              <MapPin /> Peshawar, Pakistan
            </span>
            <span>
              <i /> Available for work
            </span>
          </div>
          <div className="flex gap-3 flex-wrap">
            <a
              className="control"
              href={resume}
              target="_blank"
              rel="noreferrer"
            >
              <FileText /> View CV
            </a>
            <a className="control solid" href="#contact">
              Let’s talk <ArrowUpRight />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
function Progress() {
  const [term, select] = useState(results.length - 1);
  return (
    <figure className="transcript">
      <figcaption className="spread micro">
        <span>Semester GPA</span> <span>Scale / 4.00</span>
      </figcaption>
      <div className="graph grid grid-cols-4 gap-2">
        {results.map(([grade], i) => (
          <button
            key={i}
            aria-pressed={term === i}
            onClick={() => select(i)}
            aria-label={
              grade.toFixed(2) +
              " S" +
              count(i + 1) +
              ", semester " +
              (i + 1) +
              " GPA"
            }
          >
            <span style={{ height: grade * 25 + "%" }}>
              <b>{grade.toFixed(2)}</b>
            </span>{" "}
            S{count(i + 1)}
          </button>
        ))}
      </div>
      <div className="spread micro" aria-live="polite">
        <span>Semester {count(term + 1)}</span>
        <strong>{results[term][1].toFixed(2)} CGPA</strong>
      </div>
    </figure>
  );
}
function Education() {
  return (
    <section id="education" className="slab paper">
      <div className="bound">
        <div className="kicker">Education</div>
        <div className="grid gap-12 lg:grid-cols-[37%_1fr] items-start">
          <div>
            <h2>
              My studies<span>.</span>
            </h2>
            <Progress />
          </div>
          <div className="track">
            {education.map(([name, institute, date, grade], i) => (
              <details className="ruled" key={name} open={!i}>
                <summary>
                  <span className="micro">{date}</span>
                  <span className="spread">
                    {name}
                    <Plus />
                  </span>
                </summary>
                <div>
                  <p>{institute}</p>
                  <strong>{grade}</strong>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
export const stack = [
  [
    "React",
    react,
    "Frontend",
    "The form checks your name, email and message in the browser. React sends the details to the contact API and waits for confirmation.",
    "JavaScript · HTML5 · CSS3 · Responsive UI",
  ],
  [
    "Node.js",
    node,
    "Runtime",
    "Node runs the application server. While a message is being saved, the server can continue handling other requests.",
    "Asynchronous JavaScript · Deployment",
  ],
  [
    "Express.js",
    express,
    "API",
    "The contact endpoint checks the submission rate, rejects spam and validates each field before passing the inquiry to the database.",
    "REST APIs · Validation · Error handling",
  ],
  [
    "MongoDB",
    mongo,
    "Database",
    "Mongoose writes valid inquiries to a private collection. If storage is offline, the form reports a problem instead of confirming delivery.",
    "Mongoose · Data modeling · Queries",
  ],
];
export const toolsets = [
  [
    "Frontend",
    [
      ["React", react],
      ["HTML", html],
      ["CSS", css],
      ["Tailwind", tailwind],
    ],
    "Responsive layouts and reusable interfaces",
  ],
  [
    "Backend",
    [
      ["Node.js", node],
      ["Express.js", express],
    ],
    "REST APIs, input validation and error handling",
  ],
  [
    "Databases",
    [
      ["MongoDB", mongo],
      ["MySQL", mysql],
    ],
    "Data modeling and queries",
  ],
  [
    "Languages",
    [
      ["C/C++", cpp],
      ["JavaScript", js],
      ["Python", python],
    ],
    "Object-oriented programming, data structures and algorithms",
  ],
  [
    "Workflow",
    [
      ["Git", git],
      ["GitHub", github],
      ["Vercel", vercel],
      ["Netlify", netlify],
    ],
    "VS Code, testing and deployment",
  ],
  [
    "Practice",
    [],
    "AI fundamentals, prompt engineering, responsible AI and project management",
  ],
];
function Strip() {
  const [paused, pause] = useState(false);
  const marks = Array.from(
    new Map(
      [...stack, ...toolsets.flatMap(([, items]) => items)].map(
        ([name, icon]) => [name, icon],
      ),
    ),
  );
  const ring = useRef(),
    angle = useRef(0),
    drag = useRef(null);
  function spin(n) {
    angle.current += n;
    ring.current.style.setProperty("--turn", angle.current + "deg");
  }
  function bearing(e) {
    const b = ring.current.getBoundingClientRect();
    return (
      (Math.atan2(
        e.clientY - b.top - b.height / 2,
        e.clientX - b.left - b.width / 2,
      ) *
        180) /
      Math.PI
    );
  }
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion:reduce)");
    let frame, prev;
    function tick(t) {
      if (
        prev &&
        !paused &&
        !mq.matches &&
        drag.current === null &&
        !document.body.classList.contains("paused")
      )
        spin(Math.min(t - prev, 50) * 0.005);
      prev = t;
      frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !paused) frame = requestAnimationFrame(tick);
    });
    observer.observe(ring.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [paused]);
  return (
    <div className="orbit">
      <div
        className="ring"
        ref={ring}
        role="group"
        tabIndex={0}
        aria-label="Skills orbit. Drag or use arrow keys"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = bearing(e);
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerMove={(e) => {
          if (drag.current !== null) {
            const a = bearing(e);
            spin(a - drag.current);
            drag.current = a;
          }
        }}
        onKeyDown={(e) => {
          if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
            e.preventDefault();
            spin(e.key === "ArrowLeft" ? -20 : 20);
          }
        }}
      >
        {marks.map(([name, icon], i) => (
          <span
            title={name}
            key={name}
            style={{ "--a": (i * 360) / marks.length + "deg" }}
          >
            <SymbolMark icon={icon} />
          </span>
        ))}
      </div>
      <div className="hub">
        <strong>MERN</strong>
        <span className="micro">Drag to orbit</span>
        <button
          className="square control"
          onClick={() => pause(!paused)}
          aria-label={paused ? "Play skills" : "Pause skills"}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      </div>
    </div>
  );
}
function Skills() {
  const [layer, select] = useState(0);
  const [name, icon, role, description, tools] = stack[layer];
  return (
    <section id="expertise" className="slab">
      <div className="bound">
        <div className="kicker">Technical skills</div>
        <h2>
          Inside the stack<span>.</span>
        </h2>
        <div className="flow grid items-center md:grid-cols-2">
          <Strip />
          <div>
            <div
              className="model"
              role="group"
              aria-label="Explore the MERN layers"
            >
              <div className="signal" aria-hidden="true">
                <i />
                <i />
              </div>
              {stack.map(([tech, mark, job], i) => (
                <button
                  key={tech}
                  aria-pressed={i === layer}
                  onClick={() => select(i)}
                  aria-label={tech + " " + job}
                >
                  <span className="metal">
                    <SymbolMark icon={mark} />
                  </span>
                  <span className="callout">{tech}</span>
                </button>
              ))}
            </div>
            <div className="layerText">
              <div className="micro">
                Example flow &nbsp; / &nbsp; Contact form
              </div>
              <div key={layer} aria-live="polite">
                <h3>
                  <SymbolMark icon={icon} />
                  {name}
                </h3>
                <strong className="micro">
                  {count(layer + 1)} &nbsp; / &nbsp; {role}
                </strong>
                <p>{description}</p>
                <div className="tools">{tools}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="kit grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {toolsets.map(([title, marks, text]) => (
            <article key={title}>
              <h3>{title}</h3>
              <div className="flex flex-wrap gap-4">
                {marks.map(([title, icon]) => (
                  <span className="inline-flex items-center gap-2" key={title}>
                    <SymbolMark icon={icon} />
                    {title}
                  </span>
                ))}
              </div>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
const contributions = {
  "flisk-sh/flisk-cli/1336": [
    "Catching skipped services",
    "Some stack names caused the discovery tool to skip entire folders. I added name validation and a warning that points to the overlooked manifest.",
    7,
    145,
    30,
  ],
  "flisk-sh/flisk-export/103": [
    "Keeping required secrets in sync",
    "The Render exporter missed required secret names. I reused the existing validation, sorted the names and removed duplicates without copying any secret values.",
    2,
    77,
    11,
  ],
  "flisk-sh/flisk-cli/1288": [
    "Handling spaces in file paths",
    "Recovery commands could break when installation paths contained spaces or quotes. I updated the command hints to quote those paths correctly.",
    7,
    111,
    47,
  ],
  "flisk-sh/flisk-cli/1284": [
    "Reporting queue health accurately",
    "A PostgreSQL outage made a healthy queue appear broken. I changed the status check to account for the dependencies each service actually uses.",
    22,
    186,
    63,
  ],
};
function Experience({ prs }) {
  return (
    <section className="slab paper" id="experience">
      <div className="bound">
        <div className="sourceHead">
          <div className="kicker">Open source</div>
          <h2>
            Contributions<span>.</span>
          </h2>
          <a
            className="underline"
            href="https://github.com/Zabeeh-Ullah-Dev"
            target="_blank"
            rel="noreferrer"
          >
            <SymbolMark icon={github} /> GitHub profile <ArrowUpRight />
          </a>
        </div>
        {prs.some((p) => Number.isFinite(Date.parse(p.date))) && (
          <Activity prs={prs} />
        )}
        <div className="commits">
          <svg
            className="route"
            viewBox="0 0 64 600"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              pathLength="1"
              d="M8 0 C8 120 54 80 54 150 S8 245 8 300 S54 385 54 450 S8 525 8 600"
            />
          </svg>
          {prs.map(({ title, link, date }) => {
            const [org, repo, , number] = new URL(link).pathname
              .slice(1)
              .split("/");
            const [headline, text, files, adds, removes] = contributions[
              [org, repo, number].join("/")
            ] || [title];
            return (
              <article className="ruled" key={link}>
                <GitMerge />
                <div className="spread micro flex-wrap">
                  <span>
                    {org}/{repo}
                  </span>
                  <time>
                    {new Date(date).toLocaleDateString("en-GB", {
                      timeZone: "UTC",
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </time>
                </div>
                <h3>{headline}</h3>
                <p>{text}</p>
                <div className="spread flex-wrap">
                  <a
                    className="underline"
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Merged #{number} <ArrowUpRight />
                  </a>
                  {files && (
                    <div className="diff">
                      {files} files <b>+{adds}</b> <em>−{removes}</em>
                      <i
                        aria-hidden="true"
                        style={{
                          "--percent": (adds / (adds + removes)) * 100 + "%",
                        }}
                      />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export function Profile({ prs }) {
  return (
    <>
      <Education />
      <Skills />
      <Experience prs={prs} />
    </>
  );
}
export const images = {
  "Google Prompting Essentials": 0,
  "Google Project Management Professional Certificate": 1,
  "McKinsey.org Forward Program": 2,
  "2026 Aspire Leaders Program": 3,
  "CCNA: Introduction to Networks": 4,
  "Google AI Essentials": 5,
  "Google AI Professional Certificate": 6,
  "Introduction to AI": 7,
  "WordPress Website Development Course": 8,
  "Introduction to HTML, CSS and JavaScript": 9,
  "AI Fundamentals": 10,
};
export function Verification({ item }) {
  return item.link ? (
    <a className="underline" href={item.link} target="_blank" rel="noreferrer">
      {item.issuer.startsWith("Cisco")
        ? "Verify with Cisco sign-in"
        : "Verify credential"}
      <ArrowUpRight />
    </a>
  ) : (
    <span>No public verification URL</span>
  );
}
function Certificate({ item, big = false }) {
  const id = images[item.title];
  return id === undefined ? (
    <span>{item.issuer}</span>
  ) : (
    <img
      loading={big ? "eager" : "lazy"}
      alt={big ? item.title + " — Zabeeh Ullah" : ""}
      src={(big ? "/credentials/" : "/certificate") + id + ".webp"}
    />
  );
}
function Viewer({ list, index, select, close }) {
  const ref = useRef();
  const item = list[index];
  const move = (n) => select((index + n + list.length) % list.length);
  useEffect(() => {
    const dialog = ref.current,
      trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      trigger?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      className="zoomProof"
      ref={ref}
      aria-labelledby="credentialName"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      <div className="proofViewer">
        <div className="spread">
          <div aria-live="polite">
            <div className="micro">
              {item.issuer} · {item.date}
            </div>
            <h3 id="credentialName">{item.title}</h3>
          </div>
          <button
            className="control square"
            aria-label="Close preview"
            onClick={close}
          >
            <X />
          </button>
        </div>
        <a
          className="bigImage"
          key={item.title}
          href={"/credentials/" + images[item.title] + ".webp"}
          aria-label="Open full-resolution image"
          target="_blank"
          rel="noreferrer"
        >
          <Certificate item={item} big />
        </a>
        <div className="spread proofFoot">
          {list.length > 1 && (
            <div>
              <button
                className="control square"
                aria-label="Previous certificate"
                onClick={() => move(-1)}
              >
                <ArrowLeft />
              </button>
              {count(index + 1)} / {count(list.length)}
              <button
                className="control square"
                aria-label="Next certificate"
                onClick={() => move(1)}
              >
                <ArrowRight />
              </button>
            </div>
          )}
          <Verification item={item} />
        </div>
      </div>
    </dialog>
  );
}
export function Archive({ rows }) {
  const rail = useRef(null);
  const [category, filter] = useState("All");
  const [active, select] = useState(null);
  const list = rows.filter(
    (row) => category === "All" || row.category === category,
  );
  return (
    <section className="slab" id="certifications">
      <div className="bound">
        <div className="kicker">Credential archive</div>
        <h2>
          Certifications<span>.</span>
        </h2>
        <div
          className="categories flex gap-2 flex-wrap"
          role="group"
          aria-label="Filter certificates"
        >
          {["All", ...new Set(rows.map((row) => row.category))].map((cat) => (
            <button
              key={cat}
              aria-pressed={category === cat}
              onClick={() => {
                filter(cat);
                rail.current.scrollLeft = 0;
              }}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="railControls">
          <span className="micro" aria-live="polite">
            {list.length} {list.length === 1 ? "credential" : "credentials"}
          </span>
          {list.length > 1 &&
            [-1, 1].map((dir) => (
              <button
                key={dir}
                aria-label={
                  dir < 0 ? "Previous credentials" : "Next credentials"
                }
                className="control square"
                onClick={() => {
                  const el = rail.current;
                  const step =
                    el.children[1].offsetLeft - el.children[0].offsetLeft;
                  const last =
                    el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
                  el.scrollTo({
                    left:
                      dir > 0 && last
                        ? 0
                        : dir < 0 && el.scrollLeft < 1
                          ? el.scrollWidth
                          : el.scrollLeft + step * dir,
                    behavior: matchMedia("(prefers-reduced-motion:reduce)")
                      .matches
                      ? "instant"
                      : "smooth",
                  });
                }}
              >
                {dir < 0 ? <ArrowLeft /> : <ArrowRight />}
              </button>
            ))}
        </div>
        <div className="museum" ref={rail}>
          {list.map((item, i) => (
            <article key={item.title}>
              <button
                className="proofButton"
                onClick={() => select(i)}
                aria-haspopup="dialog"
                aria-label={"Preview " + item.title}
              >
                <Certificate item={item} />
                <Maximize2 />
              </button>
              <div className="micro">
                {item.issuer} &nbsp; / &nbsp; {item.date}
              </div>
              <h3>
                <button onClick={() => select(i)}>{item.title}</button>
              </h3>
              <Verification item={item} />
            </article>
          ))}
        </div>
        {active !== null && list[active] && (
          <Viewer
            list={list}
            index={active}
            select={select}
            close={() => select(null)}
          />
        )}
      </div>
    </section>
  );
}
const problems = [
  "Customers can’t find your opening hours or work out how to book.",
  "Your team copies the same information between spreadsheets.",
  "It takes three screens to answer one question.",
  "Your app needs data from another system.",
  "A slow page or a failing release is holding things up.",
];
const localTime = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Karachi",
});
function Clock() {
  const [now, set] = useState(() => localTime.format(new Date()));
  useEffect(() => {
    const timer = setInterval(() => set(localTime.format(new Date())), 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span>
      <Clock3 />
      {now} PKT
    </span>
  );
}
export const offers = [
  [
    "Business websites",
    "Give customers a quick way to find your services, check your location and request a quote from a phone.",
  ],
  [
    "Full-stack MERN applications",
    "Turn a manual process into a web application with user accounts, forms and a database tailored to your workflow.",
  ],
  [
    "React dashboards",
    "Bring important numbers and actions into one responsive interface, with search, filters and clear empty states.",
  ],
  [
    "REST APIs & integrations",
    "Connect your frontend to a database or an external service with validation and useful error responses.",
  ],
  [
    "Fixes & deployment",
    "Track down a bug, reduce slow page loads or get a stalled release running on your hosting provider.",
  ],
];
export function Business({ endpoint, paused }) {
  const [feedback, setFeedback] = useState("");
  const [sent, signal] = useState(0);
  const [pending, setPending] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget,
      data = Object.fromEntries(new FormData(form));
    if (data.name.trim().length < 2 || data.message.trim().length < 15)
      return setFeedback(
        "Enter your name and at least 15 characters about your project.",
      );
    setPending(true);
    setFeedback("");
    try {
      const response = await fetch(endpoint + "contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (response.status === 201 && result.saved === true) {
        signal((n) => n + 1);
        form.reset();
        setType("");
        setLength(0);
        setFeedback("Thanks, I received your message.");
      } else
        setFeedback(
          result.error || "Unable to confirm delivery. Please try again.",
        );
    } catch {
      setFeedback(
        "Delivery unconfirmed. Please retry or contact me on WhatsApp.",
      );
    } finally {
      setPending(false);
    }
  }
  const [focusService, showService] = useState(0);
  const [type, setType] = useState("");
  const [length, setLength] = useState(0);
  return (
    <>
      <section id="services" className="slab paper">
        <div className="bound">
          <div className="kicker">Services</div>
          <h2>
            What I build<span>.</span>
          </h2>
          <div className="offerLayout">
            <div className="serviceVisual">
              <img
                key={focusService}
                alt=""
                loading="lazy"
                src={"/object" + (focusService ?? 0) + ".webp"}
              />
            </div>
            <div>
              {offers.map(([title, description], i) => (
                <article className="serviceRow ruled" key={title}>
                  <h3>
                    <button
                      aria-expanded={focusService === i}
                      aria-controls={"service-" + i}
                      onClick={() => showService(i === focusService ? null : i)}
                    >
                      <span className="micro">{count(i + 1)}</span>
                      {title}
                      <Plus />
                    </button>
                  </h3>
                  <div hidden={focusService !== i} id={"service-" + i}>
                    <strong>{problems[i]}</strong>
                    <p>{description}</p>
                    <a
                      href="#contact"
                      className="underline"
                      onClick={() => setType(title)}
                    >
                      Discuss your project <ArrowUpRight />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="slab" id="contact">
        <div className="bound">
          <Sculpture paused={paused} />
          <div className="kicker">Contact</div>
          <h2>
            Let’s build
            <br />
            something <span>extraordinary.</span>
          </h2>
          <div className="grid gap-14 lg:grid-cols-[38%_1fr] lg:gap-[8vw]">
            <div id="hire">
              <h3>Hire me</h3>
              <p>
                Have a project or an engineering internship in mind? Tell me
                what you need, where you’re stuck and when you’d like to start.
              </p>
              <div className="hire flex gap-3 flex-wrap">
                {["Upwork", "Fiverr", "WhatsApp"].map((name) => (
                  <Channel key={name} name={name} label />
                ))}
              </div>
              <div className="local micro flex-wrap">
                <span>
                  <MapPin />
                  Peshawar, Pakistan
                </span>
                <Clock />
              </div>
              <Networks />
            </div>
            <form onSubmit={submit} className={pending ? "pending" : ""}>
              <div className="transmission micro">
                <span>COMMS / 01</span>
                <span>{pending ? "Sending…" : "Channel open"}</span>
              </div>
              <label>
                Your name
                <input
                  name="name"
                  required
                  autoComplete="name"
                  minLength={2}
                  maxLength={90}
                />
              </label>
              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={254}
                />
              </label>
              <label>
                Project type
                <select
                  name="type"
                  required
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="" disabled>
                    Select one
                  </option>
                  {[...offers.map((x) => x[0]), "Internship", "Other"].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    ),
                  )}
                </select>
              </label>
              <label>
                Budget (optional)
                <input name="budget" maxLength={60} />
              </label>
              <input type="hidden" name="website" defaultValue="" />
              <label>
                <span className="spread">
                  Message <small>{length} / 3000</small>
                </span>
                <textarea
                  name="message"
                  onChange={(e) => setLength(e.target.value.length)}
                  placeholder="At least 15 characters"
                  minLength={15}
                  maxLength={3000}
                  required
                />
              </label>
              <button className="hot" disabled={pending}>
                {pending ? "Sending…" : "Send transmission"} <ArrowUpRight />
              </button>
              <div role="status">
                {feedback}
                {sent > 0 && feedback.startsWith("Thanks") && (
                  <Rocket key={sent} className="takeoff" />
                )}
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
export function End() {
  return (
    <footer>
      <div className="bound">
        <div className="spread flex-wrap">
          <Logo />
          <div className="flex flex-wrap gap-x-6 gap-y-4">
            <a href="#projects">Projects</a>
            <a href="#about">About</a>
            <a href="#education">Education</a>
            <a href="#experience">Open source</a>
            <a href="#certifications">Certifications</a>
          </div>
          <a href="#home">
            Back to top <ArrowDown className="rotate-180" />
          </a>
        </div>
        <div className="spread flex-wrap">
          <div className="micro">© {new Date().getFullYear()} Zabeeh Ullah</div>
          <Networks />
          <a href={resume}>
            View CV <ArrowUpRight />
          </a>
        </div>
      </div>
    </footer>
  );
}
