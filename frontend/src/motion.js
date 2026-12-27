const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement,
  reduce = matchMedia("(prefers-reduced-motion:reduce)"),
  fine = matchMedia("(pointer:fine)");
const pause = $("#pause"),
  menu = $("#menu"),
  nav = $("nav");
root.classList.add("js");
function still() {
  return reduce.matches || root.classList.contains("paused");
}
function motion(paused) {
  root.classList.toggle("paused", paused);
  pause.setAttribute("aria-pressed", String(paused));
  pause.querySelector("span").textContent = paused
    ? "Resume motion"
    : "Pause motion";
  if (still()) {
    all(".wait").forEach((el) => el.classList.remove("wait"));
    all(".magnet,.offers .btn").forEach((el) =>
      el.style.removeProperty("transform"),
    );
  }
}
try {
  motion(localStorage.motion === "paused");
} catch {}
pause.onclick = () => {
  motion(!root.classList.contains("paused"));
  try {
    localStorage.motion = still() ? "paused" : "play";
  } catch {}
};
reduce.onchange = () => motion(root.classList.contains("paused"));
function expand(open) {
  nav.classList.toggle("show", open);
  menu.setAttribute("aria-expanded", String(open));
  if (open) nav.querySelector("a").focus();
}
menu.onclick = () => expand(!nav.classList.contains("show"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("show")) {
    expand(false);
    menu.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) expand(false);
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) expand(false);
});
let notice;
for (const btn of all("[data-copy]"))
  btn.onclick = async () => {
    const email = btn.previousElementSibling.textContent;
    try {
      await navigator.clipboard.writeText(email);
      $("#notice").textContent = "Email copied";
      btn.classList.add("done");
      setTimeout(() => btn.classList.remove("done"), 1800);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(btn.previousElementSibling);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      $("#notice").textContent = "Email selected. Copy to clipboard.";
    }
    clearTimeout(notice);
    notice = setTimeout(() => ($("#notice").textContent = ""), 2400);
  };
if (fine.matches) {
  for (const magnet of all(".magnet,.offers .btn")) {
    magnet.onpointermove = (e) => {
      if (!still()) {
        const b = magnet.getBoundingClientRect();
        magnet.style.transform =
          "translate(" +
          (e.clientX - b.x - b.width / 2) * 0.09 +
          "px," +
          (e.clientY - b.y - b.height / 2) * 0.15 +
          "px)";
      }
    };
    magnet.onpointerleave = () => (magnet.style.transform = "");
  }
}
// Only allocate observers for the long-form sections as readers approach them.
let started = false;
function startChapters() {
  if (started) return;
  started = true;
  if (!still() && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const {
        target: el,
        isIntersecting,
        boundingClientRect,
      } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(el);
        el.classList.remove("wait");
        if (el.hasAttribute("data-count") && !still()) {
          const value = el.textContent,
            start = performance.now();
          el.style.minWidth = boundingClientRect.width + "px";
          function count(t) {
            const n = Math.max(0, Math.min(1, (t - start) / 880));
            if (n >= 1 || still()) {
              el.textContent = value;
              el.style.minWidth = "";
              return;
            }
            const text = (+value * (1 - (1 - n) ** 3)).toFixed(
              value.includes(".") ? 2 : 0,
            );
            if (text !== el.textContent) el.textContent = text;
            setTimeout(() => requestAnimationFrame(count), 55);
          }
          requestAnimationFrame(count);
        }
      }
    });
    all(".rule,.gradesPlot,.shot,.mask,.ability,[data-count]").forEach((el) => {
      el.classList.add("wait");
      observer.observe(el);
    });
  }
  if ($("time")) {
    const clock = () => {
      const formatted = new Date().toLocaleTimeString("en-US", {
        timeZone: "Asia/Karachi",
        hour: "2-digit",
        minute: "2-digit",
      });
      all("time").forEach((t) => (t.textContent = formatted));
    };
    if (!("IntersectionObserver" in window)) {
      clock();
      setInterval(clock, 15000);
      return;
    }
    const clocks = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          clock();
          setInterval(clock, 15000);
          clocks.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    all("time").forEach((t) => clocks.observe(t.parentElement));
  }
}
const proof = $(".strip");
if (proof) {
  if ("IntersectionObserver" in window && !location.hash) {
    const upcoming = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          upcoming.disconnect();
          startChapters();
        }
      },
      { rootMargin: "0px 0px 120px" },
    );
    upcoming.observe(proof);
    window.addEventListener(
      "scroll",
      () => {
        upcoming.disconnect();
        startChapters();
      },
      { once: true, passive: true },
    );
  } else startChapters();
}
const gallery = $(".showcase");
if (gallery) {
  const ruler = $(".ruler span"),
    shots = all(".shot");
  let pending = false;
  function update() {
    pending = false;
    const rect = gallery.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    const y = Math.min(
      1,
      Math.max(0, (innerHeight * 0.6 - rect.top) / rect.height),
    );
    ruler.style.transform = "scaleY(" + y + ")";
    if (!still())
      for (const shot of shots) {
        const box = shot.getBoundingClientRect();
        if (box.bottom >= 0 && box.top <= innerHeight) {
          shot.style.setProperty(
            "--shift",
            ((box.top + box.height / 2 - innerHeight / 2) /
              (innerHeight + box.height)) *
              -10 +
              "%",
          );
        }
      }
  }
  function queue() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  if (location.hash) queue();
}
for (const button of all("[data-index]"))
  button.onclick = () => {
    const dialog = $("#certificate"),
      image = dialog.querySelector("img"),
      verify = dialog.querySelector("a"),
      link = button.parentElement.querySelector("a");
    image.src = button.dataset.src;
    image.alt =
      button.querySelector("span").textContent + " — " + button.dataset.issuer;
    dialog.setAttribute("aria-label", image.alt);
    verify.hidden = !link;
    if (link) verify.href = link.href;
    dialog.showModal();
  };
