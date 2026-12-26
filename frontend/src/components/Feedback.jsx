import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);

function effects() {
  const controller = new AbortController();
  const listen = (event, callback) =>
    document.addEventListener(event, callback, { signal: controller.signal });
  const stopped = () => document.body.classList.contains("paused");
  const lenis = new Lenis({
    autoRaf: true,
    prevent: (node) => node.closest?.("dialog,.museum,nav,.ring,.gallery"),
  });
  lenis.on("scroll", ScrollTrigger.update);
  // Give keyboard and project controls priority during an anchor flight.
  for (const event of ["keydown", "pointerdown"]) {
    document.addEventListener(event, () => lenis.reset(), {
      capture: true,
      signal: controller.signal,
    });
  }
  listen("click", (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (
      !anchor ||
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    const destination = document.getElementById(anchor.hash.slice(1));
    if (!destination) return;
    e.preventDefault();
    if (location.hash !== anchor.hash) history.pushState(null, "", anchor.hash);
    const align = () =>
      destination.getBoundingClientRect().top +
      scrollY -
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    lenis.scrollTo(align(), {
      duration: 0.95,
      immediate: stopped(),
      onComplete: () => {
        lenis.scrollTo(align(), { immediate: true });
        destination.tabIndex = -1;
        destination.focus({ preventScroll: true });
      },
    });
  });
  for (const node of document.querySelectorAll(
    ".slab h2,.kit article,.serviceRow,.track details",
  )) {
    gsap.from(node, {
      y: 20,
      opacity: 0.25,
      duration: 0.62,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: node, start: "top 96%", once: true },
    });
  }
  gsap.fromTo(
    ".words span",
    { opacity: 0.58 },
    {
      opacity: 1,
      stagger: 0.08,
      scrollTrigger: {
        trigger: ".words",
        start: "top 85%",
        endTrigger: ".words:last-of-type",
        end: "bottom 60%",
        scrub: true,
      },
    },
  );
  gsap.fromTo(
    ".route path",
    { strokeDashoffset: 1 },
    {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: {
        trigger: ".commits",
        start: "top 75%",
        end: "bottom 65%",
        scrub: true,
      },
    },
  );
  const observer = new ResizeObserver(() => ScrollTrigger.refresh());
  observer.observe(document.body);
  return () => {
    controller.abort();
    observer.disconnect();

    lenis.destroy();
  };
}
export default function Feedback() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion:no-preference)", effects);
    return () => media.revert();
  }, []);
  return null;
}
