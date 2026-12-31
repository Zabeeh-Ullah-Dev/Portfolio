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
if ($(".hero")) startChapters();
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
  $(".shuffle").onclick = () => {
    select(current + 1 + Math.floor(Math.random() * (cards.length - 1)));
    gallery.scrollIntoView({ block: "nearest" });
  };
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
if ($(".hero")) {
  const lab = $("#lab"),
    step = $("#step");
  function revealLab(e) {
    e.preventDefault();
    lab.showModal();
  }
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
  const cover = $(".cover");
  cover.addEventListener("pointermove", (e) => {
    if (still() || !fine.matches) return;
    cover.style.setProperty(
      "--offset",
      (e.clientX / innerWidth - 0.5) * 16 + "px",
    );
  });
  cover.addEventListener("pointerleave", () =>
    cover.style.removeProperty("--offset"),
  );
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
      [".hero", "#about", "#expertise", "#credentials"].some((sel) => {
        const b = $(sel).getBoundingClientRect();
        return b.top < 85 && b.bottom > 85;
      }),
    );
  };
  window.addEventListener("scroll", scroll, { passive: true });
  scroll();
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

const reel = $("#reel"),
  scrub = $("#scrub"),
  toggle = $("#filmPlay");
let playlist = [],
  playing = false,
  elapsed = 0,
  stamp = 0,
  frameId,
  active;
function showFrame() {
  const i = Math.min(playlist.length * 3 - 1, Math.floor(elapsed / 4));
  const movie = playlist[Math.floor(i / 3)],
    shot = movie.children[i % 3];
  if (shot !== active) {
    if (active) {
      active.hidden = true;
      active.parentElement.hidden = true;
    }
    movie.hidden = false;
    shot.hidden = false;
    active = shot;
    $("#filmName").textContent = shot
      .querySelector("img")
      .alt.replace(/ (mobile|desktop)$/, "");
    $("#filmLink").href = "/work/" + movie.dataset.movie + "/";
  }
  for (const animation of active.getAnimations({ subtree: true })) {
    animation.pause();
    animation.currentTime = (elapsed - i * 4) * 1000;
  }
  scrub.value = elapsed;
  $("#elapsed").textContent = Math.floor(elapsed) + "s";
}
function playback(on) {
  playing = on;
  toggle.textContent = on ? "Ⅱ" : elapsed >= Number(scrub.max) ? "↻" : "▶";
  toggle.setAttribute("aria-label", on ? "Pause reel" : "Play reel");
  cancelAnimationFrame(frameId);
  stamp = performance.now();
  if (on) frameId = requestAnimationFrame(advance);
}
function advance(now) {
  elapsed = Math.min(
    +scrub.max,
    elapsed + Math.max(0, Math.min(100, now - stamp)) / 1000,
  );
  stamp = now;
  showFrame();
  if (elapsed >= +scrub.max) playback(false);
  else frameId = requestAnimationFrame(advance);
}
for (const trigger of all("[data-film]"))
  trigger.onclick = () => {
    playlist = all("[data-movie]").filter(
      (m) =>
        trigger.dataset.film === "all" ||
        m.dataset.movie === trigger.dataset.film,
    );
    scrub.max = playlist.length * 12;
    elapsed = 0;
    reel.showModal();
    for (const movie of playlist)
      for (const img of movie.querySelectorAll("img")) img.loading = "eager";
    showFrame();
    playback(true);
  };
