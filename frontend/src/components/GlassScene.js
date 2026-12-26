import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  Mesh,
  Group,
  Shape,
  ExtrudeGeometry,
  SphereGeometry,
  ShaderMaterial,
  Vector2,
} from "three";

// Cut rounded chevrons from a single section of beveled optical glass.
function cut(points) {
  const path = new Shape(),
    p = points.map(([x, y]) => new Vector2(x, y));
  const start = p[0].clone().lerp(p.at(-1), 0.5);
  path.moveTo(start.x, start.y);
  p.forEach((corner, i) => {
    const edge = (n) =>
      corner
        .clone()
        .addScaledVector(
          p[(i + n + p.length) % p.length].clone().sub(corner).normalize(),
          i === 1 && p.length === 6 ? 0.108 : 0.054,
        );
    const a = edge(-1),
      b = edge(1);
    path.lineTo(a.x, a.y);
    path.quadraticCurveTo(corner.x, corner.y, b.x, b.y);
  });
  path.closePath();
  const shape = new ExtrudeGeometry(path, {
    depth: 0.115,
    bevelSegments: 12,
    bevelThickness: 0.074,
    bevelSize: 0.064,
    curveSegments: 10,
  });
  shape.translate(0, 0, -0.0575);
  return shape;
}

// Procedural studio lighting, with a moving reflection on the studio floor.
const vertexShader = `
 varying vec3 pos,n;
 void main(){
    pos=(modelMatrix*vec4(position,1.)).xyz;
    n=normalMatrix*normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`;
const fragmentShader = `
 varying vec3 pos,n;
 uniform float time;
 float band(float x,float w){return exp(-x*x/(w*w));}
 vec3 studio(vec3 ray,vec3 p){
    float u=ray.x+.45*ray.y+.38*p.x+.16*sin(time*.52+p.y*3.);
    float v=ray.y-.24*ray.z+.67*p.y+.26*sin(2.7*p.x+time*.28);
    vec3 c=mix(vec3(.004,.18,.21),vec3(.37,1.,.85),smoothstep(-.55,.27,v));
    c=mix(c,vec3(.04,.51,.51),.64*band(u+.46,.14));
    c+=vec3(.99,.85,.51)*(.9*band(v+.34,.023)+.7*band(u-.53,.017));
    c+=vec3(.85,1.,1.)*(.84*band(v-.54,.11)+.5*band(u+.21,.046));
    return c;
 }
 void main(){
    vec3 N=normalize(n),I=vec3(0.,0.,-1.);
    vec3 r=reflect(I,N),t=refract(I,N,.68);
    float f=pow(1.-abs(N.z),2.4);
    vec3 base=studio(t,pos);
    vec3 reflection=studio(r,pos);
    float edge=band(N.z-.73,.12);
    vec3 color=mix(base,reflection,.28+.55*f);
    color*=.95-.48*edge;
    color+=vec3(.72,.99,1.)*(.62*f+.42*band(N.z-.35,.05));
    float a=dot(r,normalize(vec3(-.6,.67,.43)));
    float b=dot(r,normalize(vec3(.82,.29,.29)));
    color+=vec3(1.,.96,.85)*(1.4*pow(max(0.,a),49.)+pow(max(0.,b),80.));
    gl_FragColor=vec4(color,1.);
 }`;

export function mount(host) {
  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const canvas = renderer.domElement;
  const scene = new Scene(),
    camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 4;
  const group = new Group();
  scene.add(group);
  const uniforms = { time: { value: 0 } };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
  });
  const bracket = cut([
    [0.15, 0.34],
    [-0.25, 0],
    [0.15, -0.34],
    [0.22, -0.246],
    [-0.065, 0],
    [0.22, 0.246],
  ]);
  const bar = cut([
    [-0.255, -0.53],
    [-0.125, -0.57],
    [0.255, 0.53],
    [0.125, 0.57],
  ]);
  const bead = new SphereGeometry(1, 48, 32);
  function add(geometry, x, y, z, scale = 1) {
    const m = new Mesh(geometry, material);
    m.position.set(x, y, z);
    m.scale.setScalar(scale);
    group.add(m);
    return m;
  }
  const left = add(bracket, -0.58, 0, 0);
  const right = add(bracket, 0.58, 0, 0);
  right.rotation.z = Math.PI;
  const slash = add(bar, 0, 0, 0.09);
  const bubbles = [
    [0.64, 0.61, 0.19],
    [-0.69, -0.48, 0.095],
    [-0.45, -0.59, 0.046],
    [-0.52, 0.63, 0.062],
    [0.82, -0.38, 0.042],
  ].map(([x, y, size]) => ({ mesh: add(bead, x, y, 0.16, size), x, y }));
  const target = new Vector2(),
    pointer = new Vector2();
  let frame,
    visible = false,
    last = 0,
    time = 0;
  function render(now) {
    const paused = host.dataset.paused === "true";
    const dt = paused ? 0 : Math.min(0.045, (now - last) / 1000);
    last = now;
    time += dt;
    pointer.lerp(target, 1 - Math.exp(-dt * 5));
    group.rotation.set(
      -0.19 + pointer.y * 0.36 + 0.06 * Math.sin(time * 0.56),
      -0.27 + pointer.x * 0.44 + 0.16 * Math.cos(time * 0.53),
      0.09 + 0.034 * Math.sin(time * 0.65),
    );
    group.position.y = 0.048 + 0.032 * Math.sin(time * 1.15);
    left.rotation.y = 0.09 * Math.cos(time * 0.86);
    right.rotation.y = -left.rotation.y;
    slash.position.z = 0.09 + 0.05 * Math.sin(time);
    bubbles.forEach(({ mesh, x, y }, i) => {
      mesh.position.x = x + 0.032 * Math.sin(time * 0.75 + i);
      mesh.position.y = y + 0.045 * Math.cos(time * 0.83 + i * 1.3);
    });
    uniforms.time.value = time;
    renderer.render(scene, camera);
    host.classList.add("live");
    if (!paused) frame = requestAnimationFrame(render);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !renderer.getContext().isContextLost())
      frame = requestAnimationFrame(render);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  const resize = new ResizeObserver(() => {
    const side = Math.min(
      1024,
      Math.round(host.clientWidth * Math.min(devicePixelRatio, 1.6)),
    );
    renderer.setSize(side, side, false);
    refresh();
  });
  const events = new AbortController(),
    options = { signal: events.signal };
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      cancelAnimationFrame(frame);
      host.classList.remove("live");
    },
    options,
  );
  canvas.addEventListener("webglcontextrestored", refresh, options);
  document.addEventListener("visibilitychange", refresh, options);
  host.addEventListener(
    "pointermove",
    (e) => {
      const box = host.getBoundingClientRect();
      target.set(
        (e.clientX - box.left) / box.width - 0.5,
        (e.clientY - box.top) / box.height - 0.5,
      );
    },
    options,
  );
  host.addEventListener("pointerleave", () => target.set(0, 0), options);
  host.append(canvas);
  visibility.observe(host);
  resize.observe(host);
  return {
    refresh,
    dispose() {
      events.abort();
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resize.disconnect();
      [bracket, bar, bead, material, renderer].forEach((obj) => obj.dispose());
      canvas.remove();
    },
  };
}
