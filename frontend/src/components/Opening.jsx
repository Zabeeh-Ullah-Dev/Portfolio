import { Identity } from "./Console";
import { useEffect, useRef, useState } from "react";

import {
  ArrowUpRight,
  ArrowDown,
  FileDown,
  Pause,
  Play,
  Orbit,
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
        .classList.toggle("scrolled", scrollY > 40);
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
    const mq = matchMedia("(min-width:1200px)");
    const close = () => setOpen(false);
    mq.addEventListener("change", close);
    refresh();
    window.addEventListener("scroll", refresh, { passive: true });
    return () => {
      mq.removeEventListener("change", close);
      window.removeEventListener("scroll", refresh);
    };
  }, []);
  return (
    <header
      className={open ? "expanded" : ""}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          const menu = e.currentTarget.querySelector("details");
          if (menu?.open) {
            menu.open = false;
            menu.querySelector("summary").focus();
          } else toggle.current.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onClick={(e) => {
        if (e.target.closest("a")) setOpen(false);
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
          {items
            .filter(
              (x) =>
                open ||
                !["Open Source", "Education", "Certifications"].includes(x),
            )
            .map((x) => (
              <a
                key={x}
                aria-current={x === current ? "location" : undefined}
                href={"#" + sectionId(x)}
              >
                {x}
              </a>
            ))}
          {!open && (
            <details
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                  e.currentTarget.open = false;
              }}
            >
              <summary>
                More <span>⌄</span>
              </summary>
              <div>
                {["Education", "Open Source", "Certifications"].map((x) => (
                  <a
                    key={x}
                    href={"#" + sectionId(x)}
                    onClick={(e) =>
                      (e.currentTarget.closest("details").open = false)
                    }
                  >
                    {x}
                  </a>
                ))}
              </div>
            </details>
          )}
        </nav>
        <div className="mastActions">
          <Identity content={content} />

          <a href="#hire" className="hireLink">
            Let’s talk <ArrowUpRight />
          </a>
        </div>
      </div>
    </header>
  );
}
export function Sculpture({ paused }) {
  const ref = useRef();
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "350px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const [active, ready] = useState(false);
  useEffect(() => {
    const host = ref.current,
      media = matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup,
      serial = 0;
    function start() {
      const id = ++serial;
      cleanup?.();
      ready(false);
      if (!near || media.matches || paused || !window.WebGL2RenderingContext)
        return;
      import("./Chrome")
        .then(({ mountChrome }) => {
          if (serial === id) {
            cleanup = mountChrome(host);
            ready(true);
          }
        })
        .catch(() => ready(false));
    }
    start();
    media.addEventListener("change", start);
    return () => {
      serial++;
      cleanup?.();
      media.removeEventListener("change", start);
    };
  }, [paused, near]);
  return (
    <div className="scanner">
      <div className="dial" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div
        ref={ref}
        className="chrome"
        role="img"
        aria-label={
          active
            ? "Liquid chrome sculpture. Drag or use the arrow keys to rotate."
            : "Liquid chrome sculpture"
        }
        tabIndex={active ? 0 : undefined}
      />
      <div className="readout micro">
        <span>FIG. 01 &nbsp;/&nbsp; LIQUID CHROME</span>
        {active && (
          <span>
            <Orbit />
            Drag to rotate
          </span>
        )}
      </div>
    </div>
  );
}
export function Opening({ paused, set }) {
  return (
    <section id="home">
      <div className="bound deck">
        <div className="intro">
          <div className="availability micro">
            <i /> Available for work
          </div>
          <h1 aria-label="Zabeeh Ullah">
            <span>Zabeeh </span>
            <span>
              Ullah<b>.</b>
            </span>
          </h1>
          <p className="role">
            Software Engineer <span>&amp;</span> Full-Stack MERN Developer
          </p>
          <p className="lead">
            I build web apps for studying, finding local services and splitting
            expenses with friends.
          </p>
          <div className="actionLine">
            <a className="hot" href="#projects">
              View my work <ArrowUpRight />
            </a>
            <a
              className="cv"
              href={resume + "assets/Zabeeh-Ullah-ATS-Resume.pdf"}
            >
              <FileDown />
              Download CV
            </a>
          </div>
        </div>
        <figure
          className="artwork"
          aria-hidden="true"
          onPointerMove={(e) => {
            if (paused || e.pointerType !== "mouse") return;
            const box = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty(
              "--tiltX",
              (0.5 - (e.clientY - box.top) / box.height) * 12 + "deg",
            );
            e.currentTarget.style.setProperty(
              "--tiltY",
              ((e.clientX - box.left) / box.width - 0.5) * 16 + "deg",
            );
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty("--tiltX");
            e.currentTarget.style.removeProperty("--tiltY");
          }}
        >
          <img
            src="/glass-code.webp"
            width="1024"
            height="1024"
            alt=""
            fetchPriority="high"
          />
        </figure>
      </div>
      <div className="bound flightDeck">
        <Networks />
        <a href="#projects" className="micro dive">
          <ArrowDown /> Scroll to explore
        </a>
        <div className="location micro">
          <MapPin />
          Peshawar, Pakistan
          <button
            className="pause"
            aria-label={paused ? "Play motion" : "Pause motion"}
            onClick={() => {
              document.body.classList.toggle("paused", !paused);
              set(!paused);
            }}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        </div>
      </div>
    </section>
  );
}
