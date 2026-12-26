import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Maximize2,
  X,
} from "lucide-react";
import git from "simple-icons/icons/github.svg?raw";
import "./exhibit.css";

const details = [
  {
    type: "AI study coach",
    solution:
      "Bring the next task, a focus timer and a short quiz together on one study desk.",
    extras: { Dashboard: "study", Goals: "tasks", "Study stats": "studyMob" },
    note: "The dashboard and goals use the app’s built-in sample data in a local build. The hosted demo has no persistent database.",
  },
  {
    type: "Code practice",
    solution:
      "Pair each practice problem with a visual trace that students can step through at their own pace.",
    extras: { Visualizer: "viz", Challenges: "dsa", Code: "code" },
    note: "The local guest build simulates C++ execution. Accounts and saved progress require the local backend. The hosted app failed to initialize during testing.",
  },
  {
    type: "Local services",
    solution:
      "Let people filter by location and trade before comparing providers and opening a booking form.",
    extras: {},
    note: "This prototype uses example providers. Booking requests stay in the browser.",
  },
  {
    type: "Shared expenses",
    solution:
      "Record who paid once and calculate each person’s share in the group ledger.",
    extras: { "Split form": "split" },
    note: "The demo uses sample groups and local data. Expenses do not sync between users.",
  },
  {
    type: "Learning platform",
    solution:
      "Start with one sign-in page for the college. Role-specific workspaces are planned.",
    extras: {},
    note: "The public site displays the sign-in page. Authentication and database configuration are pending.",
  },
];
const number = (n) => String(n).padStart(2, "0");
function Github() {
  return (
    <i
      className="gitIcon"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: git }}
    />
  );
}
function Destinations({ project }) {
  return (
    <div className="outlets">
      <a
        className="control solid"
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
      >
        Live Demo <ArrowUpRight />
      </a>
      <a
        className="control"
        href={project.repo}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Github /> GitHub <ArrowUpRight />
      </a>
    </div>
  );
}
function Badges({ project }) {
  return (
    <ul className="badges" aria-label="Technology stack">
      {project.tags.split(",").map((tag, i) => (
        <li key={tag} style={{ "--i": i }}>
          {tag}
        </li>
      ))}
    </ul>
  );
}
function Study({ project, detail, index, close }) {
  const [tab, set] = useState(
    index < 2 ? Object.keys(detail.extras)[0] : "Desktop",
  );
  const images = {
    Desktop: project.image,
    Mobile: "/mobile" + index + ".webp",
    ...Object.fromEntries(
      Object.entries(detail.extras).map(([key, value]) => [
        key,
        "/" + value + ".webp",
      ]),
    ),
  };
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
      ref={ref}
      className="study"
      aria-labelledby="studyName"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="caseBody">
        <div className="caseTop">
          <h3 id="studyName">{project.title}</h3>
          <button
            className="control square"
            aria-label="Close case study"
            onClick={close}
          >
            <X />
          </button>
        </div>
        <div className="switches">
          {Object.keys(images).map((name) => (
            <button
              className="control"
              key={name}
              aria-pressed={name === tab}
              onClick={() => set(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="enlarged">
          <img key={tab} alt={project.title + " — " + tab} src={images[tab]} />
        </div>
        <p className="condition">{project.status}</p>
        <p className="sourceNote">{detail.note}</p>
        <Badges project={project} />
        <Destinations project={project} />
        {[
          ["Challenge", project.challenge],
          ["Solution", detail.solution],
          [
            "Features",
            index === 4
              ? "The deployed frontend provides a college sign-in screen on desktop and mobile."
              : project.summary,
          ],
          ["Architecture", project.architecture],
        ].map(([heading, body]) => (
          <div className="caseRow" key={heading}>
            <h4>{heading}</h4>
            <p>{body}</p>
          </div>
        ))}
      </div>
    </dialog>
  );
}
export default function Work({ projects }) {
  const [index, select] = useState(0);

  const [show, setShow] = useState(false);

  const reduce = useReducedMotion() || navigator.hardwareConcurrency <= 2;
  const stage = useRef(),
    swipe = useRef(null),
    blockClick = useRef(false);
  const project = projects[index],
    detail = details[index],
    count = projects.length;
  const move = (step) =>
    select((previous) => (previous + step + count) % count);
  useEffect(() => {
    function onKey(e) {
      if (
        show ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.target.closest("input,textarea,select,dialog,[contenteditable]")
      )
        return;
      const box = stage.current.getBoundingClientRect();
      if (
        !stage.current.contains(e.target) &&
        (!e.target.matches('body, a[href="#projects"]') ||
          box.top > innerHeight * 0.5 ||
          box.bottom < innerHeight * 0.5)
      )
        return;
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
        e.preventDefault();
        move(e.key === "ArrowRight" ? 1 : -1);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [show, count]);
  function pan(e) {
    if (reduce || e.pointerType !== "mouse") return;
    const el = e.currentTarget,
      rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5,
      y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--drift", -x * 9 + "px");
    el.style.setProperty("--pitch", -y * 10 + "deg");
    el.style.setProperty("--yaw", x * 13 + "deg");
    el.style.setProperty("--sx", (x + 0.5) * 100 + "%");
    el.style.setProperty("--sy", (y + 0.5) * 100 + "%");
  }
  function reset(e) {
    for (const key of ["--drift", "--pitch", "--yaw", "--sx", "--sy"])
      e.currentTarget.style.removeProperty(key);
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0) return;
    blockClick.current = false;
    swipe.current = [e.clientX, e.clientY];
    if (e.pointerType === "mouse")
      e.currentTarget.setPointerCapture(e.pointerId);
  }
  function up(e) {
    if (!swipe.current || !e.isPrimary) return;
    const x = e.clientX - swipe.current[0],
      y = e.clientY - swipe.current[1];
    swipe.current = null;
    if (Math.abs(x) > 42 && Math.abs(x) > Math.abs(y) * 1.35) {
      blockClick.current = true;
      move(x < 0 ? 1 : -1);
    }
  }
  const timing = { duration: reduce ? 0 : 0.42, ease: [0.17, 0.75, 0.28, 1] };
  return (
    <section
      id="projects"
      ref={stage}
      className="slab"
      aria-roledescription="carousel"
      aria-label="Selected projects"
    >
      <div className="bound">
        <div className="galleryTop spread">
          <h2>
            Selected work<span>.</span>
          </h2>
          <div className="flex items-center gap-2">
            <span className="counter mr-3">
              <b>{number(index + 1)}</b> / {number(count)}
            </span>
            <button
              className="control square"
              aria-label="Previous project"
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              className="control square"
              aria-label="Next project"
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <div className="projectLayout grid items-center gap-y-6">
          <div
            className="description min-w-0"
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="copy" key={project.repo}>
              <div className="micro">
                P.{number(index + 1)} &nbsp; / &nbsp;{" "}
                {index === 1 ? "Axiom Code" : detail.type}
              </div>
              <h3>{project.title.split(" (")[0]}</h3>
              <p>{project.summary}</p>
              <Badges project={project} />
              <p className="condition">
                {index === 1
                  ? "Local guest build · Simulated C++ · Hosted demo failed to start"
                  : index === 2
                    ? "Frontend prototype · Sample listings and local requests"
                    : project.status}
              </p>
            </div>
            <Destinations project={project} />
            <button
              className="underline"
              onClick={() => setShow(true)}
              aria-haspopup="dialog"
            >
              View case study <ArrowRight />
            </button>
          </div>
          <button
            className="projectScene relative w-full"
            aria-label={"Open " + project.title + " case study"}
            aria-haspopup="dialog"
            onPointerDown={down}
            onPointerUp={up}
            onPointerCancel={() => (swipe.current = null)}
            onPointerMove={pan}
            onPointerLeave={reset}
            onClick={(e) => {
              if (!blockClick.current || !e.detail) setShow(true);
              blockClick.current = false;
            }}
          >
            <AnimatePresence initial={false} mode="sync">
              <motion.span
                className="plate"
                key={project.repo}
                initial={
                  reduce
                    ? false
                    : { opacity: 0, z: -240, rotateY: -17, x: "10%" }
                }
                animate={{ opacity: 1, z: 0, x: "0%", rotateY: 0 }}
                exit={{ opacity: 0, z: -360, rotateY: 16, x: "-14%" }}
                transition={timing}
              >
                <span className="productDisplay">
                  <img
                    src={"/studio/stage" + index + ".webp"}
                    draggable={false}
                    width="1360"
                    height="850"
                    loading="lazy"
                    alt=""
                  />
                </span>
              </motion.span>
            </AnimatePresence>
            <span className="inspect">
              <Maximize2 />
            </span>
          </button>
          <div className="thumbnails grid grid-cols-5 gap-2 md:gap-4">
            {projects.map((p, i) => (
              <button
                key={p.repo}
                aria-pressed={i === index}
                aria-label={"Show " + p.title}
                onClick={() => select(i)}
              >
                <img
                  src={"/studio/thumb" + i + ".webp"}
                  loading="lazy"
                  alt=""
                  width="328"
                  height="205"
                />
              </button>
            ))}
          </div>
        </div>
        {show && (
          <Study
            project={project}
            detail={detail}
            index={index}
            close={() => setShow(false)}
          />
        )}
      </div>
    </section>
  );
}
