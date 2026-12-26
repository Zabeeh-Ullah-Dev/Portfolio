import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Mesh,
  ShaderMaterial,
  TorusKnotGeometry,
} from "three";

// Studio strip lights are evaluated along the reflected view ray. The moving
// surface normals come from the displaced mesh, including pointer deformation.
const vertexShader = `
varying vec3 eye, smoothN;
uniform float time;
uniform float pressure;
void main(){
 float t=time*.52;
 vec3 p=position;
 float wave=.10*sin(p.x*3.+p.z*1.6+t)+.075*sin(p.y*4.-t*1.8)+.042*cos(p.z*4.-t);
 vec3 grad=vec3(.3*cos(p.x*3.+p.z*1.6+t),.3*cos(p.y*4.-t*1.8),.16*cos(p.x*3.+p.z*1.6+t)-.168*sin(p.z*4.-t));
 vec3 n=normal-grad+normal*dot(normal,grad);
 p+=normal*(wave+pressure*.06);
 n.x-=n.y*.24*cos(p.x*2.+t);
 smoothN=normalMatrix*n;
 p.y+=.12*sin(p.x*2.+t);
 vec4 v=modelViewMatrix*vec4(p,1.);
 eye=v.xyz;
 gl_Position=projectionMatrix*v;
}`;
const fragmentShader = `
varying vec3 eye, smoothN;
float strip(float angle,float width,float softness){
 return 1.-smoothstep(width,width+softness,abs(angle));
}
void main(){
 vec3 normal=normalize(smoothN);
 vec3 view=normalize(-eye);
 vec3 ray=reflect(-view,normal);
 float x=ray.x,y=ray.y,z=ray.z;
 float f=pow(1.-max(dot(view,normal),0.),3.);
 float a=y+.29*x-.14*z;
 float b=x-.32*z+.19*y;
 float s=.035+.11*(y+.7)+.18*pow(abs(x),4.);
 s+=strip(a-.65,.095,.12)*.83;
 s+=strip(a-.35,.008,.04)*.49;
 s+=strip(a+.29,.07,.23)*.56;
 s+=strip(a+.38,.025,.016)*.41;
 s+=strip(b+.68,.09,.06)*.55;
 s+=strip(z+.91,.022,.10)*.42;
 s*=1.-.92*strip(x+.16*z-.24,.16,.08)*smoothstep(-.5,.1,y);
 s*=1.-.84*strip(y+.02,.085,.062);
 vec3 metal=mix(vec3(.027,.031,.039),vec3(.655,.679,.71),smoothstep(0.,.76,s));
 metal=mix(metal,vec3(.93,.922,.90),smoothstep(.72,1.12,s));
 float heat=strip(a+.68,.042,.11)+.9*strip(x-.84,.022,.065)+.65*strip(z-.58,.022,.028)*smoothstep(.1,.8,x);
 metal=mix(metal,vec3(1.,.416,.075),clamp(heat,0.,1.));
 metal+=f*(.31+max(-normal.y,0.)*.58)*vec3(1.,.73,.55);
 gl_FragColor=vec4(clamp(metal,0.,1.),1.);
}`;

export function mountChrome(host) {
  const mobile = matchMedia("(max-width:760px)").matches;
  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const software =
    info &&
    /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const maxSide = software ? 560 : mobile ? 620 : 1080;
  const scene = new Scene(),
    camera = new PerspectiveCamera(35, 1, 0.1, 40);
  camera.position.z = 7.65;
  const geometry = new TorusKnotGeometry(
    1,
    0.42,
    mobile ? 230 : 400,
    mobile ? 44 : 86,
    2,
    3,
  );
  const uniforms = { time: { value: 0 }, pressure: { value: 0 } };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
  });
  const mesh = new Mesh(geometry, material);
  mesh.rotation.set(0.32, -0.26, -0.42);
  scene.add(mesh);
  let frame,
    last = 0,
    time = 0,
    visible = false,
    drag = null,
    offset = 0,
    mx = 0,
    my = 0;
  const canvas = renderer.domElement;
  const size = new ResizeObserver(() => {
    const side = host.clientWidth;
    renderer.setSize(
      Math.min(Math.round(side * devicePixelRatio), maxSide),
      Math.min(Math.round(side * devicePixelRatio), maxSide),
      false,
    );
  });
  size.observe(host);
  function draw(now) {
    if (!visible) return;
    frame = requestAnimationFrame(draw);
    const dt = Math.min((now - last) / 1000, 0.04);
    if ((mobile || software) && dt < 0.03) return;
    last = now;
    time += dt;
    uniforms.time.value = time;
    const k = 1 - Math.exp(-dt * 5);
    uniforms.pressure.value += ((drag ? 1 : 0) - uniforms.pressure.value) * k;
    mesh.rotation.x +=
      (0.32 + my * 0.44 + 0.18 * Math.sin(time * 0.56) - mesh.rotation.x) * k;
    mesh.rotation.y +=
      (-0.26 +
        mx * 0.64 +
        offset +
        0.23 * Math.sin(time * 0.43) -
        mesh.rotation.y) *
      k;
    mesh.rotation.z = -0.42 + 0.16 * Math.sin(time * 0.5);
    mesh.position.y = 0.06 * Math.sin(time * 0.83);
    renderer.render(scene, camera);
    host.classList.add("rendered");
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(frame);
    if (visible) frame = requestAnimationFrame(draw);
  });
  io.observe(host);
  const events = new AbortController();
  function on(el, name, fn) {
    el.addEventListener(name, fn, { signal: events.signal });
  }
  on(window, "pointermove", (e) => {
    if (drag) {
      offset = drag[1] + (e.clientX - drag[0]) * 0.012;
      return;
    }
    if (e.pointerType === "mouse") {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    }
  });
  on(canvas, "pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, offset];
  });
  on(canvas, "lostpointercapture", () => (drag = null));
  on(host, "keydown", (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      offset += e.key === "ArrowRight" ? 0.32 : -0.32;
    }
  });
  on(canvas, "webglcontextlost", () => {
    host.classList.remove("rendered");
    visible = false;
    io.disconnect();
  });
  host.append(canvas);
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    io.disconnect();
    size.disconnect();
    canvas.remove();
    host.classList.remove("rendered");
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
