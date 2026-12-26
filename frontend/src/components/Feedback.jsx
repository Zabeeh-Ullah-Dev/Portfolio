import { useEffect } from "react";
export default function Feedback() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.classList.add("entered");
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    const targets = document.querySelectorAll(
      ".slab h2,.projectRow,.commits article,.ruled,.projectScene,.description,.story p,.portraitFrame,.track details,.kit article,.layerText,#contact label,.serviceVisual",
    );
    targets.forEach((el, i) => {
      el.style.setProperty("--delay", (i % 3) * 65 + "ms");
      el.classList.add("observed");
      observer.observe(el);
    });
    let raf;
    function progress() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() =>
        document.documentElement.style.setProperty(
          "--progress",
          Math.max(
            0,
            Math.min(
              1,
              scrollY /
                Math.max(
                  1,
                  document.documentElement.scrollHeight - innerHeight,
                ),
            ),
          ),
        ),
      );
    }
    const size = new ResizeObserver(progress);
    size.observe(document.body);
    addEventListener("scroll", progress, { passive: true });
    progress();
    return () => {
      observer.disconnect();
      size.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", progress);
    };
  }, []);
  return null;
}
