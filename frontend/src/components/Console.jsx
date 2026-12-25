import { useRef, useState } from "react";
import { X, ArrowUpRight, CornerDownLeft, ChevronRight } from "lucide-react";
import { createPortal } from "react-dom";

const tones = ["ember", "ice", "mint", "rose"];
try {
  const saved = localStorage.getItem("studio-tone");
  if (tones.includes(saved)) document.documentElement.dataset.tone = saved;
} catch {}
export function ColorSwitch() {
  const root = document.documentElement;
  const [tone, select] = useState(root.dataset.tone || tones[0]);
  const lock = useRef(false);
  const next = tones[(tones.indexOf(tone) + 1) % tones.length];
  function change(event) {
    if (lock.current) return;
    const apply = () => {
      root.dataset.tone = next;
      select(next);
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
const entries = {
  whoami: [
    "Zabeeh Ullah",
    "I’m a software engineer and Computer Science student in Peshawar, Pakistan. I build full-stack MERN apps and contribute to open source.",
    "About me",
    "about",
  ],
  skills: [
    "MERN stack",
    "React for interfaces, Node.js and Express for APIs, MongoDB for data. Explore how they work together on this site.",
    "Explore the stack",
    "expertise",
  ],
  projects: [
    "Selected work",
    "SlayYourDay, CodeVerse, FixNear, ExpenseSplit and Exact LMS. Open each case study for screenshots, source code and implementation details.",
    "View projects",
    "projects",
  ],
  git: [
    "Open source",
    "Browse my merged pull requests, including fixes for service discovery and recovery commands in Flisk.",
    "Read contributions",
    "experience",
  ],
  contact: [
    "Available for work",
    "I’m open to freelance development and software engineering internships.",
    "Start a conversation",
    "contact",
  ],
  help: [
    "Commands",
    "Choose a command below or type one and press Enter. Press Escape or type exit to close.",
  ],
};
export function Identity() {
  const ref = useRef(),
    field = useRef();
  const [cmd, set] = useState("whoami");
  const [name, body, action, section] = Object.hasOwn(entries, cmd)
    ? entries[cmd]
    : ["Command not found", "Type help or select one of the commands below."];
  function run(value) {
    const key = value.trim().toLowerCase();
    if (key === "exit") return ref.current.close();
    set(key || "whoami");
    field.current.value = "";
  }
  return (
    <>
      <button
        className="who"
        aria-haspopup="dialog"
        onClick={() => {
          run("whoami");
          ref.current.showModal();
          if (matchMedia("(pointer:fine)").matches) field.current.focus();
        }}
      >
        <ChevronRight />
        whoami
        <i />
      </button>
      {createPortal(
        <dialog
          className="terminal"
          ref={ref}
          aria-label="Zabeeh’s interactive profile"
          onClick={(e) => {
            if (e.target === ref.current) ref.current.close();
          }}
        >
          <div>
            <div className="termBar micro">
              <span>zabeeh@studio ~</span>
              <button
                aria-label="Close profile"
                onClick={() => ref.current.close()}
              >
                <X />
              </button>
            </div>
            <div className="termContent">
              <div role="status" className="readout" key={cmd}>
                <code>$ {cmd}</code>
                <h2>
                  {name}
                  <span>.</span>
                </h2>
                <p>{body}</p>
                {action && (
                  <a
                    className="underline"
                    href={"#" + section}
                    onClick={() => ref.current.close()}
                  >
                    {action}
                    <ArrowUpRight />
                  </a>
                )}
              </div>
              <div className="cmds">
                {Object.keys(entries).map((c) => (
                  <button
                    onClick={() => run(c)}
                    aria-pressed={cmd === c}
                    key={c}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <form
                className="prompt"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(field.current.value);
                }}
              >
                <span>$</span>
                <input
                  ref={field}
                  aria-label="Profile command"
                  placeholder="Type a command"
                  maxLength={24}
                  autoComplete="off"
                  spellCheck="false"
                  autoCapitalize="none"
                />
                <button aria-label="Run command">
                  <CornerDownLeft />
                </button>
              </form>
            </div>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
