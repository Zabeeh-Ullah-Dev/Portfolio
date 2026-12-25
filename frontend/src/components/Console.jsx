import { useRef, useState, useLayoutEffect } from "react";
import { CornerDownLeft, Terminal, Folder, X } from "lucide-react";
import { createPortal } from "react-dom";

const tones = ["ember", "ice", "mint", "rose"];
try {
  const saved = localStorage.getItem("studio-tone");
  if (tones.includes(saved)) document.documentElement.dataset.tone = saved;
} catch {}
export function ColorSwitch() {
  const root = document.documentElement;
  const [tone, select] = useState(root.dataset.tone || tones[0]);
  useLayoutEffect(() => {
    const sync = () => select(root.dataset.tone || tones[0]);
    window.addEventListener("tone", sync);
    return () => window.removeEventListener("tone", sync);
  }, []);
  const lock = useRef(false);
  const next = tones[(tones.indexOf(tone) + 1) % tones.length];
  function change(event) {
    if (lock.current) return;
    const apply = () => {
      root.dataset.tone = next;
      window.dispatchEvent(new Event("tone"));
      try {
        localStorage.setItem("studio-tone", next);
      } catch {}
    };
    const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (!document.startViewTransition || reduced) return apply();
    const { left, top, width, height } =
      event.currentTarget.getBoundingClientRect();
    const x = left + width / 2,
      y = top + height / 2;
    const r = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    root.style.setProperty("--origin", x + "px " + y + "px");
    root.style.setProperty("--radius", r + "px");
    lock.current = true;
    document.startViewTransition(apply).finished.finally(() => {
      lock.current = false;
    });
  }
  const label = "Change color from " + tone + " to " + next;
  return (
    <button
      className="colorSwitch"
      title={label}
      aria-label={label}
      onClick={change}
    >
      <i />
    </button>
  );
}
import { channels, resume } from "./Opening";
import { offers, stack, toolsets, Verification, images } from "./Inside";
import { education, results } from "../services/education";

