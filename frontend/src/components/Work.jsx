import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Maximize2,
  Camera,
  PanelsTopLeft,
  X,
} from "lucide-react";
import git from "simple-icons/icons/github.svg?raw";
import "./exhibit.css";

const details = [
  {
    type: "AI study coach",
    main: "study",
    cards: ["tasks", "studyMob"],
    extras: { Dashboard: "study", Goals: "tasks", "Study stats": "studyMob" },
    note: "The dashboard and goals use the app’s built-in sample data in a local build. The hosted demo has no persistent database.",
  },
  {
    type: "Code practice",
    main: "viz",
    cards: ["code", "dsa"],
    extras: { Visualizer: "viz", Challenges: "dsa", Code: "code" },
    note: "Captured from the local guest build after a startup fix. C++ execution is simulated. The hosted frontend failed to start during testing.",
  },
  {
    type: "Local services",
    main: "project2",
    cards: ["mobile2"],
    extras: {},
    note: "This prototype uses example providers. Booking requests stay in the browser.",
  },
  {
    type: "Shared expenses",
    main: "project3",
    cards: ["split"],
    extras: { "Split form": "split" },
    note: "The demo uses sample groups and local data. Expenses do not sync between users.",
  },
  {
    type: "Learning platform",
    main: "dash",
    cards: ["courses"],
    extras: { Dashboard: "dash", Courses: "courses" },
    note: "The student portal and courses are local frontend previews with sample data. Only the sign-in page is deployed.",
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
  const [tab, set] = useState("Desktop");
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
          ["Features", project.summary],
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
function Artwork({ id, detail }) {
  return (
    <span className={"poster art" + id} aria-hidden="true">
      <span className="pattern" />
      <span className="floatUI">
        <span className="window">
          <span className="chrome">
            <i />
            <i />
            <i />
          </span>
          <img
            src={"/" + detail.main + ".webp"}
            loading="eager"
            draggable="false"
            alt=""
          />
        </span>
        {detail.cards.map((name, i) => (
          <span key={name} className={"inset crop" + i}>
            <img
              src={"/" + name + ".webp"}
              loading="eager"
              draggable="false"
              alt=""
            />
          </span>
        ))}
      </span>
      <span className="light" />
    </span>
  );
}
export default function Work({ projects }) {
  const [index, select] = useState(0);
  const [studio, setStudio] = useState(true);
  const [show, setShow] = useState(false);

  const reduce = useReducedMotion();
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
    if (e.pointerType === "mouse") e.target.setPointerCapture(e.pointerId);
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
  return (
    <section
      className="slab showFloor"
      id="projects"
      aria-label="Selected projects"
      aria-roledescription="carousel"
      ref={stage}
    >
      <div className="bound">
        <div className="workHeader">
          <div className="indexLine micro">
            <i /> Selected work
          </div>
          <div className="viewMode" role="group" aria-label="Project view">
            <button aria-pressed={studio} onClick={() => setStudio(true)}>
              <Camera />
              Studio
            </button>
            <button aria-pressed={!studio} onClick={() => setStudio(false)}>
              <PanelsTopLeft />
              Interface
            </button>
          </div>
        </div>
      </div>
      <div className="projectBill" key={project.repo}>
        <h2>{project.title.split(" (")[0]}</h2>
      </div>
      <div
        className="runway"
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={() => (swipe.current = null)}
        onClickCapture={(e) => {
          if (blockClick.current && e.detail) {
            e.preventDefault();
            e.stopPropagation();
          }
          blockClick.current = false;
        }}
      >
        {projects.map((item, i) => {
          const step =
            ((i - index + count + Math.floor(count / 2)) % count) -
            Math.floor(count / 2);
          const front = step === 0;
          return (
            <button
              key={item.repo}
              tabIndex={front ? 0 : -1}
              className="panelView"
              data-slot={step}
              style={{ "--slot": step }}
              aria-label={
                front
                  ? "Open " + item.title + " case study"
                  : "Select " + item.title
              }
              aria-haspopup={front ? "dialog" : undefined}
              onClick={() => (front ? setShow(true) : select(i))}
              onPointerMove={front ? pan : undefined}
              onPointerLeave={reset}
            >
              {studio ? (
                <span className="device">
                  <img
                    draggable="false"
                    loading="lazy"
                    src={"/studio/" + i + ".webp"}
                    width="1360"
                    height="850"
                    alt=""
                  />
                  <span className="light" />
                </span>
              ) : (
                <Artwork id={i} detail={details[i]} />
              )}
              {front && (
                <span className="inspect">
                  <Maximize2 />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="bound">
        <div className="transport">
          <button
            className="control square"
            aria-label="Previous project"
            onClick={() => move(-1)}
          >
            <ArrowLeft />
          </button>
          <span className="counter">
            <strong>{number(index + 1)}</strong> / {number(count)}
          </span>
          <div className="projectSteps">
            {projects.map((p, i) => (
              <button
                key={p.repo}
                aria-label={"Show " + p.title}
                aria-pressed={i === index}
                onClick={() => select(i)}
              />
            ))}
          </div>
          <button
            className="control square"
            aria-label="Next project"
            onClick={() => move(1)}
          >
            <ArrowRight />
          </button>
        </div>
        <div className="information" aria-live="polite" aria-atomic="true">
          <div className="description" key={project.repo}>
            <div className="micro">
              {index === 1 ? "Axiom Code / " : ""}
              {detail.type}
            </div>

            <p>{project.summary}</p>
            <Badges project={project} />
            <p className="condition">
              {index === 1
                ? "Local guest build · Live demo unavailable"
                : index === 4
                  ? "Local dashboard preview · Live sign-in screen only"
                  : index === 0
                    ? "Sample data · Demo without persistent storage"
                    : project.status}
            </p>
          </div>
          <div className="workLinks">
            <Destinations project={project} />
            <button className="underline" onClick={() => setShow(true)}>
              View case study <ArrowRight />
            </button>
          </div>
        </div>
        <a
          className="more"
          href="https://github.com/Zabeeh-Ullah-Dev?tab=repositories"
        >
          <Github />
          More projects on GitHub <ArrowUpRight />
        </a>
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
