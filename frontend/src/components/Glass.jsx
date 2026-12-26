import { useEffect, useRef } from "react";

// Load the poster first. Only start WebGL when motion and data settings allow it.
export default function Glass({ paused }) {
  const stage = useRef(null);
  const scene = useRef(null);
  useEffect(() => {
    const host = stage.current;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let version = 0;
    function stop() {
      version++;
      scene.current?.dispose();
      scene.current = null;
      host.classList.remove("live");
    }
    async function start() {
      stop();
      if (
        media.matches ||
        navigator.connection?.saveData ||
        !window.WebGL2RenderingContext
      )
        return;
      const id = version;
      try {
        const { mount } = await import("./GlassScene");
        if (id === version) scene.current = mount(host);
      } catch {
        host.classList.remove("live");
      }
    }
    start();
    media.addEventListener("change", start);
    return () => {
      media.removeEventListener("change", start);
      stop();
    };
  }, []);
  useEffect(() => {
    scene.current?.refresh();
  }, [paused]);
  return (
    <figure
      className="artwork"
      ref={stage}
      data-paused={paused}
      aria-hidden="true"
    >
      <img
        src="/glass-code.webp"
        width="1024"
        height="1024"
        alt=""
        fetchPriority="high"
      />
      <div className="pool" />
    </figure>
  );
}
