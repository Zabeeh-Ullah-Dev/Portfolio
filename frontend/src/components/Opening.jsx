import { ColorSwitch, Identity } from "./Console";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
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
                  "a,button,select,input,textarea,summary,.slab p, .slab h3, .slab label, .slab h2, .slab img, .slab li, .slab strong, .slab h4, .slab .micro, .slab .callout, .slab .diff",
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
    refresh();
    window.addEventListener("scroll", refresh, { passive: true });
    return () => window.removeEventListener("scroll", refresh);
  }, []);
  return (
    <header
      className={open ? "expanded" : ""}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          toggle.current.focus();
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
          {items.map((x) => (
            <a
              key={x}
              aria-current={x === current ? "location" : undefined}
              href={"#" + sectionId(x)}
            >
              {x}
            </a>
          ))}
        </nav>
        <div className="mastActions">
          <Identity content={content} />
          <ColorSwitch />
          <a href="#hire" className="hireLink">
            Hire me <ArrowUpRight />
          </a>
        </div>
      </div>
    </header>
  );
}
export function Opening() {
  const ref = useRef();
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion:no-preference)",
      () => {
        const timeline = gsap.timeline({
          defaults: { ease: "power3.out", clearProps: "opacity,transform" },
        });
        timeline
          .from(".solar", { scale: 0.78, opacity: 0, duration: 1.3 })
          .from(".face", { y: 30, opacity: 0, duration: 0.88 }, 0.13)
          .from(
            ".intro h1 b",
            { yPercent: 105, stagger: 0.09, duration: 0.85 },
            0.04,
          )
          .from(
            ".availability,.role,.actionLine,.flightDeck",
            { opacity: 0, y: 13, stagger: 0.065, duration: 0.66 },
            0.32,
          );
        const drift = gsap.quickTo(".orbitSystem", "x", { duration: 1.2 });
        const lift = gsap.quickTo(".orbitSystem", "y", { duration: 1.2 });
        const point = (e) => {
          if (e.pointerType === "mouse") {
            drift((e.clientX / innerWidth - 0.5) * 24);
            lift((e.clientY / innerHeight - 0.5) * 20);
          }
        };
        const home = ref.current;
        home.addEventListener("pointermove", point);
        return () => home.removeEventListener("pointermove", point);
      },
      ref,
    );
    return () => mm.revert();
  }, []);
  return (
    <section ref={ref} id="home">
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
          <div className="actionLine">
            <a className="hot" href="#projects">
              Explore projects <ArrowDown />
            </a>
            <a
              className="cv"
              href={resume + "assets/Zabeeh-Ullah-ATS-Resume.pdf"}
            >
              <FileDown />
              Résumé
            </a>
          </div>
        </div>
        <div className="astro">
          <div className="orbitSystem" aria-hidden="true">
            <div className="solar" />
            <div className="orbit">
              <i />
              <i />
            </div>
            <div className="orbit second">
              <i />
            </div>
            <div className="ticks" />
          </div>
          <div className="face">
            <div className="silhouette">
              <img
                alt="Zabeeh Ullah"
                src="/photo.jpg"
                width="300"
                height="400"
                fetchPriority="high"
              />
            </div>
          </div>
        </div>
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
