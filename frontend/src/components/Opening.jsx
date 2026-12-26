import { Orbit } from "./Orbit";
import { Identity } from "./Console";
import { useEffect, useRef, useState } from "react";

import {
  ArrowUpRight,
  ArrowDown,
  FileDown,
  Menu,
  X,
  MapPin,
} from "lucide-react";
import github from "simple-icons/icons/github.svg?raw";
import whatsapp from "simple-icons/icons/whatsapp.svg?raw";
import upwork from "simple-icons/icons/upwork.svg?raw";
import fiverr from "simple-icons/icons/fiverr.svg?raw";
const linkedin =
  '<svg viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.266 2.37 4.266 5.456zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zm1.782 13.019H3.555V9h3.564zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z"/></svg>';
export const resume = "https://zabeeh-ullah-dev.github.io/zabeeh-ullah-cv/";
export const channels = {
  GitHub: [github, "https://github.com/Zabeeh-Ullah-Dev"],
  LinkedIn: [linkedin, "https://www.linkedin.com/in/zabeeh-ullah-1b6094382/"],
  Upwork: [upwork, "https://www.upwork.com/freelancers/~0179472960fdde189b"],
  Fiverr: [fiverr, "https://www.fiverr.com/zabeehullah_dev"],
  WhatsApp: [
    whatsapp,
    "https://wa.me/923070509981?text=" +
      encodeURIComponent(
        "Hi Zabeeh, I'd like to discuss a web development project with you.",
      ),
  ],
};
export function Channel({ name, floating = false, label = false }) {
  const [icon, link] = channels[name];
  const button = useRef(null);
  useEffect(() => {
    if (!floating) return;
    const el = button.current;
    let raf;
    function avoidOverlap() {
      const box = el.getBoundingClientRect();
      const obstructs =
        innerWidth < 1200 &&
        [box.top + 3, box.top + box.height / 2, box.bottom - 3].some((y) =>
          document
            .elementsFromPoint(box.left + 4, y)
            .some(
              (item) =>
                !el.contains(item) &&
                item.matches(
                  "a,button,select,input,textarea,summary,.portrait, .slab p, .slab h3, .slab label, .slab h2, .slab img, .slab li, .slab strong, .slab h4, .slab .micro, .slab .callout, .slab .diff",
                ),
            ),
        );
      el.classList.toggle("blocked", obstructs);
    }
    function queue() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(avoidOverlap);
    }
    const observer = new ResizeObserver(queue);
    observer.observe(document.body);
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, [floating]);
  return (
    <a
      ref={button}
      className={"brand " + name + (floating ? " chat" : "")}
      aria-label={name}
      href={link}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon }} />
      {label && (
        <>
          {name}
          <ArrowUpRight />
        </>
      )}
      {floating && <span className="tip">Let’s chat</span>}
    </a>
  );
}
export function Networks() {
  return (
    <div className="networks">
      {Object.keys(channels).map((name) => (
        <Channel name={name} key={name} />
      ))}
    </div>
  );
}
export function Logo() {
  return (
    <a className="monogram" href="#home" aria-label="Zabeeh Ullah home">
      <img width="80" height="47" alt="ZU" src="/zu.svg" />
    </a>
  );
}
const items = [
  "Home",
  "Projects",
  "About",
  "Education",
  "Skills",
  "Open Source",
  "Certifications",
  "Services",
  "Contact",
];
const sectionId = (name) =>
  ({ Skills: "expertise", "Open Source": "experience" })[name] ||
  name.toLowerCase();
