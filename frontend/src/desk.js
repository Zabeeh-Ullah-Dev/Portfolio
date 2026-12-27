import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const stage = document.querySelector("#scene"),
  pins = [...stage.querySelectorAll(".pin")];
const warm = location.search.includes("evening"),
  pi = Math.PI;
const gl = new T.WebGLRenderer({
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: false,
});
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(33, 1, 0.05, 100);
const context = gl.getContext();
const debug = context.getExtension("WEBGL_debug_renderer_info");
const software =
  debug &&
  /swiftshader|llvmpipe/i.test(
    context.getParameter(debug.UNMASKED_RENDERER_WEBGL),
  );
gl.setPixelRatio(software ? 0.72 : Math.min(devicePixelRatio, 1.6));
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFShadowMap;
gl.shadowMap.autoUpdate = false;
gl.shadowMap.needsUpdate = true;
const pm = new T.PMREMGenerator(gl),
  env = new RoomEnvironment();
scene.environment = pm.fromScene(env, 0.04).texture;
scene.environmentIntensity = 0.45;
env.dispose();
pm.dispose();
const mat = (color, metalness = 0.15, roughness = 0.42) =>
  new T.MeshStandardMaterial({ color, metalness, roughness });
const dark = mat(0x151721),
  edge = mat(0x606675, 0.84, 0.27),
  black = mat(0x07080b),
  silver = mat(0xcdceda, 0.86, 0.23),
  blue = mat(0x123cf0),
  milk = mat(0xe1e1ed);
const flat = (color) => new T.MeshBasicMaterial({ color });
const light = flat(0xfff7e1),
  neon = flat(warm ? 0xff8833 : 0x337aff);