const form = $("#inquiry");
if (form) {
  const choices = form.elements.type;
  function change() {
    const hide = choices.value === "Internship";
    $("#freelance").hidden = hide;
    all("#freelance select").forEach((e) => (e.disabled = hide));
  }
  form.onchange = change;
  change();
  form.elements.message.oninput = (e) =>
    ($("#length").textContent = e.target.value.length + " / 3000");
  for (const a of all("[data-service]"))
    a.onclick = () => {
      choices.value = "Freelance project";
      change();
      form.elements.service.value = a.dataset.service;
    };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button"),
      msg = form.querySelector("[role=status]");
    if (btn.disabled) return;
    const data = Object.fromEntries(new FormData(form));
    if (data.message.trim().length < 15 || data.name.trim().length < 2) {
      msg.textContent =
        "Please enter a name and at least 15 characters about your inquiry.";
      return;
    }
    btn.disabled = true;
    msg.textContent = "Sending…";
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(18000),
      });
      if (response.status !== 201 || !(await response.json()).saved)
        throw Error();
      form.reset();
      change();
      $("#length").textContent = "0 / 3000";
      msg.textContent = "Thank you. Your message has been received.";
    } catch {
      msg.textContent =
        "Delivery could not be confirmed. Please email me directly using the link above.";
    } finally {
      btn.disabled = false;
    }
  };
}

