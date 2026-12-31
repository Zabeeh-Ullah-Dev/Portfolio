import {
  WebGLRenderer,
  OrthographicCamera,
  Scene,
  TorusKnotGeometry,
  Mesh,
  ShaderMaterial,
} from "three";
const host = document.querySelector(".sculpture");
const renderer = new WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: "low-power",
});
const size = Math.min(
  1152,
  Math.round(host.clientWidth * devicePixelRatio * 1.35),
);
renderer.setSize(size, size, false);
host.prepend(renderer.domElement);
const scene = new Scene(),
  camera = new OrthographicCamera(-2.11, 2.11, 2.11, -2.11, 0.1, 30);
camera.position.z = 8;
const mat = new ShaderMaterial({
  vertexShader: `varying vec3 N; varying vec2 U;
void main(){U=uv;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 N; varying vec2 U;
void main(){
 vec3 n=normalize(N);
 float z=clamp(n.z,0.,1.);
 float edge=pow(1.-z,2.);
 float q=U.x*6.283185*180.;
 float stripe=sin(q);
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 float f=r.y+.35*r.x+.22*sin(6.28*U.x*4.);
 float shine=exp(-abs(f-.42)*8.)+.7*exp(-abs(f+.72)*14.);
 vec3 tint=mix(vec3(.18,.89,1.),vec3(.60,.32,1.),smoothstep(-.8,.65,n.x+.55*sin(12.56*U.x)));
 vec3 color=vec3(.028,.034,.115)+tint*(.12+.2*(1.-z)+.44*shine+.48*edge);
 color+=shine*shine*vec3(.74,.8,1.);
 color*=.82+.18*stripe;
 float line=smoothstep(.56,.99,stripe)*(1.-smoothstep(1.,4.,fwidth(q)));
 color+=line*(.22+.78*pow(abs(n.y),2.)+.58*edge)*tint;
 color+=pow(1.-z,5.)*.82;
 gl_FragColor=vec4(color,1.);
}`,
});
const knot = new Mesh(new TorusKnotGeometry(1, 0.408, 720, 72, 2, 3), mat);
scene.add(knot);
let x = 0,
  y = 0,
  t = 0,
  last = 0,
  shown = false,
  id;
const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const paused = () =>
  reduce.matches || document.documentElement.classList.contains("paused");
function frame(now) {
  if (!shown || document.hidden || paused()) return;
  if (now - last > 32) {
    t += Math.min(50, now - last) * 0.00023;
    last = now;
    draw();
  }
  id = requestAnimationFrame(frame);
}
function draw() {
  knot.rotation.set(
    0.36 + 0.24 * Math.sin(t) + y,
    0.32 + 0.32 * Math.sin(t * 0.7) + x,
    t * 0.36 - 0.25,
  );
  renderer.render(scene, camera);
}
function resume() {
  cancelAnimationFrame(id);
  if (shown) frame(performance.now());
}
draw();
host.classList.add("ready3d");
new IntersectionObserver(([entry]) => {
  shown = entry.isIntersecting;
  resume();
}).observe(host);
new MutationObserver(resume).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["class"],
});
document.addEventListener("visibilitychange", resume);
reduce.addEventListener("change", resume);
host.addEventListener("pointermove", (e) => {
  if (paused() || e.pointerType === "touch") return;
  const b = host.getBoundingClientRect();
  x = ((e.clientX - b.left) / b.width - 0.5) * 0.68;
  y = ((e.clientY - b.top) / b.height - 0.5) * 0.5;
});
renderer.domElement.addEventListener("webglcontextlost", () =>
  host.classList.remove("ready3d"),
);
