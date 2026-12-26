import "./tailwind.css";
import { About, Profile, Archive, Business, End } from "./components/Inside";
import { createRoot } from "react-dom/client";
import { lazy, Suspense, useState, useEffect } from "react";

import "@fontsource-variable/unbounded";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "lenis/dist/lenis.css";
import "./flight.css";
import "./terminal.css";
import { Opening, Navigation, Channel, Boot } from "./components/Opening";
import Work from "./components/Work";
const Feedback = lazy(() => import("./components/Feedback"));
import snapshot from "./services/data.json";
const endpoint = (import.meta.env.VITE_API_URL || "") + "/api/";
function Studio() {
  const [content, setContent] = useState(snapshot);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(endpoint + "portfolio", { signal: ctrl.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (payload)
          setContent(
            Object.fromEntries(
              Object.entries(snapshot).map(([k, rows]) => [
                k,
                Array.isArray(payload[k]) && payload[k].length
                  ? payload[k]
                  : rows,
              ]),
            ),
          );
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  return (
    <>
      <Boot />
      <Navigation content={content} />
      <Suspense fallback={null}>
        <Feedback />
      </Suspense>
      <main>
        <Opening />
        <About />
        <Work projects={content.projects} />
        <Profile prs={content.prs} />
        <Archive rows={content.credentials} />
        <Business endpoint={endpoint} />
      </main>
      <End />
      <aside aria-label="Quick contact">
        <Channel name="WhatsApp" floating />
      </aside>
    </>
  );
}
createRoot(document.getElementById("root")).render(<Studio />);