function add(p, m, x, y, z) {
  p.add(m);
  m.position.set(x, y, z);
  return m;
}
function mesh(p, g, m, x, y, z) {
  const o = add(p, new T.Mesh(g, m), x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
const group = (p, ...xyz) => add(p, new T.Group(), ...xyz);
const box = (p, m, x, y, z, w, h, d, r = 0.03) =>
  mesh(p, new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z);
const cyl = (p, m, x, y, z, r, h, b = r) =>
  mesh(p, new T.CylinderGeometry(r, b, h, 40), m, x, y, z);
const arc = (p, m, x, y, z, r, t, a = 2 * pi) =>
  mesh(p, new T.TorusGeometry(r, t, 12, 56, a), m, x, y, z);
function lamp(color, power, x, y, z) {
  return add(scene, new T.PointLight(color, power, 10), x, y, z);
}
const key = add(
  scene,
  new T.DirectionalLight(warm ? 0xffbe82 : 0xd2e2ff, 2.1),
  -3,
  7,
  5,
);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.normalBias = 0.009;
const backlight = lamp(warm ? 0xff640a : 0x144bff, 48, -2, 2, -2.1);
const side = lamp(warm ? 0xfc7744 : 0x185aff, 34, 3, 1, -1.6);
const glow = lamp(warm ? 0xffb355 : 0x628aff, 6, 0, 1.25, -0.28);
lamp(0xffdb94, 7, 2.85, 2.15, 0);
const svgText = await (await fetch("/zu.svg")).text();
const logo = new Image();
logo.src =
  "data:image/svg+xml," +
  encodeURIComponent(
    svgText
      .replaceAll("#00746B", "#ffffff")
      .replace("<svg ", '<svg width="900" height="528" '),
  );
await logo.decode();
function texture(paint, w = 1400, h = 720) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return new T.MeshBasicMaterial({ map: t });
}
function monitor(p, m, w, h, z) {
  const o = mesh(p, new T.PlaneGeometry(w, h), m, 0, 0, z);
  o.castShadow = o.receiveShadow = false;
  return o;
}
const face = texture((c, w, h) => {
  c.fillStyle = "#030717";
  c.fillRect(0, 0, w, h);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 190; i++) {
      c.beginPath();
      const a = i / 190;
      c.moveTo(-20, h * (0.53 + a * 0.63 - j * 0.23));
      c.bezierCurveTo(
        520,
        60 + 850 * a - 110 * j,
        740,
        1200 - 1100 * a,
        1440,
        80 + 610 * a - 145 * j,
      );
      c.lineWidth = 2.8;
      c.strokeStyle =
        "hsla(" +
        (warm ? 20 + a * 15 : 228 - a * 22) +
        ",100%," +
        (18 + 50 * a * a) +
        "%," +
        (0.34 + j * 0.105) +
        ")";
      c.stroke();
    }
  if (warm) {
    c.font = "bold 80px sans-serif";
    c.fillStyle = "white";
    c.textAlign = "center";
    c.fillText("LET’S BUILD SOMETHING.", 700, 390);
  } else c.drawImage(logo, 443, 207, 514, 302);
});
const desk = group(scene, 0, 0, 0);
box(desk, dark, 0, -0.145, 0, 8.3, 0.29, 4.35, 0.14);
box(desk, edge, 0, -0.28, 0, 8.24, 0.07, 4.29);
box(desk, neon, 0, -0.31, 0, 8.16, 0.025, 4.22);
box(desk, black, 0, -0.39, 0, 8, 0.15, 4.05, 0.08);
box(desk, black, 0.24, 0.01, 0.92, 3.82, 0.035, 1.93, 0.02);
box(desk, edge, 0.1, 0.057, -1, 1.36, 0.11, 1.1);
box(desk, silver, 0.1, 0.71, -1.35, 0.45, 1.32, 0.17);
const screen = group(desk, 0.1, 1.86, -1.08);
box(screen, edge, 0, 0, -0.05, 4.45, 2.42, 0.17, 0.08);
box(screen, black, 0, 0, 0.036, 4.44, 2.4, 0.037);
monitor(screen, face, 4.33, 2.28, 0.058);
const first = new T.TextureLoader().load(
  "/workshots/slayyourday.webp",
  requestRender,
);
function requestRender() {
  request();
}
first.colorSpace = T.SRGBColorSpace;
const slide = monitor(
  screen,
  new T.MeshBasicMaterial({ map: first, transparent: true, opacity: 0 }),
  4.33,
  2.28,
  0.061,
);
box(screen, neon, 2.09, -1.165, 0.06, 0.07, 0.015, 0.01);
const laptop = group(desk, -2.64, 0, 0.22);
laptop.rotation.y = 0.47;
box(laptop, silver, 0, 0.08, 0, 1.94, 0.12, 1.32);
box(laptop, edge, 0, 0.142, 0.397, 0.7, 0.01, 0.41);
const lid = group(laptop, 0, 0.76, -0.733);
lid.rotation.x = -0.18;
box(lid, edge, 0, 0, 0, 1.96, 1.31, 0.08);
box(lid, black, 0, 0, 0.041, 1.94, 1.29, 0.013);
const code = texture(
  (c, w, h) => {
    c.fillStyle = "#060918";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#161c36";
    c.fillRect(0, 0, 175, h);
    c.fillRect(0, 0, w, 55);
    const lines = [
      'import { useState } from "react"',
      "",
      "export function Studio() {",
      "   const [work, setWork] = useState(0)",
      "   return (",
      '     <section className="studio">',
      "       <Project index={work} />",
      "       <button onClick={() =>",
      "         setWork((work + 1) % 5)",
      "       }>Next project</button>",
      "     </section>",
      "   )",
      "}",
    ];
    c.font = "25px monospace";
    c.fillStyle = "white";
    c.fillText("Studio.jsx", 205, 38);
    lines.forEach((t, i) => {
      c.fillStyle = ["#73beff", "#fff", "#c198ff", "#76efdb"][i % 4];
      c.fillText(t, 224, 116 + i * 40);
      c.fillStyle = "#728aba";
      c.fillText(i + 1, 182, 116 + i * 40);
    });
    ["src", "  index.js", "  UI", "  assets", "  lib", "  scripts"].forEach(
      (t, i) => c.fillText(t, 16, 120 + i * 38),
    );
  },
  960,
  620,
);
monitor(lid, code, 1.85, 1.18, 0.05);
function keys(p, w, d, y, caps) {
  const batches = new Map();
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 14; j++) {
      if (i === 4 && j > 3 && j < 10) continue;
      const sp = i === 4 && j === 3;
      const g = new RoundedBoxGeometry(
        w * (sp ? 6.88 : 0.89),
        caps ? 0.074 : 0.018,
        d * 0.87,
        1,
        0.014,
      );
      const x = (j - 6.5 + (sp ? 3 : 0)) * w,
        z = (i - 2) * d;
      g.translate(x, y, z);
      const m = !caps
        ? black
        : (i === 0 && j === 0) || j === 13 || sp
          ? blue
          : j < 2 || i === 0
            ? edge
            : milk;
      if (!batches.has(m)) batches.set(m, []);
      batches.get(m).push(g);
    }
  for (const [m, gs] of batches) mesh(p, mergeGeometries(gs), m, 0, 0, 0);
}
keys(group(laptop, 0, 0, -0.21), 0.129, 0.135, 0.151, false);
const kb = group(desk, 0.015, 0, 1.02);
box(kb, edge, 0, 0.105, 0, 2.5, 0.14, 1, 0.055);
box(kb, black, 0, 0.167, 0, 2.46, 0.035, 0.96);
keys(kb, 0.17, 0.176, 0.21, true);
const mouse = mesh(
  desk,
  new T.SphereGeometry(1, 32, 24),
  milk,
  1.67,
  0.077,
  1.02,
);
mouse.scale.set(0.23, 0.156, 0.37);
box(desk, black, 1.67, 0.223, 0.925, 0.046, 0.038, 0.12);
const phone = group(desk, -2.29, 0, 1.56);
phone.rotation.y = 0.32;
box(phone, silver, 0, 0.064, 0, 0.52, 0.096, 0.946, 0.05);
box(phone, black, 0, 0.108, 0, 0.49, 0.02, 0.92);
const ph = monitor(phone, face, 0.44, 0.83, 0.001);
ph.position.y = 0.122;
ph.rotation.x = -pi / 2;
const note = group(desk, 3.08, 0, 1.32);
note.rotation.y = -0.26;
box(note, blue, 0, 0.098, 0, 1.26, 0.18, 1.36);
box(note, milk, 0, 0.105, 0, 1.255, 0.11, 1.365);
box(note, dark, 0.31, 0.205, 0, 0.056, 0.05, 1.36);
cyl(note, silver, -0.38, 0.235, 0, 0.035, 1.2).rotation.x = pi / 2;
const cup = group(desk, 3.46, 0, 0.05);
cyl(cup, milk, 0, 0.28, 0, 0.285, 0.56, 0.225);
cyl(cup, flat(0x281609), 0, 0.564, 0, 0.254, 0.01);
arc(cup, milk, 0.286, 0.32, 0, 0.136, 0.035);
const lightStand = group(desk, 3.45, 0, -1.34);
cyl(lightStand, edge, 0, 0.06, 0, 0.42, 0.12);
cyl(lightStand, edge, 0, 1.38, 0, 0.046, 2.75);
cyl(lightStand, silver, -0.29, 2.74, 0, 0.04, 0.66).rotation.z = pi / 2;
const hood = group(lightStand, -0.655, 2.57, 0);
hood.rotation.z = -0.39;
cyl(hood, dark, 0, 0, 0, 0.182, 0.51, 0.41);
cyl(hood, light, 0, -0.26, 0, 0.394, 0.03);
const headphone = group(desk, -3.37, 0, -1.31);
headphone.rotation.y = 0.42;
cyl(headphone, edge, 0, 0.045, 0, 0.365, 0.09);
cyl(headphone, silver, 0, 0.794, 0, 0.04, 1.5);
arc(headphone, black, 0, 1.1, 0, 0.49, 0.094, pi);
arc(headphone, silver, 0, 1.1, 0, 0.55, 0.035, pi);
for (const i of [-1, 1]) {
  box(headphone, edge, i * 0.49, 1, 0, 0.096, 0.41, 0.137);
  cyl(headphone, edge, i * 0.49, 0.76, 0, 0.295, 0.18).rotation.z = pi / 2;
  cyl(headphone, black, i * 0.34, 0.76, 0, 0.285, 0.13).rotation.z = pi / 2;
}
const emblem = group(desk, 2.56, 0.13, -0.085);
box(desk, edge, 2.56, 0.065, -0.085, 1.32, 0.13, 0.42);
const paths = new SVGLoader().parse(svgText).paths;
paths.forEach((p, i) => {
  const g = new T.ExtrudeGeometry(p.toShapes(), {
    depth: 110,
    bevelEnabled: true,
    bevelSize: 6,
    bevelThickness: 7,
    bevelSegments: 2,
  });
  g.translate(-855, -810, -55 + i * 2);
  g.scale(0.00097, -0.00097, 0.00097);
  mesh(emblem, g, silver, 0, 0, 0);
});
const anchors = [screen, lid, kb, emblem, note, phone];
const center = new T.Vector3(0, 1.1, 0);
let tx = 0,
  ty = 0,
  x = 0,
  y = 0,
  q = 0,
  target = 0,
  visible = false,
  raf;
