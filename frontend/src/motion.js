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
      for (const { target: el, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(el);
        el.classList.remove("wait");
      }
    });
    all(
      ".rule,.gradesPlot,.shot,.mask,.ability,.model,.horizon,.bands",
    ).forEach((el) => {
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
          if (shot.querySelector(".handset"))
            shot.style.setProperty(
              "--pitch",
              Math.max(
                -7,
                Math.min(7, ((box.top - innerHeight * 0.2) / innerHeight) * 10),
              ) + "deg",
            );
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
      for (const band of all("[data-band]"))
        band.classList.toggle(
          "quiet",
          !!node.dataset.repo && band.dataset.band !== node.dataset.repo,
        );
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
const stage = $(".studio");
if (stage && "IntersectionObserver" in window) {
  const desktop = matchMedia("(min-width: 960px) and (pointer:fine)");
  const canvas = $(".studio canvas"),
    header = $("header");
  let visible = false,
    scene,
    pending = false,
    failed = false,
    raf = 0,
    last = 0,
    elapsed = 0,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    quality = 1,
    slow = 0;
  const eligible = () =>
    desktop.matches &&
    !still() &&
    !navigator.connection?.saveData &&
    (navigator.deviceMemory || 8) >= 4 &&
    (navigator.hardwareConcurrency || 8) >= 4;
  function resize() {
    if (scene)
      scene.size(
        Math.min(
          1350,
          Math.round(
            stage.clientWidth * Math.min(devicePixelRatio, 1.35) * quality,
          ),
        ),
      );
  }
  function release() {
    cancelAnimationFrame(raf);
    raf = 0;
    scene?.dispose();
    scene = null;
    canvas.hidden = true;
    stage.classList.remove("live");
  }
  function step(now) {
    raf = requestAnimationFrame(step);
    const gap = now - last;
    if (gap < 31) return;
    // Reduce fill rate after sustained slow frames. Very slow GPUs keep the
    // rendered still instead of competing with scrolling and input.
    if (last && gap > 60) slow += gap > 105 ? 2 : 1;
    else slow = Math.max(0, slow - 1);
    if (slow >= 10) {
      if (quality < 0.58) {
        failed = true;
        release();
        return;
      }
      quality *= 0.74;
      slow = 0;
      resize();
    }
    const dt = Math.min(60, gap) / 1000;
    last = now;
    elapsed += dt;
    const ease = 1 - Math.exp(-dt * 4);
    x += (tx - x) * ease;
    y += (ty - y) * ease;
    const t = Math.min(1, elapsed / 1.5);
    scene.draw(
      elapsed,
      x,
      y,
      Math.min(1, scrollY / innerHeight),
      t * t * (3 - 2 * t),
    );
    if (canvas.hidden) {
      canvas.hidden = false;
      stage.classList.add("live");
    }
  }
  async function sync() {
    if (!eligible()) {
      release();
      return;
    }
    if (document.hidden || !visible) {
      cancelAnimationFrame(raf);
      raf = 0;
      return;
    }
    if (scene) {
      if (!raf) {
        last = 0;
        slow = 0;
        raf = requestAnimationFrame(step);
      }
      return;
    }
    if (pending || failed) return;
    pending = true;
    try {
      const context = canvas.getContext("webgl2", {
        antialias: true,
        alpha: false,
        failIfMajorPerformanceCaveat: true,
      });
      if (!context) {
        failed = true;
        return;
      }
      const module = await import(canvas.dataset.module);
      if (!eligible() || !visible || document.hidden) return;
      scene = await module.atelier(canvas, context);
      resize();
      sync();
    } catch {
      failed = true;
      release();
    } finally {
      pending = false;
    }
  }
  canvas.addEventListener("webglcontextlost", () => {
    failed = true;
    release();
  });
  $(".hero").onpointermove = (e) => {
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = 1 - (e.clientY / innerHeight) * 2;
  };
  $(".hero").onpointerleave = () => {
    tx = ty = 0;
  };
  const eye = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const begin = () => eye.observe(stage);
  window.addEventListener(
    "load",
    () =>
      window.requestIdleCallback
        ? requestIdleCallback(begin, { timeout: 850 })
        : begin(),
    { once: true },
  );
  new IntersectionObserver(
    ([entry]) => header.classList.toggle("paper", !entry.isIntersecting),
    { rootMargin: "-68px 0px 0px" },
  ).observe($(".hero"));
  window.addEventListener("resize", resize);
  window.addEventListener("pagehide", release);
  window.addEventListener("pageshow", sync);
  document.addEventListener("visibilitychange", sync);
  desktop.addEventListener("change", sync);
  reduce.addEventListener("change", sync);
  pause.addEventListener("click", sync);
}
