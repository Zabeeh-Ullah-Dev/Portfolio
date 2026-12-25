import { education, results } from "../services/education";
import { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  Plus,
  Minus,
  FileText,
  GraduationCap,
  GitMerge,
  MapPin,
  Clock3,
  Maximize2,
  X,
  MousePointer2,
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
    <section className="slab" id="about">
      <div className="bound studioBio">
        <figure className="deskShot">
          <motion.img
            loading="lazy"
            initial={reduced ? false : { scale: 1.08 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2 }}
            width="1440"
            height="960"
            src="/desk.webp"
            alt="An illustrated studio scene with a monitor and keyboard in orange light"
          />
          <figcaption>
            <MapPin />
            Peshawar, Pakistan
          </figcaption>
        </figure>
        <div className="story">
          <Index n="01">Profile</Index>
          <h2>
            About me<span>.</span>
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
            <a href="#education" className="underline">
              <GraduationCap />
              Education
              <ArrowDown />
            </a>
            <a href="#certifications" className="underline">
              Certifications
              <ArrowDown />
            </a>
            <a href={resume} className="underline">
              <FileText />
              Online résumé
              <ArrowUpRight />
            </a>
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
  return (
    <section id="education" className="slab">
      <div className="bound academic">
        <div>
          <Index n="02">Academic record</Index>
          <h2>Education</h2>
          <div className="progressPlot">
            <div className="spread">
              <div className="micro">Semester {count(term + 1)}</div>
              <span aria-live="polite">
                {results[term][0]} SGPA &nbsp; / &nbsp; {results[term][1]} CGPA
              </span>
            </div>
            <div className="grades">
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
                  <i style={{ height: sgpa * 25 + "%" }} />
                  <span>S{count(i + 1)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <ol>
          {education.map(([degree, school, date, score]) => (
            <li key={degree}>
              <div className="spread micro">
                <time>{date}</time>
                <span>{score}</span>
              </div>
              <h3>{degree}</h3>
              <p>{school}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
function Skills() {
  const [step, pick] = useState(0);
  const [name, , role, text, tools] = stack[step];
  const [set, change] = useState(1);
  return (
    <section className="paper slab" id="expertise">
      <div className="bound">
        <div className="skillGrid">
          <div>
            <Index n="03">Expertise</Index>
            <h2>Technical skills</h2>
            <p className="explainer">
              Follow a message through this portfolio’s MERN stack.
            </p>
            <div className="techTabs">
              {stack.map(([label, mark], i) => (
                <button
                  key={label}
                  aria-pressed={step === i}
                  onClick={() => pick(i)}
                >
                  <SymbolMark icon={mark} />
                  {label}
                </button>
              ))}
            </div>
            <div className="techStory" key={name} aria-live="polite">
              <div className="micro">Step {count(step + 1)} / 04</div>
              <h3>
                {name} <span>— {role}</span>
              </h3>
              <p>{text}</p>
              <strong>{tools}</strong>
            </div>
            <button className="underline" onClick={() => pick((step + 1) % 4)}>
              {step === 3 ? "Start again" : "Next step"}
              <ArrowRight />
            </button>
          </div>
          <div className="machine">
            <span className="micro">MERN / request flow</span>
            <div className="cutaway" aria-label="Select a stack layer">
              {stack.map(([title, mark, part], i) => (
                <button
                  key={title}
                  style={{ "--level": i }}
                  onClick={() => pick(i)}
                  aria-label={part + " — Explore " + title}
                  aria-pressed={i === step}
                >
                  <span className="chip">
                    <span className="surface">
                      <SymbolMark icon={mark} />
                    </span>
                  </span>
                  <span className="callout micro">{part}</span>
                </button>
              ))}
            </div>
            <span className="micro">
              <MousePointer2 />
              Select a layer
            </span>
          </div>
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
  const active =
    selected === "none"
      ? null
      : list.some((pr) => pr.link === selected)
        ? selected
        : list[0]?.link;
  return (
    <section className="slab" id="experience">
      <div className="bound commits">
        <div>
          <Index n="04">Experience</Index>
          <h2>Open source</h2>
          <p>
            Recent fixes I’ve contributed to other developers’ projects. Each
            entry links to the merged pull request.
          </p>
          <a className="underline" href="https://github.com/Zabeeh-Ullah-Dev">
            <SymbolMark icon={github} /> GitHub profile <ArrowUpRight />
          </a>
          <svg className="branches" viewBox="0 0 450 150" aria-hidden="true">
            {Array.from({ length: 13 }, (_, i) => (
              <path
                key={i}
                d={
                  "M0 " +
                  (25 + i * 7) +
                  " H70 C150 " +
                  (25 + i * 7) +
                  " 125 " +
                  (118 - i * 7) +
                  " 200 " +
                  (118 - i * 7) +
                  " H235 C300 " +
                  (118 - i * 7) +
                  " 290 " +
                  (18 + i * 9) +
                  " 370 " +
                  (18 + i * 9) +
                  " H450"
                }
              />
            ))}
          </svg>
        </div>
        <div>
          <div className="repoFilters">
            {["All", ...new Set(prs.map(repo))].map((label) => (
              <button
                key={label}
                aria-pressed={filter === label}
                onClick={() => {
                  filterBy(label);
                  set("");
                }}
              >
                {label === "All" ? "All repos" : label.split("/")[1]}
              </button>
            ))}
          </div>
          {list.map((pr) => {
            const number = pr.link.split("/").pop();
            const info = contributions[repo(pr) + "/" + number];
            const opened = active === pr.link;
            return (
              <article
                key={pr.link}
                className={"change " + (opened ? "viewing" : "")}
              >
                <button
                  aria-expanded={opened}
                  onClick={() => set(opened ? "none" : pr.link)}
                >
                  <GitMerge />
                  <span>
                    <span className="micro">
                      {repo(pr)} #{number} <time>{pr.date.slice(0, 10)}</time>
                    </span>
                    <strong>{info?.[0] || pr.title}</strong>
                  </span>
                  {opened ? <Minus /> : <Plus />}
                </button>
                {opened && (
                  <div className="summary">
                    <p>
                      {info?.[1] ||
                        "Merged into " +
                          repo(pr) +
                          " on " +
                          pr.date.slice(0, 10) +
                          "."}
                    </p>
                    <div>
                      {info && (
                        <span className="delta">
                          {info[2]} files <b>+{info[3]}</b> −{info[4]}
                        </span>
                      )}
                      <a href={pr.link} className="underline" title={pr.title}>
                        View PR <ArrowUpRight />
                      </a>
                    </div>
                  </div>
                )}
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
      <About />
      <Education />
      <Skills />
      <Experience prs={prs} />
    </>
  );
}
const images = {
  YJPCO9ZZSVN0: 0,
  YT4F8HA4CP3I: 1,
  linked_in_profile: 2,
  "0YMT1YDTL3Y6": 5,
  EARH3DX840GQ: 7,
  O8ZW6C11BBBY: 8,
  "2HZD03X6GYES": 9,
};
export function Verification({ item }) {
  return item.link ? (
    <a className="underline" href={item.link} target="_blank" rel="noreferrer">
      {item.link.endsWith("FKB1E7D08WA4")
        ? "Verification unavailable"
        : item.issuer.startsWith("Cisco")
          ? "Verify with Cisco sign-in"
          : "Verify credential"}{" "}
      <ArrowUpRight />
    </a>
  ) : (
    <span>No public verification URL</span>
  );
}
function Certificate({ item, big = false }) {
  const img = images[(item.link || "").split("/").pop()];
  return img !== undefined ? (
    <img
      loading="lazy"
      alt={item.title + " preview"}
      src={
        big ? "/credentials/" + img + ".webp" : "/certificate" + img + ".webp"
      }
    />
  ) : (
    <span className="issuerName">
      <FileText />
      {item.issuer}
    </span>
  );
}
function Viewer({ item, close }) {
  const ref = useRef();
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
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
    >
      <div>
        <div className="spread">
          <div>
            <p className="micro">
              {item.category} / {item.date}
            </p>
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
        <div className="bigImage">
          <Certificate item={item} big />
        </div>
        <div className="spread">
          <b>{item.issuer}</b>
          <Verification item={item} />
        </div>
      </div>
    </dialog>
  );
}
export function Archive({ rows }) {
  const [filter, set] = useState("All"),
    [selected, select] = useState(null),
    [active, preview] = useState(null);
  const list = rows.filter(
    (item) => filter === "All" || filter === item.category,
  );
  const chosen = list.find((x) => x.title === selected) || list[0];
  if (!chosen) return null;
  return (
    <section id="certifications" className="slab paper">
      <div className="bound">
        <Index n="05">Credentials</Index>
        <h2>
          Certifications<sup> / {count(rows.length)}</sup>
        </h2>
        <div className="categories">
          {["All", ...new Set(rows.map((r) => r.category))].map((x) => (
            <button
              key={x}
              onClick={() => {
                set(x);
                select(null);
              }}
              aria-pressed={filter === x}
            >
              {x}
            </button>
          ))}
        </div>
        <div className="credentialIndex">
          <div className="archivePreview">
            <button
              className="proofButton"
              key={chosen.title}
              onClick={() => preview(chosen)}
              aria-haspopup="dialog"
              aria-label={"Open " + chosen.title}
            >
              <Certificate item={chosen} />
              <Maximize2 />
            </button>
            <div className="spread">
              <span className="micro">
                {chosen.issuer} · {chosen.date}
              </span>
              <Verification item={chosen} />
            </div>
          </div>
          <div className="ledger">
            {list.map((item) => (
              <article
                key={item.title}
                className={chosen === item ? "current" : ""}
              >
                <button
                  className="proofRow"
                  onMouseEnter={() => select(item.title)}
                  onFocus={() => select(item.title)}
                  onClick={() => {
                    select(item.title);
                    preview(item);
                  }}
                  aria-haspopup="dialog"
                >
                  <span className="micro">{count(rows.indexOf(item) + 1)}</span>
                  <span>
                    <strong>{item.title}</strong>
                    <small>
                      {item.issuer} · {item.date}
                    </small>
                  </span>
                  <ArrowUpRight />
                </button>
              </article>
            ))}
          </div>
        </div>
        {active && <Viewer item={active} close={() => preview(null)} />}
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
        <div className="bound serviceLayout">
          <div>
            <Index n="06">What I build</Index>
            <h2>Services</h2>
          </div>
          <figure className="artifact">
            <img
              key={service}
              loading="lazy"
              alt=""
              src={"/object" + service + ".webp"}
            />
            <figcaption className="micro">
              {count(service + 1)} / 05 <span>{offers[service][0]}</span>
            </figcaption>
          </figure>
          <div className="offerList">
            {offers.map(([title, detail], i) => (
              <div className="serviceOption" key={title}>
                <button aria-pressed={service === i} onClick={() => expand(i)}>
                  <span className="micro">{count(i + 1)}</span>
                  {title}
                  {service === i ? <ArrowRight /> : <Plus />}
                </button>
                {service === i && (
                  <div>
                    <p>{detail}</p>
                    <a
                      className="underline"
                      href="#contact"
                      onClick={() => setType(title)}
                    >
                      Discuss this service <ArrowUpRight />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="hire" className="slab">
        <div className="bound hire">
          <h2>Hire me</h2>
          <div>
            <p>
              Have a brief ready? Send me your goals, timeline and budget
              through the platform you prefer.
            </p>
            <div>
              {["Upwork", "Fiverr", "WhatsApp"].map((n) => (
                <Channel key={n} name={n} label />
              ))}
            </div>
          </div>
        </div>
      </section>
      <section id="contact" className="slab">
        <div className="bound contact">
          <div>
            <Index n="07">Contact</Index>
            <h2>
              Let’s talk<span>.</span>
            </h2>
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
      </section>
    </>
  );
}
export function End() {
  return (
    <footer className="bound">
      <Logo />
      <a href="#education">Education</a>
      <a href="#experience">Open source</a>
      <a href="#certifications">Certifications</a>
      <Channel name="WhatsApp" label />
      <a href="#home">
        Back to top <ArrowDown />
      </a>
    </footer>
  );
}
