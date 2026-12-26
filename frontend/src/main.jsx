import "./tailwind.css";
import { Profile, Archive, Business, End } from "./components/Inside";
import { createRoot } from "react-dom/client";
import { lazy, Suspense, useState, useEffect } from "react";

import "@fontsource-variable/fraunces/standard.css";
import "@fontsource-variable/fraunces/standard-italic.css";
import "@fontsource-variable/instrument-sans";
import "./print.css";
import "./terminal.css";
import { Opening, Navigation, Channel } from "./components/Opening";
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
      <Navigation content={content} />
      <Suspense fallback={null}>
        <Feedback />
      </Suspense>
      <main>
        <Opening />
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
