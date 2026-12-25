import { useLayoutEffect } from "react";
import { gsap } from "gsap";
export default function Feedback() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const watched = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("inFrame");
            const elements = entry.target.querySelectorAll(
              "h2,.storyCopy,.journey li,.signalMap button,.extras,.patchList,.diff,.serviceOption,form label",
            );
            gsap.fromTo(
              elements,
              { opacity: 0.18, y: 14 },
              {
                opacity: 1,
                y: 0,
                duration: 0.48,
                stagger: 0.045,
                ease: "power2.out",
                clearProps: "opacity,transform",
              },
            );
            watched.unobserve(entry.target);
          }
        },
        { rootMargin: "0px 0px -4% 0px" },
      );
      document
        .querySelectorAll("main .slab")
        .forEach((el) => watched.observe(el));
      return () => watched.disconnect();
    });
    return () => media.revert();
  }, []);
  return null;
}