scrub.oninput = () => {
  elapsed = Number(scrub.value);
  showFrame();
};
toggle.onclick = () => {
  if (elapsed >= +scrub.max) elapsed = 0;
  playback(!playing);
};
reel.onclose = () => {
  playback(false);
  active.hidden = true;
  active.parentElement.hidden = true;
  active = null;
};
const dress = $("#styleMe");
if (dress) {
  const model = $(".model"),
    glasses = $(".glasses"),
    mobile = matchMedia("(max-width:899px)");
  function align() {
    glasses.setAttribute(
      "preserveAspectRatio",
      mobile.matches ? "xMidYMin meet" : "xMidYMax meet",
    );
  }
  align();
  mobile.addEventListener("change", align);
  dress.onclick = () => {
    const n = 1 - Number(model.dataset.look);
    dress.setAttribute("aria-pressed", String(Boolean(n)));
    dress.querySelector("span").textContent = n ? "Shades off" : "Shades on";
    model.dataset.look = n;
    $(".lookStatus").textContent = ["Original portrait", "Black sunglasses on"][
      n
    ];
    if (still()) return;
    for (let i = 0; i < 16; i++) {
      const bit = document.createElement("i");
      bit.style.cssText =
        "position:absolute;top:40%;left:50%;width:7px;height:11px;pointer-events:none;background:var(" +
        (i % 2 ? "--flash" : "--pop") +
        ")";
      dress.append(bit);
      const a = (i * Math.PI) / 8;
      bit.animate(
        [
          { transform: "scale(0)" },
          { opacity: 1, offset: 0.4 },
          {
            transform:
              "translate(" +
              Math.cos(a) * 110 +
              "px," +
              Math.sin(a) * 110 +
              "px) rotate(200deg)",
            opacity: 0,
          },
        ],
        { duration: 640, easing: "ease-out" },
      ).onfinish = () => bit.remove();
    }
  };
}
if ($("#searchPR")) {
  const historyRows = all(".history a");
  function filterPR() {
    const term = $("#searchPR").value.trim().toLowerCase(),
      repo = $("#repoFilter").value;
    let matches = 0;
    for (const row of historyRows) {
      row.hidden = Boolean(
        (repo && row.dataset.repository !== repo) ||
        !row.textContent.toLowerCase().includes(term),
      );
      if (!row.hidden) matches++;
    }
    $("#resultCount").textContent =
      matches === 0
        ? "No matches"
        : matches === 1
          ? "1 match"
          : matches + " matches";
    $(".history").scrollTop = 0;
  }
  $("#repoFilter").onchange = filterPR;
  $("#searchPR").oninput = filterPR;
  const keys = all("[data-tool]");
  keys.forEach(
    (key) =>
      (key.onclick = () => {
        keys.forEach((other) =>
          other.setAttribute("aria-pressed", String(key === other)),
        );
        const link = document.createElement("a");
        link.href = key.dataset.url;
        link.textContent = "View case study ↗";
        $(".tool-info").replaceChildren(
          key.dataset.skill + " · " + key.dataset.example + " ",
          link,
        );
      }),
  );
}
if ("IntersectionObserver" in window) {
  const reveals = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries)
      if (isIntersecting) {
        if (!still())
          target.animate(
            [
              { opacity: 0.15, transform: "translateY(28px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 680, easing: "cubic-bezier(.2,.8,.24,1)" },
          );
        reveals.unobserve(target);
      }
  });
  all(
    ".chapterBody>h2,.offers article,.caseNotes section,.change,.invitation,.portrait",
  ).forEach((el) => reveals.observe(el));
}

