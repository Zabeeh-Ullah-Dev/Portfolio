import { useState, useEffect, useRef } from "react";

const account = "Zabeeh-Ullah-Dev";
const day = 86400000;
const key = "public-repos-v1";
async function repositories(signal) {
  try {
    const cached = JSON.parse(sessionStorage.getItem(key));
    if (cached && Date.now() - cached.time < 900000) return cached.rows;
  } catch {
    /* Storage may be unavailable. */
  }
  const response = await fetch(
    "https://api.github.com/users/" + account + "/repos?sort=pushed&per_page=4",
    { signal },
  );
  if (!response.ok) return [];
  const rows = (await response.json()).map(
    ({ name, language, stargazers_count }) => ({
      name,
      language,
      stars: stargazers_count,
    }),
  );
  try {
    sessionStorage.setItem(key, JSON.stringify({ time: Date.now(), rows }));
  } catch {
    /* Cache is optional. */
  }
  return rows;
}

export default function Activity({ prs }) {
  const box = useRef();
  const [repos, set] = useState(null);
  useEffect(() => {
    const ctrl = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      repositories(AbortSignal.any([ctrl.signal, AbortSignal.timeout(6500)]))
        .then(set)
        .catch(() => set([]));
    });
    observer.observe(box.current);
    return () => {
      observer.disconnect();
      ctrl.abort();
    };
  }, []);
  const latest = Math.max(
    ...prs.map((p) => Date.parse(p.date)).filter(Number.isFinite),
  );
  const dates = Array.from({ length: 28 }, (_, i) =>
    new Date(latest - (27 - i) * day).toISOString().slice(0, 10),
  );
  return (
    <div className="activity" ref={box}>
      <h3>Open-source activity</h3>
      <div className="calendar">
        {dates.map((date) => {
          const n = prs.filter((p) => p.date.slice(0, 10) === date).length;
          return (
            <i
              key={date}
              data-count={Math.min(n, 2)}
              title={date + " · " + n + " merged"}
            />
          );
        })}
      </div>
      <p>
        Featured merges · {dates[0]} – {dates.at(-1)}
      </p>
      {!repos ? (
        <p>Loading public repositories…</p>
      ) : repos.length ? (
        repos.map((r) => (
          <a
            key={r.name}
            href={
              "https://github.com/" + account + "/" + encodeURIComponent(r.name)
            }
          >
            {r.name} ↗{" "}
            <small>
              {r.language} · ★ {r.stars}
            </small>
          </a>
        ))
      ) : (
        <a href={"https://github.com/" + account + "?tab=repositories"}>
          See public repositories on GitHub ↗
        </a>
      )}
    </div>
  );
}
