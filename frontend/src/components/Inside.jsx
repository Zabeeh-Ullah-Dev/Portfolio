import { education, results } from "../services/education";
import { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  LayoutGrid,
  List,
  Check,
  FileText,
  GraduationCap,
  GitMerge,
  MapPin,
  Clock3,
  Maximize2,
  X,
} from "lucide-react";
import { Channel, Logo, Networks, resume } from "./Opening";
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
import "./chapters.css";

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
function Index({ n, children }) {
  return (
    <div className="indexLine micro">
      <i /> {n} / {children}
    </div>
  );
}
const chapters = [
  [
    "My story",
    "I’m Zabeeh, a Computer Science student and full-stack developer based in Peshawar, Pakistan.",
    "I build tools for problems I run into myself. Planning a study session became SlayYourDay. Keeping track of shared bills became ExpenseSplit.",
  ],
  [
    "How I work",
    "I start with one task a person needs to finish.",
    "For FixNear, that meant narrowing a long list of service providers to someone nearby. In open source, it often means reproducing a bug and writing a test for it before changing the code.",
  ],
];
function About() {
  const [view, setView] = useState(0);
  const reduced = useReducedMotion();
  return (
    <section className="paper slab" id="about">
      <div className="bound">
        <div className="bioTop">
          <Index n="01">About me</Index>
          <span className="micro">
            <MapPin />
            Peshawar, Pakistan
          </span>
        </div>
        <div className="bioFeature">
          <div>
            <h2>
              Behind
              <br />
              the code<span>.</span>
            </h2>
            <div className="storyChoices">
              {chapters.map(([name], i) => (
                <button
                  key={name}
                  aria-pressed={i === view}
                  onClick={() => setView(i)}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="storyCopy" aria-live="polite" key={view}>
              <p>{chapters[view][1]}</p>
              <p>{chapters[view][2]}</p>
            </div>
            <div className="quickJump">
              <a className="underline" href={resume}>
                <FileText />
                Online résumé
                <ArrowUpRight />
              </a>
              <a className="underline" href="#education">
                <GraduationCap />
                Education
                <ArrowDown />
              </a>
            </div>
          </div>
          <figure className="studioImage">
            <motion.img
              loading="lazy"
              initial={reduced ? false : { scale: 1.13 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.4 }}
              src="/desk.webp"
              width="1440"
              height="960"
              alt="Studio illustration with a monitor and desk in side light"
            />
            <figcaption className="micro">
              <Clock />
            </figcaption>
          </figure>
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
    "Express",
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
    "Foundations",
    [
      ["C/C++", cpp],
      ["MySQL", mysql],
      ["JavaScript", js],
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
    "AI fundamentals, prompt engineering, responsible AI, project management and problem-solving",
  ],
];
function Education() {
  const [term, setTerm] = useState(3);
  const y = (v) => 150 - (v - 3) * 130;
  return (
    <section className="paper slab" id="education">
      <div className="bound">
        <Index n="02">Academic record</Index>
        <div className="spread">
          <h2>Education</h2>
          <a href="#certifications" className="underline">
            Credentials <ArrowDown />
          </a>
        </div>
        <ol className="journey">
          {education.map(([degree, school, date, score]) => (
            <li key={degree}>
              <time className="micro">{date}</time>
              <h3>{degree}</h3>
              <p>{school}</p>
              <b>{score}</b>
            </li>
          ))}
        </ol>
        <div className="transcript">
          <div>
            <div className="micro">BS Computer Science</div>
            <h3>Semester {count(term + 1)}</h3>
            <div className="marks" aria-live="polite">
              <span>
                {results[term][0]} <small>SGPA</small>
              </span>
              <span>
                {results[term][1]} <small>CGPA</small>
              </span>
            </div>
          </div>
          <div className="grades">
            <svg
              viewBox="0 0 600 165"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {[20, 85, 150].map((pos) => (
                <path key={pos} d={"M0 " + pos + " H600"} stroke="#ffffff25" />
              ))}
              <polyline
                fill="none"
                points={results
                  .map(([score], i) => 75 + 150 * i + "," + y(score))
                  .join(" ")}
                pathLength="1"
              />
            </svg>
            {results.map(([sgpa], i) => (
              <button
                aria-label={
                  "S" +
                  count(i + 1) +
                  " · Semester " +
                  (i + 1) +
                  ", SGPA " +
                  sgpa
                }
                key={i}
                onClick={() => setTerm(i)}
                aria-pressed={term === i}
              >
                <i style={{ top: y(sgpa) / 1.65 + "%" }} />
                <span>S{count(i + 1)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
function Skills() {
  const [step, pick] = useState(0);
  const [name, mark, role, text, tools] = stack[step];
  const [set, change] = useState(1);
  return (
    <section className="slab" id="expertise">
      <div className="bound">
        <Index n="03">Expertise</Index>
        <div className="engineHead">
          <h2>Technical skills</h2>
          <p>
            Follow your message from the contact form to the database. Select a
            layer to see how it works.
          </p>
        </div>
        <div className="signalMap">
          {stack.map(([label, icon, part], i) => (
            <button
              key={label}
              aria-pressed={step === i}
              onClick={() => pick(i)}
            >
              <span className="micro">
                {count(i + 1)} / {part}
              </span>
              <SymbolMark icon={icon} />
              <strong>{label}</strong>
            </button>
          ))}
        </div>
        <div className="explain">
          <div key={name} aria-live="polite">
            <h3>
              <SymbolMark icon={mark} />
              {name}
            </h3>
            <p>{text}</p>
            <small>{tools}</small>
          </div>
          <button className="underline" onClick={() => pick((step + 1) % 4)}>
            {step === 3 ? "Start again" : "Next step"}
            <ArrowRight />
          </button>
        </div>
        <div className="extras">
          <div>
            {toolsets.map(([label], i) => (
              <button
                key={label}
                aria-pressed={i === set}
                onClick={() => change(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <div key={set} aria-live="polite">
            {toolsets[set][1].map(([label, mark]) => (
              <span key={label} title={label}>
                <SymbolMark icon={mark} />
                {label}
              </span>
            ))}
            <p>{toolsets[set][2]}</p>
          </div>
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
  const [filter, filterBy] = useState("All");
  const [selected, set] = useState("");
  const repo = (pr) => pr.link.split("/").slice(3, 5).join("/");
  const list = prs.filter((pr) => filter === "All" || repo(pr) === filter);
  const active = list.find((p) => p.link === selected) || list[0];
  if (!active) return null;
  const number = (p) => p.link.split("/").pop();
  const info = (p) => contributions[repo(p) + "/" + number(p)];
  const current = info(active);
  return (
    <section className="slab paper" id="experience">
      <div className="bound">
        <Index n="04">Experience</Index>
        <div className="spread">
          <h2>Open source</h2>
          <a className="underline" href="https://github.com/Zabeeh-Ullah-Dev">
            <SymbolMark icon={github} />
            GitHub
            <ArrowUpRight />
          </a>
        </div>
        <div className="repoFilters">
          {["All", ...new Set(prs.map(repo))].map((label) => (
            <button
              key={label}
              aria-pressed={label === filter}
              onClick={() => {
                filterBy(label);
                set("");
              }}
            >
              {label === "All" ? "All repositories" : label.split("/")[1]}
            </button>
          ))}
        </div>
        <div className="commits">
          <div className="patchList">
            {list.map((pr) => (
              <button
                key={pr.link}
                aria-pressed={pr === active}
                onClick={() => set(pr.link)}
              >
                <GitMerge />
                <span>
                  <small>
                    {repo(pr)} #{number(pr)}
                  </small>
                  <strong>{info(pr)?.[0] || pr.title}</strong>
                </span>
                <ArrowRight />
              </button>
            ))}
          </div>
          <article className="diff" key={active.link} aria-live="polite">
            <div className="micro">
              <Check />
              Merged · {active.date.slice(0, 10)}
            </div>
            <h3>{current?.[0] || active.title}</h3>
            <p>{current?.[1] || repo(active) + " #" + number(active)}</p>
            {current && (
              <div className="changeBar">
                <div>
                  <i
                    style={{
                      width:
                        (current[3] / (current[3] + current[4])) * 100 + "%",
                    }}
                  />
                </div>
                <small>
                  {current[2]} files changed &nbsp; +{current[3]} / −
                  {current[4]}
                </small>
              </div>
            )}
            <a className="underline" href={active.link} title={active.title}>
              View pull request
              <ArrowUpRight />
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
export function Profile({ prs }) {
  return (
    <>
      <About />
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
  const [filter, set] = useState("All"),
    [active, preview] = useState(null),
    [compact, toggle] = useState(false);
  const list = rows.filter(
    (item) => filter === "All" || filter === item.category,
  );
  return (
    <section className="slab" id="certifications">
      <div className="bound">
        <Index n="05">Credentials</Index>
        <div className="spread">
          <h2>
            Certifications<sup> / {count(rows.length)}</sup>
          </h2>
          <button
            aria-label={compact ? "Gallery view" : "List view"}
            className="displaySwitch"
            onClick={() => toggle(!compact)}
          >
            {compact ? <LayoutGrid /> : <List />}
            {compact ? "Gallery" : "List"}
          </button>
        </div>
        <div className="categories">
          {["All", ...new Set(rows.map((r) => r.category))].map((x) => (
            <button key={x} onClick={() => set(x)} aria-pressed={filter === x}>
              {x}
            </button>
          ))}
        </div>
        <div
          className={"museum " + (compact ? "compact" : "")}
          key={filter + compact}
        >
          {list.map((item, i) => (
            <article key={item.title}>
              <button
                className="proofRow"
                onClick={() => preview(i)}
                aria-haspopup="dialog"
              >
                <span className="proofButton">
                  <Certificate item={item} />
                  <Maximize2 />
                </span>
                <span className="caption">
                  <small>
                    {item.issuer} · {item.date}
                  </small>
                  <strong>{item.title}</strong>
                </span>
              </button>
              <Verification item={item} />
            </article>
          ))}
        </div>
        {active !== null && (
          <Viewer
            list={list}
            index={active}
            select={preview}
            close={() => preview(null)}
          />
        )}
      </div>
    </section>
  );
}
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
export function Business({ endpoint }) {
  const [service, expand] = useState(0);
  const [feedback, setFeedback] = useState("");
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
  const [type, setType] = useState("");
  const [length, setLength] = useState(0);
  return (
    <>
      <section id="services" className="slab">
        <div className="bound">
          <Index n="06">What I build</Index>
          <div className="spread">
            <h2>Services</h2>
            <div className="micro">{count(service + 1)} / 05</div>
          </div>
          <div className="sculptures">
            {offers.map(([title], i) => (
              <button
                key={title}
                className="serviceOption"
                aria-pressed={service === i}
                onClick={() => expand(i)}
              >
                <img loading="lazy" src={"/object" + i + ".webp"} alt="" />
                <span className="micro">{count(i + 1)}</span>
                <strong>{title}</strong>
              </button>
            ))}
          </div>
          <div className="deliverable" key={service} aria-live="polite">
            <h3>{offers[service][0]}</h3>
            <p>{offers[service][1]}</p>
            <a
              className="underline"
              href="#contact"
              onClick={() => setType(offers[service][0])}
            >
              Discuss this service
              <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>
      <section id="hire">
        <div className="bound">
          <h2>Hire me</h2>
          <div>
            {["Upwork", "Fiverr", "WhatsApp"].map((n) => (
              <Channel key={n} name={n} label />
            ))}
          </div>
        </div>
      </section>
      <section id="contact" className="slab">
        <div className="bound">
          <Index n="07">Contact</Index>
          <div className="callTitle">
            <h2>
              Let’s talk<span>.</span>
            </h2>
            <ArrowUpRight />
          </div>
          <div className="contact">
            <div>
              <p>
                I’m open to freelance projects and software engineering
                internships. Tell me what you’re working on.
              </p>
              <div className="local micro">
                <span>
                  <MapPin />
                  Peshawar, Pakistan
                </span>
                <Clock />
              </div>
              <Networks />
            </div>
            <form onSubmit={submit}>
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
                {pending ? "Sending…" : "Send message"} <ArrowUpRight />
              </button>
              <div role="status">{feedback}</div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
export function End() {
  return (
    <footer className="bound">
      <div className="endLinks">
        <Logo />
        <a href="#education">Education</a>
        <a href="#experience">Open source</a>
        <a href="#certifications">Certifications</a>
        <Channel name="WhatsApp" label />
        <a href="#home">
          Back to top <ArrowDown />
        </a>
      </div>
      <div className="endMark" aria-hidden="true">
        Zabeeh Ullah<span>.</span>
      </div>
    </footer>
  );
}