const still = () =>
  matchMedia("(prefers-reduced-motion:reduce)").matches ||
  document.documentElement.classList.contains("paused");
function draw() {
  const z = q * q;
  slide.material.opacity = Math.max(0, Math.min(1, (q - 0.3) * 1.7));
  stage.style.setProperty("--move", z);

  cam.position.set(
    (4.75 + x) * (1 - z),
    (5.6 + y) * (1 - z) + 1.86 * z,
    10.65 - 7.45 * z,
  );
  center.set(0.1 * z, 1.08 + 0.78 * z, -1.08 * z);
  cam.lookAt(center);
  cam.updateMatrixWorld();
  emblem.rotation.y = -0.18 + x * 0.24;
  gl.render(scene, cam);
  anchors.forEach((a, i) => {
    const v = a
      .localToWorld(
        new T.Vector3(0, [0.76, 0.32, 0.26, 0.58, 0.24, 0.19][i], 0),
      )
      .project(cam);
    pins[i].style.left = (v.x + 1) * 50 + "%";
    pins[i].style.top = (1 - v.y) * 50 + "%";
  });
  stage.classList.toggle("zoomed", q > 0.31);
}
function tick() {
  raf = 0;
  if (!visible || document.hidden) return;
  if (still()) {
    x = y = q = 0;
    draw();
    return;
  }
  const delta = software ? 1 : 0.16;
  x += (tx - x) * delta;
  y += (ty - y) * delta;
  q += (target - q) * (software ? 1 : 0.28);
  draw();
  if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(target - q) > 0.002)
    request();
}
function request() {
  if (!raf && visible) raf = requestAnimationFrame(tick);
}
function resize() {
  const w = stage.clientWidth,
    h = stage.clientHeight;
  if (!w || !h) return;
  cam.aspect = w / h;
  cam.fov = (2 * Math.atan(4.96 / cam.aspect / 12) * 180) / pi;
  cam.updateProjectionMatrix();
  gl.setSize(w, h);
  draw();
}
resize();
stage.prepend(gl.domElement);
stage.classList.add("ready");
gl.domElement.addEventListener("webglcontextlost", () =>
  stage.classList.remove("ready"),
);
new ResizeObserver(resize).observe(stage);
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  request();
}).observe(stage);
new MutationObserver(request).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["class"],
});
document.addEventListener("visibilitychange", request);
window.addEventListener("pointermove", (e) => {
  if (
    !still() &&
    visible &&
    e.pointerType === "mouse" &&
    !e.target.closest(".pin,#tour")
  ) {
    tx = (e.clientX / innerWidth - 0.5) * 2;
    ty = (e.clientY / innerHeight - 0.5) * 1.5;
    request();
  }
});
window.addEventListener(
  "scroll",
  () => {
    if (still()) return;
    target = 0;
    request();
  },
  { passive: true },
);
function changeLighting(on) {
  backlight.color.setHex(on ? 0xff640a : 0x144bff);
  side.color.setHex(on ? 0xfc7744 : 0x185aff);
  glow.color.setHex(on ? 0xffb355 : 0x628aff);
  key.color.setHex(on ? 0xffbe82 : 0xd2e2ff);
  neon.color.setHex(on ? 0xff8833 : 0x337aff);
  request();
}
stage.addEventListener("lighting", (e) => changeLighting(e.detail));
if (stage.closest(".warm")) changeLighting(true);
stage.addEventListener("pointerover", (e) => {
  if (e.target.closest('[data-id="work"]') && !still()) {
    target = 0.24;
    request();
  }
});
stage.addEventListener("pointerout", () => {
  target = 0;
  request();
});
const ray = new T.Raycaster();
function hit(e) {
  const b = stage.getBoundingClientRect();
  ray.setFromCamera(
    new T.Vector2(
      ((e.clientX - b.x) / b.width) * 2 - 1,
      1 - ((e.clientY - b.y) / b.height) * 2,
    ),
    cam,
  );
  let node = ray.intersectObjects(anchors, true)[0]?.object;
  while (node && !anchors.includes(node)) node = node.parent;
  return anchors.indexOf(node);
}
gl.domElement.onpointermove = (e) => {
  const i = hit(e);
  gl.domElement.style.cursor = i < 0 ? "" : "pointer";
  pins.forEach((p, k) => p.classList.toggle("lit", k === i));
};
gl.domElement.onpointerleave = () =>
  pins.forEach((p) => p.classList.remove("lit"));
gl.domElement.onclick = (e) => pins[hit(e)]?.click();
