import { useEffect, useRef, useState } from "react";

import { ArrowUpRight, ArrowRight, X } from "lucide-react";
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
function ProjectRow({ index, project, hidden }) {
  const detail = details[index];
  const [show, setShow] = useState(false);
  function follow(event) {
    if (event.pointerType !== "mouse") return;
    const el = event.currentTarget,
      box = el.getBoundingClientRect();
    el.style.setProperty(
      "--x",
      ((event.clientX - box.left) / box.width - 0.5) * 11 + "deg",
    );
    el.style.setProperty(
      "--y",
      (0.5 - (event.clientY - box.top) / box.height) * 11 + "deg",
    );
  }
  return (
    <article className="projectRow" inert={hidden || undefined}>
      <button
        className="projectScene"
        onPointerMove={follow}
        aria-label={"Open " + project.title + " case study"}
        aria-haspopup="dialog"
        onClick={() => setShow(true)}
      >
        <img
          loading="lazy"
          width="1360"
          height="850"
          alt=""
          src={"/studio/stage" + index + ".webp"}
        />
        <span aria-hidden="true">View</span>
      </button>
      <div className="description">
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
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft } from "lucide-react";
gsap.registerPlugin(ScrollTrigger);
export default function Work({ projects }) {
  const flight = useRef(),
    view = useRef(),
    pin = useRef();
  const [index, set] = useState(0),
    last = projects.length - 1;
  useEffect(() => {
    const area = view.current,
      media = gsap.matchMedia();
    media.add(
      "(min-width:1000px) and (min-height:720px) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
      () => {
        area.scrollLeft = 0;
        area.classList.add("pinned");
        const animation = gsap.to(area.firstChild, {
          x: () => -area.clientWidth * last,
          ease: "none",
          scrollTrigger: {
            trigger: flight.current,
            start: "top 83px",
            end: () => "+=" + area.clientWidth * last * 0.8,
            pin: true,
            snap: {
              snapTo: 1 / last,
              directional: false,
              inertia: false,
              delay: 0.25,
              duration: 0.3,
            },
            scrub: 0.32,
            invalidateOnRefresh: true,
            onUpdate: (self) => set(Math.round(self.progress * last)),
          },
        });
        pin.current = animation.scrollTrigger;
        return () => {
          pin.current = null;
          area.classList.remove("pinned");
          set(0);
        };
      },
    );
    return () => media.revert();
  }, [last]);
  function go(i) {
    if (i < 0 || i > last) return;
    const t = pin.current;
    if (t)
      window.scrollTo({
        top: t.start + ((t.end - t.start) * i) / last,
        behavior: "instant",
      });
    else
      view.current.scrollTo({
        left: view.current.clientWidth * i,
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  return (
    <section id="projects" className="slab">
      <div
        className="hangar"
        ref={flight}
        onKeyDown={(e) => {
          if (e.target.closest("dialog")) return;
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            go(index + (e.key === "ArrowRight" ? 1 : -1));
            flight.current
              .querySelector(".selector")
              .focus({ preventScroll: true });
          }
        }}
      >
        <div className="bound spread">
          <div>
            <div className="kicker">Project deck</div>
            <h2>
              Selected <em>work.</em>
            </h2>
          </div>
          <div className="selector" tabIndex={-1}>
            <span className="micro" aria-live="polite">
              {number(index + 1)} / {number(last + 1)}
            </span>
            <button
              className="control square"
              aria-label="Previous project"
              disabled={!index}
              onClick={() => go(index - 1)}
            >
              <ArrowLeft />
            </button>
            <button
              className="control square"
              disabled={index === last}
              aria-label="Next project"
              onClick={() => go(index + 1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <div
          className="runway"
          ref={view}
          onScroll={(e) => {
            if (!pin.current)
              set(
                Math.round(
                  e.currentTarget.scrollLeft / e.currentTarget.clientWidth,
                ),
              );
          }}
        >
          <div className="rail">
            {projects.map((project, i) => (
              <ProjectRow
                project={project}
                key={project.repo}
                index={i}
                hidden={index !== i}
              />
            ))}
          </div>
        </div>
        <div className="bound destinations">
          {projects.map((p, i) => (
            <button
              key={p.repo}
              aria-label={p.title}
              aria-pressed={i === index}
              onClick={() => go(i)}
            >
              {number(i + 1)}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
