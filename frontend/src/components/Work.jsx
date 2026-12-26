import { useEffect, useRef, useState } from "react";

import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Monitor,
  Smartphone,
  X,
} from "lucide-react";
import git from "simple-icons/icons/github.svg?raw";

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
function LiveDemo({ project }) {
  return (
    <a
      className="control solid"
      href={project.link}
      aria-label={`Live Demo for ${project.title} (opens in a new tab)`}
      target="_blank"
      rel="noopener noreferrer"
    >
      Live Demo <ArrowUpRight />
    </a>
  );
}
function Destinations({ project }) {
  return (
    <div className="outlets">
      <LiveDemo project={project} />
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
    Studio: "/studio/stage" + index + ".webp",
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
        {index === 1 && (
          <p>Local guest build · Simulated C++ · Hosted demo failed to start</p>
        )}
        {index === 2 && (
          <p>Frontend prototype · Sample listings and local requests</p>
        )}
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
function ProjectRow({ index, project, mobile }) {
  const detail = details[index];
  const [show, setShow] = useState(false);
  return (
    <article className="projectRow">
      <button
        className="projectScene"
        aria-label={"Open " + project.title + " case study"}
        aria-haspopup="dialog"
        onClick={() => setShow(true)}
      >
        <img
          key={mobile ? "phone" : "desktop"}
          className={mobile ? "phone" : "desktop"}
          loading="lazy"
          alt=""
          src={mobile ? "/mobile" + index + ".webp" : project.image}
        />
        <span aria-hidden="true">
          <ArrowUpRight />
        </span>
      </button>
      <div className="description">
        <div className="micro">
          {number(index + 1)} / {detail.type}
        </div>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        <Badges project={project} />
        <div className="projectActions">
          <LiveDemo project={project} />
          <button
            className="underline"
            onClick={() => setShow(true)}
            aria-haspopup="dialog"
          >
            Case study <ArrowRight />
          </button>
        </div>
      </div>
      {show && (
        <Study
          project={project}
          index={index}
          detail={detail}
          close={() => setShow(false)}
        />
      )}
    </article>
  );
}

export default function Work({ projects }) {
  const view = useRef();
  const [mobile, setMobile] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const el = view.current;
    function refresh() {
      const start = el.scrollLeft < 2,
        end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      setEdges((old) =>
        old.start === start && old.end === end ? old : { start, end },
      );
    }
    const observer = new ResizeObserver(refresh);
    observer.observe(el);
    el.addEventListener("scroll", refresh, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", refresh);
    };
  }, [projects.length]);
  function move(direction) {
    const rail = view.current;
    const step = rail.children[1]?.offsetLeft - rail.children[0]?.offsetLeft;
    if (step)
      rail.scrollBy({
        left: direction * step,
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  return (
    <section id="projects" className="slab" aria-labelledby="workTitle">
      <div className="bound">
        <div className="spread galleryHeader">
          <h2 id="workTitle">
            Selected <em>work.</em>
          </h2>
          <div className="viewTools">
            <div
              role="group"
              aria-label="Preview layout"
              className="deviceSwitch"
            >
              <button aria-pressed={!mobile} onClick={() => setMobile(false)}>
                <Monitor /> Desktop
              </button>
              <button aria-pressed={mobile} onClick={() => setMobile(true)}>
                <Smartphone /> Mobile
              </button>
            </div>
            <button
              className="control square"
              aria-label="Previous projects"
              disabled={edges.start}
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              className="control square"
              aria-label="Next projects"
              disabled={edges.end}
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <div
          ref={view}
          className="gallery"
          tabIndex={0}
          role="region"
          aria-label="Project previews"
          onKeyDown={(e) => {
            if (e.target.closest("dialog")) return;
            if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              e.currentTarget.focus({ preventScroll: true });
              move(e.key === "ArrowRight" ? 1 : -1);
            }
          }}
        >
          {projects.map((project, i) => (
            <ProjectRow
              key={project.repo}
              project={project}
              index={i}
              mobile={mobile}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