export function Navigation({ content }) {
  const [open, setOpen] = useState(false),
    [current, select] = useState("Home");
  const toggle = useRef(null);
  useEffect(() => {
    const refresh = () => {
      toggle.current
        .closest("header")
        .classList.toggle("compact", scrollY > 60);
      select(
        items
          .filter(
            (x) =>
              document.getElementById(sectionId(x))?.getBoundingClientRect()
                .top <
              innerHeight * 0.32,
          )
          .pop() || "Home",
      );
    };
    const wide = matchMedia("(min-width:1110px)");
    const closeMenu = () => setOpen(false);
    wide.addEventListener("change", closeMenu);
    refresh();
    window.addEventListener("scroll", refresh, { passive: true });
    return () => {
      window.removeEventListener("scroll", refresh);
      wide.removeEventListener("change", closeMenu);
    };
  }, []);
  const more = ["Education", "Open Source", "Certifications"];
  function link(x) {
    return (
      <a
        key={x}
        aria-current={x === current ? "location" : undefined}
        href={"#" + sectionId(x)}
      >
        {x}
      </a>
    );
  }
  const dropdown = useRef();
  function collapse() {
    setOpen(false);
    dropdown.current.open = false;
  }
  return (
    <header
      className={open ? "expanded" : ""}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          (open
            ? toggle.current
            : dropdown.current.querySelector("summary")
          ).focus();
          collapse();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) collapse();
      }}
      onClick={(e) => {
        if (e.target.closest("a")) collapse();
      }}
    >
      <div className="bound mast">
        <Logo />
        <button
          className="toggle"
          ref={toggle}
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav aria-label="Main">
          {items.filter((x) => open || !more.includes(x)).map(link)}
          <details
            hidden={open}
            ref={dropdown}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget))
                e.currentTarget.open = false;
            }}
          >
            <summary>More ⌄</summary>
            <div>{!open && more.map(link)}</div>
          </details>
        </nav>
        <div className="mastActions">
          <Identity content={content} />

          <a href="#hire" className="hireLink">
            Hire me <ArrowUpRight />
          </a>
        </div>
      </div>
    </header>
  );
}
function Welcome() {
  const [visible, show] = useState(() => {
    try {
      return (
        !location.hash &&
        !sessionStorage.getItem("introduced") &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem("introduced", "1");
    } catch {}
    const dismiss = () => show(false);
    const timer = setTimeout(dismiss, 1050);
    window.addEventListener("keydown", dismiss);
    window.addEventListener("scroll", dismiss);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("scroll", dismiss);
    };
  }, [visible]);
  return visible ? (
    <button
      type="button"
      className="welcome"
      aria-label="Skip introduction"
      onClick={() => show(false)}
    >
      <span className="shellLogo" />
      <svg viewBox="0 0 200 130" aria-hidden="true">
        <ellipse
          cx="100"
          cy="65"
          rx="96"
          ry="37"
          transform="rotate(-18 100 65)"
          pathLength="1"
        />
      </svg>
    </button>
  ) : null;
}
export function Opening() {
  return (
    <section id="home">
      <Welcome />
      <svg aria-hidden="true" className="mask">
        <defs>
          <clipPath id="outline" clipPathUnits="objectBoundingBox">
            <path
              transform="scale(.003333333 .0025)"
              d="M0 287L39 274 71 260 90 239 95 219Q81 197 80 180Q70 186 65 151Q60 122 73 134C60 80 78 42 115 25Q159 5 202 37Q247 70 229 129Q242 127 232 165Q229 180 221 178L216 183Q214 205 206 221L206 241Q214 257 234 261L300 284V400H0Z"
            />
          </clipPath>
        </defs>
      </svg>

      <div className="bound launch">
        <div className="intro">
          <div className="availability micro">
            <i />
            Available for work
          </div>
          <div className="hello">Hi, I’m</div>
          <h1 aria-label="Zabeeh Ullah">
            <span>
              <b>Zabeeh</b>
            </span>{" "}
            <span>
              <b>
                Ullah<span className="dot">.</span>
              </b>
            </span>
          </h1>
          <p className="role">
            Software Engineer <span>&amp;</span>
            <br />
            Full-Stack MERN Developer
          </p>
          <p className="mission">
            I build responsive web apps, intuitive interfaces and reliable
            backends that turn complex ideas into useful products.
          </p>
          <div
            className="actionLine"
            onPointerMove={(e) => {
              const a = e.target.closest("a");
              if (!a) return;
              const r = a.getBoundingClientRect();
              a.style.setProperty(
                "--mx",
                (e.clientX - r.left - r.width / 2) * 0.06 + "px",
              );
              a.style.setProperty(
                "--my",
                (e.clientY - r.top - r.height / 2) * 0.15 + "px",
              );
            }}
          >
            <a className="hot" href="#projects">
              Explore my work <ArrowUpRight />
            </a>
            <a
              className="cv"
              href={resume + "assets/Zabeeh-Ullah-ATS-Resume.pdf"}
            >
              <FileDown />
              Download résumé
            </a>
          </div>
        </div>
        <figure className="portrait">
          <div className="paperPrint">
            <div className="silhouette">
              <img
                src="/photo.jpg"
                alt="Zabeeh Ullah"
                width="300"
                height="400"
                fetchPriority="high"
              />
            </div>
          </div>
          <Orbit />
        </figure>
      </div>
      <div className="bound flightDeck">
        <Networks />
        <a href="#projects" className="micro dive">
          <ArrowDown />
          Scroll to explore
        </a>
        <span className="micro location">
          <MapPin />
          Peshawar, Pakistan
        </span>
      </div>
    </section>
  );
}
