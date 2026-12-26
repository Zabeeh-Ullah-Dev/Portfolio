import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);

function effects(canvas, cursor) {
  const controller = new AbortController();
  const listen = (event, callback) =>
    document.addEventListener(event, callback, { signal: controller.signal });
  const stopped = () => document.body.classList.contains("paused");
  const lenis = new Lenis({
    autoRaf: true,
    prevent: (node) => node.closest?.("dialog,.museum,nav,.ring"),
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
  const pending = new Map();
  function decode(el) {
    if (stopped() || pending.has(el)) return;
    const nodes = [...el.childNodes]
      .filter((n) => n.nodeType === 3 && n.textContent.trim())
      .map((n) => [n, n.textContent]);
    if (!nodes.length) return;
    const needsLabel = !el.hasAttribute("aria-label") && !el.closest("h1");
    if (needsLabel) el.setAttribute("aria-label", el.innerText.trim());
    const width = el.style.width;
    if (el.matches("button,a")) el.style.width = el.offsetWidth + "px";
    const start = performance.now();
    function restore() {
      nodes.forEach(([n, s]) => (n.nodeValue = s));
      if (needsLabel) el.removeAttribute("aria-label");
      el.style.width = width;
      pending.delete(el);
    }
    const timer = setInterval(() => {
      const t = (performance.now() - start) / 430;
      if (t >= 1) {
        clearInterval(timer);
        restore();
        return;
      }
      for (const [n, s] of nodes)
        n.nodeValue = [...s]
          .map((c, i) =>
            i >= s.length * t && i < s.length * t + 3 && /[a-z]/i.test(c)
              ? "01+/X"[Math.floor(Math.random() * 5)]
              : c,
          )
          .join("");
    }, 45);
    pending.set(el, () => {
      clearInterval(timer);
      restore();
    });
  }
  listen("keydown", (e) => {
    if (["Enter", " "].includes(e.key))
      pending.get(e.target.closest("button,a"))?.();
  });
  const ctx = canvas.getContext("2d");
  let warpFrame;
  function warp() {
    if (!ctx || document.hidden || stopped() || innerWidth < 760) return;
    cancelAnimationFrame(warpFrame);
    const w = (canvas.width = innerWidth),
      h = (canvas.height = innerHeight),
      now = performance.now();
    const stars = Array.from({ length: 110 }, () => [
      Math.random() - 0.5,
      Math.random() - 0.5,
    ]);
    function draw(t) {
      const p = Math.max(0, (t - now) / 560);
      ctx.clearRect(0, 0, w, h);
      if (p >= 1) return;
      ctx.strokeStyle = "#EDEBE6";
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.48;
      ctx.beginPath();
      for (const [x, y] of stars) {
        const r = 0.32 + p * p * 2;
        ctx.moveTo(w * (0.5 + x * r), h * (0.5 + y * r));
        ctx.lineTo(
          w * (0.5 + x * (r + 0.22 * p)),
          h * (0.5 + y * (r + 0.22 * p)),
        );
      }
      ctx.stroke();
      warpFrame = requestAnimationFrame(draw);
    }
    warpFrame = requestAnimationFrame(draw);
  }
  document.querySelectorAll(".slab").forEach((node) => {
    ScrollTrigger.create({
      trigger: node,
      start: "top 68%",
      onEnter: warp,
      onLeaveBack: warp,
    });
    const title = node.querySelector("h2");
    ScrollTrigger.create({
      trigger: title,
      start: "top 90%",
      once: true,
      onEnter: () => decode(title),
    });
  });
  const reveal = () => document.querySelectorAll("h1 span").forEach(decode);
  if (document.querySelector(".boot")) listen("readyFlight", reveal);
  else reveal();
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
  for (const [el, y] of [
    [".stars", 90],
    [".horizon", 160],
  ])
    gsap.to(el, {
      y,
      ease: "none",
      scrollTrigger: {
        trigger: "#home",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  let target;
  function reset() {
    if (target) target.style.translate = "";
    target = null;
    cursor.classList.remove("lock");
  }
  if (matchMedia("(pointer:fine)").matches) {
    listen("pointermove", (e) => {
      if (
        stopped() ||
        e.target.closest("input,textarea,select,dialog") ||
        e.pointerType !== "mouse"
      ) {
        reset();
        cursor.hidden = true;
        return;
      }
      cursor.hidden = false;
      const item = e.target.closest("a,button,summary");
      if (item !== target) {
        reset();
        target = item;
        if (item?.matches(".hot,.control,.cv,.hireLink,.categories button"))
          decode(item);
      }
      let x = e.clientX,
        y = e.clientY,
        w = 24,
        h = 24;
      if (item) {
        cursor.classList.add("lock");
        const box = item.getBoundingClientRect();
        if (box.width < 270 && box.height < 80) {
          const cx = box.left + box.width / 2,
            cy = box.top + box.height / 2;
          item.style.translate =
            (x - cx) * 0.075 + "px " + (y - cy) * 0.1 + "px";
          x = cx;
          y = cy;
          w = box.width + 12;
          h = box.height + 12;
        }
      }
      Object.assign(cursor.style, {
        left: x + "px",
        top: y + "px",
        width: w + "px",
        height: h + "px",
      });
    });
    listen("pointerout", (e) => {
      if (!e.relatedTarget) {
        reset();
        cursor.hidden = true;
      }
    });
    listen("scroll", () => {
      reset();
      cursor.hidden = true;
    });
  }
  listen("pointerdown", (e) => {
    if (stopped() || !e.target.closest("button,a")) return;
    pending.get(e.target.closest("button,a"))?.();
    const wave = document.createElement("i");
    wave.className = "shock";
    wave.style.left = e.clientX + "px";
    wave.style.top = e.clientY + "px";
    (e.target.closest("dialog") || document.body).append(wave);
    wave
      .animate(
        [{ transform: "scale(.05)" }, { transform: "scale(1)", opacity: 0 }],
        450,
      )
      .finished.then(() => wave.remove());
  });
  const observer = new ResizeObserver(() => ScrollTrigger.refresh());
  observer.observe(document.body);
  return () => {
    controller.abort();
    observer.disconnect();
    reset();
    cursor.hidden = true;
    pending.forEach((clean) => clean());
    lenis.destroy();
    cancelAnimationFrame(warpFrame);
    canvas.width = 1;
  };
}
export default function Feedback() {
  const canvas = useRef(),
    cursor = useRef();
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion:no-preference)", () =>
      effects(canvas.current, cursor.current),
    );
    return () => media.revert();
  }, []);
  return (
    <>
      <canvas ref={canvas} className="warp" aria-hidden="true" />
      <i ref={cursor} className="reticle" hidden aria-hidden="true" />
    </>
  );
}