const folders = [
  "skills",
  "projects",
  "education",
  "certificates",
  "experience",
  "services",
  "contact",
];
const aliases = {
  about: "whoami",
  certifications: "certificates",
  certs: "certificates",
  expertise: "skills",
  git: "experience",
  "open-source": "experience",
  home: "~",
  "..": "~",
};
const shortcuts = [
  "whoami",
  ...folders.map((dir) => "cd " + dir),
  "help",
  "clear",
  "exit",
  "pwd",
  "ls",
];
function Result({ entry, content, exit }) {
  const { page, path } = entry;
  const { projects, credentials, prs } = content;
  switch (page) {
    case "whoami":
      return (
        <>
          <h2>
            Zabeeh Ullah<span>.</span>
          </h2>
          <p>
            Software Engineer &amp; Full-Stack MERN Developer
            <br />
            Peshawar, Pakistan · Available for work
          </p>
          <p>
            I study Computer Science at CUSIT. I build web applications for
            studying, finding local services and managing shared expenses. I
            also contribute fixes to open-source developer tools.
          </p>
          <div className="shellLinks">
            <a href={channels.GitHub}>GitHub ↗</a>
            <a href={channels.LinkedIn}>LinkedIn ↗</a>
            <a href={resume}>Résumé ↗</a>
          </div>
        </>
      );
    case "skills":
      return [
        ...stack.map(([name, , role, , tools]) => [name, role + " · " + tools]),
        ...toolsets.map(([name, items, extra]) => [
          name,
          [...items.map(([label]) => label), extra].join(" · "),
        ]),
      ].map(([name, text]) => (
        <p key={name}>
          <b>{name}</b> {text}
        </p>
      ));
    case "projects":
      return projects.map((p) => (
        <article key={p.repo}>
          <b>{p.title}</b>
          <p>{p.summary}</p>
          <small>
            {p.tags} · {p.status}
          </small>
          <div className="shellLinks">
            <a href={p.link} target="_blank" rel="noreferrer">
              Demo ↗
            </a>
            <a href={p.repo} target="_blank" rel="noreferrer">
              Source ↗
            </a>
          </div>
        </article>
      ));
    case "education":
      return education.map(([degree, school, date, score], i) => (
        <article key={degree}>
          <b>{degree}</b>
          <p>{school}</p>
          <small>
            {date} · {score}
          </small>
          {!i && <p>Semester GPA · {results.map((r) => r[0]).join(" / ")}</p>}
        </article>
      ));
    case "certificates":
      return credentials.map((c) => (
        <article key={c.title}>
          <b>{c.title}</b>
          <p>
            {c.issuer} · {c.date}
          </p>
          <div className="shellLinks">
            {images[c.title] !== undefined && (
              <a
                href={"/credentials/" + images[c.title] + ".webp"}
                target="_blank"
                rel="noreferrer"
              >
                View certificate ↗
              </a>
            )}
            <Verification item={c} />
          </div>
        </article>
      ));
    case "experience":
      return prs.map((pr) => (
        <article key={pr.link}>
          <a href={pr.link} target="_blank" rel="noreferrer">
            {pr.title} ↗
          </a>
          <p>
            {pr.date.slice(0, 10)} · {pr.link.split("/").slice(3, 5).join("/")}
          </p>
        </article>
      ));
    case "services":
      return offers.map(([name, detail]) => (
        <article key={name}>
          <b>{name}</b>
          <p>{detail}</p>
        </article>
      ));
    case "contact":
      return (
        <>
          <p>Let’s talk about a web project or internship.</p>
          <div className="shellLinks">
            {Object.entries(channels).map(([name, url]) => (
              <a target="_blank" rel="noreferrer" key={name} href={url}>
                {name} ↗
              </a>
            ))}
            <a href="#contact" onClick={exit}>
              Open contact form →
            </a>
          </div>
        </>
      );
    case "~":
    case "ls":
      return <p>{folders.map((x) => x + "/").join("   ")}</p>;
    case "pwd":
      return <p>/home/zabeeh{path === "~" ? "" : "/" + path}</p>;
    case "help":
      return (
        <>
          <p>
            Type <b>whoami</b> for my profile. Use <b>ls</b> to list folders and{" "}
            <b>cd projects</b> to open one. Use <b>cd ..</b> to return home.
          </p>
          <p>
            ↑ / ↓ history · Tab autocomplete · pwd current path · clear screen ·
            exit to portfolio
          </p>
        </>
      );
    default:
      return (
        <p>
          Unknown command or folder. Type <b>help</b> for available commands.
        </p>
      );
  }
}
function Shell({ content, close }) {
  const dialog = useRef(),
    input = useRef(),
    log = useRef(),
    history = useRef([]),
    cursor = useRef(0);
  const [entries, update] = useState([
    { cmd: "whoami", page: "whoami", path: "~" },
  ]);
  const [cwd, cd] = useState("~");
  useLayoutEffect(() => {
    const el = dialog.current,
      trigger = document.activeElement;
    el.showModal();
    if (matchMedia("(pointer:fine)").matches) input.current.focus();
    return () => {
      el.close();
      trigger?.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    const block = log.current.lastElementChild;
    if (block) log.current.scrollTop = block.offsetTop - 16;
  }, [entries]);
  function run(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    history.current.push(cmd);
    cursor.current = history.current.length;
    input.current.value = "";
    if (matchMedia("(pointer:fine)").matches) input.current.focus();
    const normalized = cmd.toLowerCase().replace(/\s+/g, " ");
    if (normalized === "exit") return close();
    if (normalized === "clear") return update([]);
    const key =
      normalized
        .replace(/^cd( |$)/, "")
        .replace(/^~?\/?/, "")
        .replace(/\/$/, "") || "~";
    const page = Object.hasOwn(aliases, key) ? aliases[key] : key;
    if (folders.includes(page) || page === "~") cd(page);
    update((old) => [...old.slice(-39), { path: cwd, cmd, page }]);
  }
  function keys(e) {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      cursor.current = Math.min(
        history.current.length,
        Math.max(0, cursor.current + (e.key === "ArrowUp" ? -1 : 1)),
      );
      input.current.value = history.current[cursor.current] || "";
    }
    if (e.key === "Tab" && !e.shiftKey && input.current.value) {
      const candidate = shortcuts.find(
        (x) => x.startsWith(input.current.value) && x !== input.current.value,
      );
      if (candidate) {
        e.preventDefault();
        input.current.value = candidate;
      }
    }
  }
  return (
    <dialog
      className="shell"
      ref={dialog}
      aria-label="Portfolio terminal"
      onCancel={close}
    >
      <div className="shellTop">
        <span className="shellLogo" aria-hidden="true" />
        <span>zabeeh@studio</span>
        <span className="micro">Terminal</span>
        <ColorSwitch />
        <button className="leave" onClick={close}>
          Exit <X />
        </button>
      </div>
      <div className="shellBody">
        <div className="consolePanel">
          <div
            className="shellLog"
            ref={log}
            role="log"
            aria-label="Command history"
            tabIndex={0}
          >
            {entries.map((entry, i) => (
              <div className="output" key={i + "-" + entry.cmd}>
                <div className="typed">
                  ~{entry.path !== "~" ? "/" + entry.path : ""} ${" "}
                  <span>{entry.cmd}</span>
                </div>
                <Result entry={entry} content={content} exit={close} />
              </div>
            ))}
          </div>
          <form
            className="commandInput"
            onSubmit={(e) => {
              e.preventDefault();
              run(input.current.value);
            }}
          >
            <label htmlFor="shellInput">
              ~{cwd !== "~" ? "/" + cwd : ""} $
            </label>
            <input
              ref={input}
              onKeyDown={keys}
              id="shellInput"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck="false"
              placeholder="Type a command"
              maxLength={80}
              aria-label="Terminal command"
            />
            <button aria-label="Run command">
              <CornerDownLeft />
            </button>
          </form>
        </div>
        <div className="directories">
          <div className="micro">Shortcuts</div>
          {shortcuts.slice(0, -3).map((cmd) => (
            <button
              className={cmd === "cd " + cwd ? "workingDir" : ""}
              key={cmd}
              onClick={() => run(cmd)}
            >
              {cmd.startsWith("cd ") ? <Folder /> : <Terminal />}
              {cmd}
            </button>
          ))}
          <small>
            ↑ ↓ History
            <br />
            Tab to complete
            <br />
            Esc to exit
          </small>
        </div>
      </div>
    </dialog>
  );
}
export function Identity({ content }) {
  const [open, set] = useState(false);
  return (
    <>
      <button className="who" aria-haspopup="dialog" onClick={() => set(true)}>
        <Terminal />
        Terminal
        <i />
      </button>
      {open &&
        createPortal(
          <Shell content={content} close={() => set(false)} />,
          document.body,
        )}
    </>
  );
}
