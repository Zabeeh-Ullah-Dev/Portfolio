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
            const elements = entry.target.querySelectorAll(
              "h2,.storyCopy,.degreeRow,.techTabs button,.extras,.change,.proofRail article,.serviceOption,.hire .brand,form label",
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
    media.add(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
      () => {
        let last;
        function reset() {
          if (!last) return;
          last.style.removeProperty("--mx");
          last.style.removeProperty("--my");
          last = null;
        }
        function move(e) {
          const el = e.target.closest(
            ".control,.hireLink,.hot,.talkLink,.hire .brand,.networks a,.underline,.more,.cv",
          );
          if (last !== el) reset();
          if (!el) return;
          const rect = el.getBoundingClientRect();
          last = el;
          el.style.setProperty(
            "--mx",
            ((e.clientX - rect.left) / rect.width - 0.5) * 5 + "px",
          );
          el.style.setProperty(
            "--my",
            ((e.clientY - rect.top) / rect.height - 0.5) * 4 + "px",
          );
        }
        window.addEventListener("pointermove", move, { passive: true });
        document.documentElement.addEventListener("pointerleave", reset);
        return () => {
          window.removeEventListener("pointermove", move);
          document.documentElement.removeEventListener("pointerleave", reset);
          reset();
        };
      },
    );
    return () => media.revert();
  }, []);
  return null;
}
