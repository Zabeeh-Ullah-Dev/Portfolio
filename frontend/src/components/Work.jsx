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
function Study({ project, detail, index, close, next }) {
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
        <button className="control" onClick={next}>
          Next project <ArrowRight />
        </button>
      </div>
    </dialog>
  );
}
function ProjectRow({ index, project, show }) {
  const detail = details[index];

  function follow(event) {
    if (event.pointerType !== "mouse") return;
    const el = event.currentTarget,
      box = el.getBoundingClientRect();
    el.style.setProperty(
      "--rx",
      (0.5 - (event.clientY - box.top) / box.height) * 7 + "deg",
    );
    el.style.setProperty(
      "--ry",
      ((event.clientX - box.left) / box.width - 0.5) * 7 + "deg",
    );
    el.style.setProperty("--x", event.clientX - box.left + "px");
    el.style.setProperty("--y", event.clientY - box.top + "px");
  }
  return (
    <article className="projectRow ruled">
      <button
        className="projectScene"
        onPointerMove={follow}
        aria-label={"Open " + project.title + " case study"}
        aria-haspopup="dialog"
        onClick={() => show(index)}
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
          onClick={() => show(index)}
          aria-haspopup="dialog"
        >
          View case study <ArrowRight />
        </button>
      </div>
    </article>
  );
}
export default function Work({ projects }) {
  const [index, show] = useState(null);
  return (
    <section id="projects" className="slab">
      <div className="bound">
        <h2>
          Selected <em>work.</em>
        </h2>
        {projects.map((project, index) => (
          <ProjectRow
            show={show}
            key={project.repo}
            index={index}
            project={project}
          />
        ))}
      </div>
      {index !== null && (
        <Study
          key={index}
          project={projects[index]}
          index={index}
          detail={details[index]}
          close={() => show(null)}
          next={() => show((index + 1) % projects.length)}
        />
      )}
    </section>
  );
}
