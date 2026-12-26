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
    $(".magnet")?.style.removeProperty("transform");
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
if (!still() && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target: el, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(el);
      el.classList.remove("wait");
      if (el.hasAttribute("data-count") && !still()) {
        const value = el.textContent,
          start = performance.now();
        el.style.minWidth = el.offsetWidth + "px";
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
  all(".rule,.chart,.shot,[data-count]").forEach((el) => {
    el.classList.add("wait");
    observer.observe(el);
  });
}
if (fine.matches) {
  const cursor = $(".pointer"),
    magnet = $(".magnet");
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
  if (magnet) {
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
const ticker = $(".ticker");
if (ticker) {
  const items = all(".ticker a");
  let current = 0;
  setInterval(() => {
    if (
      still() ||
      document.hidden ||
      ticker.matches(":hover,:focus-within") ||
      ticker.getBoundingClientRect().bottom < 0
    )
      return;
    items[current].hidden = true;
    current = (current + 1) % items.length;
    items[current].hidden = false;
  }, 4500);
  const clock = () => {
    $("time").textContent = new Date().toLocaleTimeString("en-US", {
      timeZone: "Asia/Karachi",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  clock();
  setInterval(clock, 15000);
}
const rail = $(".rail");
if (rail) {
  const cards = all(".project"),
    prev = $("#prev"),
    next = $("#next");
  let stops = [],
    active = 0;
  function update() {
    const max = rail.scrollWidth - rail.clientWidth;
    const x = Math.min(Math.max(0, rail.scrollLeft), max);
    active = stops.reduce(
      (best, v, i) => (Math.abs(v - x) < Math.abs(stops[best] - x) ? i : best),
      0,
    );
    const visible = cards.flatMap((card, i) => {
      const offset = card.offsetLeft - cards[0].offsetLeft - x;
      return offset + card.offsetWidth > card.offsetWidth * 0.51 &&
        offset < rail.clientWidth - card.offsetWidth * 0.51
        ? [String(i + 1).padStart(2, "0")]
        : [];
    });
    const pos =
      (visible.length > 1
        ? visible[0] + "–" + visible.at(-1)
        : visible[0] || String(active + 1).padStart(2, "0")) +
      " / " +
      String(cards.length).padStart(2, "0");
    if ($("#position").textContent !== pos) $("#position").textContent = pos;
    $(".track div").style.width =
      (100 * (x + rail.clientWidth)) / rail.scrollWidth + "%";
    prev.disabled = x < 2;
    next.disabled = x >= max - 2;
  }
  function resize() {
    stops = [
      ...new Set(
        cards.map((el) =>
          Math.min(
            el.offsetLeft - cards[0].offsetLeft,
            rail.scrollWidth - rail.clientWidth,
          ),
        ),
      ),
    ];
    update();
  }
  new ResizeObserver(resize).observe(rail);
  resize();
  rail.onscroll = update;
  function go(index) {
    rail.scrollTo({
      left: stops[Math.max(0, Math.min(index, stops.length - 1))],
      behavior: still() ? "instant" : "smooth",
    });
  }
  prev.onclick = () => go(active - 1);
  next.onclick = () => go(active + 1);
  rail.onkeydown = (e) => {
    const index = {
      ArrowLeft: active - 1,
      ArrowRight: active + 1,
      Home: 0,
      End: stops.length - 1,
    }[e.key];
    if (typeof index === "number") {
      e.preventDefault();
      rail.focus({ preventScroll: true });
      go(index);
    }
  };
}
for (const button of all("[data-index]"))
  button.onclick = () => {
    const dialog = button.parentElement.querySelector("dialog"),
      img = dialog.querySelector("img");
    img.src = img.dataset.src;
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
