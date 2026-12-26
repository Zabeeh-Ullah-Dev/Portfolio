import { useEffect, useRef } from "react";
import react from "simple-icons/icons/react.svg?raw";
import mongo from "simple-icons/icons/mongodb.svg?raw";
import node from "simple-icons/icons/nodedotjs.svg?raw";
import js from "simple-icons/icons/javascript.svg?raw";
import ts from "simple-icons/icons/typescript.svg?raw";

export function Orbit({ knot = false }) {
  const ref = useRef();
  useEffect(() => {
    const canvas = ref.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = matchMedia("(min-width:600px)");
    let cleanup,
      active = false,
      near = false;
    const observer = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near = true;
        observer.disconnect();
        start();
      },
      { rootMargin: "200px" },
    );
    async function start() {
      if (
        !near ||
        motion.matches ||
        navigator.connection?.saveData ||
        !desktop.matches ||
        active
      )
        return;
      active = true;
      try {
        const { mount } = await import("./orbits");
        if (active) cleanup = mount(canvas, knot);
      } catch {
        canvas.removeAttribute("data-ready");
      }
    }
    function stop() {
      active = false;
      cleanup?.();
      cleanup = null;
      canvas.removeAttribute("data-ready");
    }
    function change() {
      if (motion.matches || !desktop.matches) stop();
      else start();
    }
    desktop.addEventListener("change", change);
    observer.observe(canvas);
    motion.addEventListener("change", change);
    return () => {
      desktop.removeEventListener("change", change);
      observer.disconnect();
      motion.removeEventListener("change", change);
      stop();
    };
  }, [knot]);
  return (
    <>
      <canvas className="orbital" aria-hidden="true" ref={ref} />
      <div className="wire" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      {!knot &&
        [react, node, mongo, js, ts].map((svg, i) => (
          <span
            className="satellite"
            key={i}
            aria-hidden="true"
            style={{ "--i": i }}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ))}
    </>
  );
}