// Both arcade games are optional. Only best scores stay on this device.
function scoreboard(game) {
  const panel = $("." + game),
    score = panel.querySelector(".score"),
    feedback = panel.querySelector(".feedback"),
    reset = panel.querySelector(".reset");
  const key = "zu-best-" + game;
  let best = 0;
  try {
    best = Number(localStorage.getItem(key)) || 0;
  } catch {}
  panel.hidden = false;
  function update(count, moves, won) {
    if (won && (!best || moves < best)) {
      best = moves;
      try {
        localStorage.setItem(key, String(best));
      } catch {}
    }
    panel.classList.toggle("won", won);
    score.children[0].textContent = count;
    score.children[1].textContent =
      moves + (game === "pairs" ? " turn" : " move") + (moves === 1 ? "" : "s");
    score.children[2].textContent = "Best " + (best || "—");
    reset.textContent = won ? "Play again" : "Restart";
    if (won && !still())
      panel
        .querySelector(".playfield")
        .animate([{ scale: 1 }, { scale: 1.04 }, { scale: 1 }], {
          duration: 480,
        });
  }
  return { feedback, reset, update };
}
function memoryGame() {
  const { feedback, reset, update } = scoreboard("pairs");
  const deck = $(".deck"),
    tools = ["React", "Node.js", "MongoDB", "GitHub"].map((name) =>
      all("[data-tool]").find((k) => k.dataset.skill === name),
    );
  let turns, pairs, open, timer;
  function start() {
    clearTimeout(timer);
    deck.replaceChildren();
    turns = 0;
    pairs = 0;
    open = [];
    update("0/4 pairs", 0, false);
    feedback.textContent = "Pick a card to begin.";
    const cards = [...tools, ...tools];
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    cards.forEach((tool, i) => {
      const card = document.createElement("button"),
        name = tool.dataset.skill,
        label = "Card " + (i + 1);
      card.setAttribute("aria-label", label);
      card.dataset.pair = name;
      const face = document.createElement("span");
      if (tool.querySelector("svg"))
        face.append(tool.querySelector("svg").cloneNode(true));
      face.append(name);
      card.append(face);
      card.onclick = () => {
        if (open.length === 2 || card.classList.contains("flipped")) return;
        card.classList.add("flipped");
        card.setAttribute("aria-label", label + " " + name);
        open.push(card);
        if (open.length === 1) {
          feedback.textContent = name + " revealed. Find its partner.";
          return;
        }
        turns++;
        if (open[0].dataset.pair === name) {
          pairs++;
          open.forEach((c) => {
            c.classList.add("matched");
            c.setAttribute("aria-disabled", "true");
          });
          open = [];
          const link = document.createElement("a");
          link.href = tool.dataset.url;
          link.textContent = "See project ↗";
          feedback.replaceChildren(
            (pairs === 4 ? "All four pairs found! " : name + " matched! ") +
              tool.dataset.example +
              " ",
            link,
          );
        } else {
          feedback.textContent = "Different tools. Try another pair.";
          timer = setTimeout(() => {
            open.forEach((c) => {
              c.classList.remove("flipped");
              c.setAttribute(
                "aria-label",
                "Card " + (Array.from(deck.children).indexOf(c) + 1),
              );
            });
            open = [];
          }, 1050);
        }
        update(pairs + "/4 pairs", turns, pairs === 4);
      };
      deck.append(card);
    });
  }
  reset.onclick = start;
  start();
}
function mergeGame() {
  const { feedback, reset, update } = scoreboard("quest");
  const maze = $(".maze"),
    prs = all(".mergesGrid .change").slice(0, 3);
  const art = {
    bot: '<path fill="#fff" d="M11 1h2v4h6v3h3v10h-3v3h-3v-2H8v2H5v-3H2V8h3V5h6z"/><path fill="#132658" d="M6 9h12v7H6z"/><path fill="#7bdeff" d="M8 11h2v3H8zm6 0h2v3h-2z"/>',
    coin: '<path fill="#ff982b" d="M7 2h10v3h3v14h-3v3H7v-3H4V5h3z"/><path fill="#ffe057" d="M7 4h9v2h2v11h-2v2H7z"/><path fill="#fff9cf" d="M9 6h3v10H9z"/>',
    bug: '<path fill="#ff637b" d="M5 2h3v3h8V2h3v3h-2v2h3v3h3v3h-3v3h3v4h-3v-2H4v2H1v-4h3v-3H1v-3h3V7h3V5H5z"/><path fill="#170f3b" d="M7 10h3v4H7zm7 0h3v4h-3z"/>',
    flag: '<path fill="#fff" d="M5 2h2v18h4v2H2v-2h3z"/><path fill="#72f3ab" d="M7 3h8v2h7v10h-8v-2H7z"/>',
  };
  const cells = Array.from({ length: 35 }, () =>
    maze.appendChild(document.createElement("span")),
  );
  const blocked = [2, 9, 15, 19, 25, 32, 5, 29],
    dirs = { Left: -1, Right: 1, Up: -7, Down: 7 };
  let pos, remaining, moves, finished;
  function render() {
    cells.forEach((cell, i) => {
      const kind =
        i === pos
          ? "bot"
          : blocked.includes(i)
            ? "bug"
            : remaining.includes(i)
              ? "coin"
              : i === 6
                ? "flag"
                : "";
      cell.className = kind;
      cell.innerHTML = kind
        ? '<svg aria-hidden="true" viewBox="0 0 24 24">' + art[kind] + "</svg>"
        : "";
    });
    maze.setAttribute(
      "aria-label",
      "Arrow keys to move. Robot at row " +
        (1 + Math.floor(pos / 7)) +
        ", column " +
        (1 + (pos % 7)) +
        ". Commits at " +
        (remaining
          .map((i) => 1 + Math.floor(i / 7) + "/" + (1 + (i % 7)))
          .join(", ") || "none") +
        ". Flag at 1/7.",
    );
    update(3 - remaining.length + "/3 commits", moves, finished);
  }
  function start() {
    pos = 28;
    remaining = [0, 12, 34];
    moves = 0;
    finished = false;
    feedback.textContent =
      "Use arrows, WASD or tap a nearby tile. Each coin reveals a real PR.";
    render();
  }
  function move(delta) {
    if (finished) return;
    const next = pos + delta;
    if (
      next < 0 ||
      next > 34 ||
      Math.abs((next % 7) - (pos % 7)) +
        Math.abs(Math.floor(next / 7) - Math.floor(pos / 7)) !==
        1
    ) {
      feedback.textContent = "Move one tile up, down, left or right.";
      return;
    }
    if (blocked.includes(next)) {
      feedback.textContent = "Bug ahead! Take another route.";
      return;
    }
    pos = next;
    moves++;
    if (remaining.includes(pos)) {
      const pr = prs[3 - remaining.length],
        link = document.createElement("a");
      link.href = pr.href;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = pr.querySelector(".repo span").textContent + " ↗";
      remaining = remaining.filter((i) => i !== pos);
      feedback.replaceChildren(
        remaining.length
          ? "Commit collected! "
          : "All collected! Head to the flag. ",
        link,
      );
    } else if (pos === 6) {
      finished = remaining.length === 0;
      feedback.textContent = finished
        ? "Merged in " + moves + " moves! Try to beat your score."
        : "Collect all three commits before merging.";
    } else if (!feedback.querySelector("a"))
      feedback.textContent = remaining.length
        ? "Find the gold commits."
        : "Head to the green flag!";
    render();
  }
  maze.onclick = (e) => {
    const tile = e.target.closest("span");
    if (tile) move(cells.indexOf(tile) - pos);
  };
  $(".quest").addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const direction = e.key.startsWith("Arrow")
      ? e.key.slice(5)
      : { w: "Up", a: "Left", s: "Down", d: "Right" }[e.key.toLowerCase()];
    if (!Object.hasOwn(dirs, direction)) return;
    e.preventDefault();
    move(dirs[direction]);
  });
  all("[data-dir]").forEach(
    (btn) => (btn.onclick = () => move(dirs[btn.dataset.dir])),
  );
  reset.onclick = start;
  start();
}
if ($(".quest")) {
  mergeGame();
  memoryGame();
}
