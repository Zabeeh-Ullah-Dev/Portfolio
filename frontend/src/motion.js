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
  const cursor = $(".pointer");
  document.addEventListener("pointermove", (e) => {
    if (
      still() ||
      e.pointerType !== "mouse" ||
      e.target.closest("input,textarea,select")
    ) {
      cursor.classList.remove("active");
      return;
    }
    cursor.classList.add("active");
    cursor.style.transform =
      "translate(" + e.clientX + "px," + e.clientY + "px)";
  });
  document.addEventListener("pointerleave", () =>
    cursor.classList.remove("active"),
  );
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
  const marquee = $(".marquee");
  if (marquee && "IntersectionObserver" in window)
    new IntersectionObserver(([entry]) =>
      marquee.classList.toggle("inView", entry.isIntersecting),
    ).observe(marquee);
  if ($("time")) {
    const clock = () => {
      const formatted = new Date().toLocaleTimeString("en-US", {
        timeZone: "Asia/Karachi",
        hour: "2-digit",
        minute: "2-digit",
      });
      all("time").forEach((t) => (t.textContent = formatted));
    };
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
if (proof) startChapters();
const gallery = $(".showcase");
if (gallery) {
  const cards = all(".project"),
    selectors = all("[data-slide]");
  let current = 0;
  function select(index) {
    current = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      card.hidden = i !== current;
      selectors[i].setAttribute("aria-pressed", String(i === current));
    });
  }
  function fromHash() {
    const target = cards.findIndex((el) => "#" + el.id === location.hash);
    if (target >= 0) select(target);
  }
  select(0);
  fromHash();
  window.addEventListener("hashchange", fromHash);
  selectors.forEach((button, i) => (button.onclick = () => select(i)));
  all("[data-step]").forEach(
    (button) =>
      (button.onclick = () => select(current + Number(button.dataset.step))),
  );
  let start;
  gallery.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  gallery.addEventListener("touchend", (e) => {
    if (!start) return;
    const end = e.changedTouches[0],
      dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(55, Math.abs(end.clientY - start.clientY) * 2))
      select(current - Math.sign(dx));
    start = null;
  });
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
const stage = $("#scene");
if (stage) {
  const lab = $("#lab"),
    step = $("#step");
  function revealLab(e) {
    e.preventDefault();
    lab.showModal();
  }
  $('[data-id="lab"]').onclick = revealLab;
  $(".lablink").onclick = revealLab;
  let i = 0,
    total = 0;
  step.onclick = () => {
    const nums = [2, 4, 8, 16];
    if (i === 4) {
      i = total = 0;
      $("output").textContent = "sum = 0";
    } else {
      const n = nums[i++];
      $("output").textContent = total + " + " + n + " → sum = " + (total += n);
    }
    step.textContent = i === 4 ? "Reset" : "Next step";
  };
  $("#light").onclick = () => {
    const on = $("#studio").classList.toggle("warm");
    $("#light").setAttribute("aria-pressed", String(on));
    $(".fallback").src = on ? "/media/evening.webp" : "/media/desk.webp";
    stage.dispatchEvent(new CustomEvent("lighting", { detail: on }));
  };
  $("#tour").onclick = (e) => {
    const mode = stage.classList.toggle("reveal");
    e.currentTarget.setAttribute("aria-pressed", mode);
    if (mode && innerWidth < 900) stage.scrollIntoView({ block: "center" });
  };
  for (const btn of all("[data-tool]"))
    btn.onclick = () => {
      all("[data-tool]").forEach((b) =>
        b.setAttribute("aria-pressed", b === btn),
      );
      const name = btn.innerText.trim();
      const [description, project] = {
        React: [
          "In FixNear, changing the neighborhood updates the list of professionals.",
          2,
        ],
        JavaScript: ["CodeVerse runs JavaScript exercises in the browser.", 1],
        HTML: [
          "Semantic headings and links let readers navigate this portfolio by keyboard.",
        ],
        CSS: [
          "This keyboard uses layered shadows and transforms to show a key press.",
        ],
        Tailwind: [
          "Utility classes shape the responsive ExpenseSplit dashboard.",
          3,
        ],
        TypeScript: [
          "Typed data connects the study plan and quiz features in SlayYourDay.",
          0,
        ],
        "Node.js": [
          "Server-side JavaScript powers the study planner’s Express API.",
          0,
        ],
        "Express.js": [
          "CodeVerse keeps account services separate from local coding exercises.",
          1,
        ],
        "REST APIs": [
          "The study desk connects to its planner through an Express API.",
          0,
        ],
        "Socket.io": [
          "Socket events let a server send live updates to connected browsers.",
        ],
        MongoDB: [
          "SlayYourDay can save study data when a MongoDB connection is configured.",
          0,
        ],
        MySQL: [
          "Relational tables keep related information consistent across records.",
        ],
        Supabase: [
          "A hosted PostgreSQL database can support an application’s storage and authentication.",
        ],
        "C++": ["CodeVerse simulates C++ instructions step by step.", 1],
        PHP: [
          "Server-side scripts can process submitted forms and query a database.",
        ],
        Python: [
          "The automated browser tests for this portfolio use Playwright with Python.",
        ],
        Git: [
          "Branches let me isolate a fix and review its changes before merging.",
        ],
        GitHub: [
          "Explore the changes I’ve contributed to other developers’ repositories.",
          "#open-source",
        ],
        Vercel: ["The FixNear demo is published on Vercel.", 2],
        Netlify: [
          "This portfolio uses static pages and a Netlify function for contact requests.",
        ],
        "AI fundamentals": [
          "See my AI training and course certificates.",
          "#credentials",
        ],
        "Prompt engineering": [
          "My Google Prompting Essentials credential is in the gallery.",
          "#credentials",
        ],
        "Project management": [
          "View my Google Project Management credential.",
          "#credentials",
        ],
      }[name] || ["Explore my selected work.", "#work"];
      const output = $(".tool-info");
      output.replaceChildren(name + " · " + description + " ");
      if (project !== undefined) {
        const a = document.createElement("a");
        a.href =
          typeof project === "number" ? all(".shot")[project].href : project;
        a.textContent = "Explore ↗";
        output.append(a);
      }
    };
  const sections = all("main section[id]").filter((el) =>
    $('#nav a[href="/#' + el.id + '"]'),
  );
  const scroll = () => {
    const section = sections
      .filter((el) => el.getBoundingClientRect().top < innerHeight * 0.32)
      .at(-1);
    all("#nav a").forEach((a) =>
      a.classList.toggle(
        "active",
        !!section &&
          a.hash === "#" + section.id &&
          section.getBoundingClientRect().bottom > innerHeight * 0.32,
      ),
    );
    $("header").classList.toggle(
      "pale",
      ["#about", "#expertise", "#credentials"].some((sel) => {
        const b = $(sel).getBoundingClientRect();
        return b.top < 85 && b.bottom > 85;
      }),
    );
  };
  window.addEventListener("scroll", scroll, { passive: true });
  scroll();
  const studio = $("#studio");
  $("#studioOpen").onclick = () => {
    studio.showModal();
    if (
      !still() &&
      !navigator.connection?.saveData &&
      "WebGL2RenderingContext" in window
    )
      import("/desk.js").catch(() => stage.classList.add("static"));
  };
  for (const pin of all(".pin"))
    pin.addEventListener("click", () => studio.close(), true);
}
for (const img of all(".case .cover,.built img")) {
  const show = () => {
    const dlg = $("#zoom");
    dlg.querySelector("img").src = img.src;
    dlg.querySelector("img").alt = img.alt;
    dlg.showModal();
  };
  img.tabIndex = 0;
  img.role = "button";
  img.onclick = show;
  img.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      show();
    }
  };
}
for (const d of all("dialog"))
  d.onclick = (e) => {
    if (e.target === d) d.close();
  };
if ($(".portrait"))
  new IntersectionObserver(
    ([e]) => {
      if (e.intersectionRatio > 0.55) {
        e.target.classList.add("color");
      }
    },
    { threshold: 0.56 },
  ).observe($(".portrait"));