// Every repository filter has a matching static link list.
const map = $(".map");
if (map) {
  map.hidden = false;
  for (const node of all("[data-repo]"))
    node.onclick = () => {
      for (const button of all("[data-repo]"))
        button.setAttribute("aria-pressed", button === node);
      for (const item of all("[data-source]"))
        item.hidden =
          !!node.dataset.repo && item.dataset.source !== node.dataset.repo;
    };
}
if ("IntersectionObserver" in window) {
  const sections = all("nav a")
    .map((a) => $(a.hash))
    .filter(Boolean);
  const active = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting)
          for (const link of all("nav a")) {
            if (link.hash === "#" + entry.target.id)
              link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          }
    },
    { rootMargin: "-15% 0px -48% 0px" },
  );
  sections.forEach((section) => active.observe(section));
  const reveal = new IntersectionObserver((entries) => {
    for (const e of entries)
      if (e.isIntersecting) {
        e.target.classList.add("arrive");
        reveal.unobserve(e.target);
      }
  });
  all(".strip,.invitationHeadline").forEach((e) => reveal.observe(e));
}
const portrait = $(".portrait img");
if (portrait && fine.matches) {
  let queued = false;
  window.addEventListener(
    "scroll",
    () => {
      if (queued || still()) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const r = portrait.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight)
          portrait.style.setProperty(
            "--drift",
            Math.round(Math.sin(scrollY / 380) * 6) + "px",
          );
      });
    },
    { passive: true },
  );
  for (const shot of all(".shot")) {
    shot.onpointermove = (e) => {
      if (still()) return;
      const r = shot.getBoundingClientRect();
      shot.style.setProperty(
        "--tilt",
        ((e.clientX - r.left) / r.width - 0.5) * 9 + "deg",
      );
    };
    shot.onpointerleave = () => shot.style.removeProperty("--tilt");
  }
}
const plate = $(".plate");
if (plate) setupEngine();
function setupEngine() {
  const canvas = $(".plate canvas"),
    image = $("#still"),
    button = $("#explode");
  let exploded = false,
    visible = false,
    model,
    frame = 0,
    loading = false,
    x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    spread = 1,
    last = 0,
    time = 0;
  const desktop = matchMedia("(min-width: 960px) and (pointer:fine)");
  const allowed = () =>
    desktop.matches &&
    !still() &&
    !navigator.connection?.saveData &&
    (navigator.deviceMemory || 8) >= 4 &&
    (navigator.hardwareConcurrency || 8) >= 4;
  button.hidden = false;
  button.onclick = () => {
    exploded = !exploded;
    button.setAttribute("aria-pressed", exploded);
    button.querySelector("span").textContent = exploded
      ? "Assemble"
      : "Exploded view";
    if (canvas.hidden) fallback();
  };
  function fallback() {
    canvas.hidden = true;
    image.src = exploded ? "/expanded.webp" : "/assembled.webp";
    image.style.visibility = "";
  }
  function resize() {
    model?.size(
      Math.min(
        1150,
        Math.round(plate.clientWidth * Math.min(devicePixelRatio, 1.45)),
      ),
    );
  }
  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now - last < 32) return;
    const dt = Math.min(64, now - last) / 1000;
    last = now;
    time += dt;
    const a = 1 - Math.exp(-dt * 5);
    x += (targetX - x) * a;
    y += (targetY - y) * a;
    spread += ((exploded ? 1 : 0) - spread) * a;
    model.draw(time, x, y, spread, Math.min(1, scrollY / innerHeight));
    if (canvas.hidden) {
      canvas.hidden = false;
      image.style.visibility = "hidden";
    }
  }
  async function sync() {
    if (!allowed() || !visible || document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!allowed()) fallback();
      return;
    }
    if (model) {
      if (!frame) frame = requestAnimationFrame(animate);
      return;
    }
    if (loading) return;
    loading = true;
    try {
      if (
        !canvas.getContext("webgl2", {
          alpha: true,
          antialias: true,
          failIfMajorPerformanceCaveat: true,
        })
      )
        return;
      const module = await import(canvas.dataset.module);
      if (!allowed() || !visible || document.hidden) {
        loading = false;
        return;
      }
      model = module.engine(canvas);
      resize();
      sync();
    } catch {
      fallback();
    }
  }
  canvas.addEventListener("webglcontextlost", () => {
    cancelAnimationFrame(frame);
    frame = 0;
    model = null;
    fallback();
  });
  plate.onpointermove = (e) => {
    const r = plate.getBoundingClientRect();
    targetX = ((e.clientX - r.left) / r.width) * 2 - 1;
    targetY = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  plate.onpointerleave = () => {
    targetX = targetY = 0;
  };
  if (!("IntersectionObserver" in window)) return;
  const begin = () =>
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(plate);
  window.addEventListener(
    "load",
    () => (window.requestIdleCallback ? requestIdleCallback(begin) : begin()),
    { once: true },
  );
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", sync);
  desktop.addEventListener("change", sync);
  reduce.addEventListener("change", sync);
  pause.addEventListener("click", sync);
}
