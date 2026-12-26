import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
export default function Feedback() {
  useLayoutEffect(() => {
    if (navigator.hardwareConcurrency <= 2) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion:no-preference)", () => {
      for (const section of document.querySelectorAll("main .slab")) {
        ScrollTrigger.create({
          trigger: section,
          start: "top 85%",
          once: true,
          onEnter: () => section.classList.add("inFrame"),
        });
      }
      for (const el of document.querySelectorAll(
        ".slab h2, .story p, .track details, .commits article, .serviceRow, .kit article, #contact form",
      )) {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: "top 96%", once: true },
          y: 22,
          immediateRender: false,
          opacity: 0.32,
          duration: 0.62,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });
      }
      gsap.from(".architectural", {
        scrollTrigger: {
          trigger: ".portraitFrame",
          start: "top 92%",
          once: true,
        },
        clipPath: "inset(0 0 85%)",
        duration: 0.95,
        ease: "power3.out",
        clearProps: "clipPath",
      });
      const resize = new ResizeObserver(() => ScrollTrigger.refresh());
      resize.observe(document.body);
      return () => resize.disconnect();
    });
    return () => media.revert();
  }, []);
  return null;
}
