import {
  WebGLRenderer,
  OrthographicCamera,
  Scene,
  TorusGeometry,
  ShaderMaterial,
  Mesh,
  Group,
  Vector2,
} from "three";

// Orthographic coordinates match the portrait's square CSS stage.
export function mount(canvas, knot = false) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 12);
  camera.position.z = 4;
  const scene = new Scene(),
    group = new Group();
  scene.add(group);
  const material = new ShaderMaterial({
    uniforms: { phase: { value: 0 }, portrait: { value: !knot } },
    vertexShader: `
      varying vec3 n,p;
      void main(){
        n=normalMatrix*normal;
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec3 n,p;
      uniform float phase;
      uniform bool portrait;
      void main(){
        // Occlude the rear arcs behind the circular portrait.
        if(portrait && p.z<0. && length(p.xy)<.588) discard;
        vec3 N=normalize(n);
        vec3 r=reflect(vec3(0.,0.,-1.),N);
        float f=pow(1.-abs(N.z),2.);
        float a=sin(phase+3.*p.x+2.*p.y+2.2*r.x+4.*r.y);
        vec3 hue=mix(vec3(.45,.13,1.),vec3(.035,.78,1.),smoothstep(-.46,.74,p.x+.22*r.x));
        float strip=pow(abs(a),9.);
        float shine=pow(max(0.,r.z),12.);
        vec3 rgb=hue*(.28+.48*strip+.3*r.y+.85*f)+vec3(.86,.92,1.)*(.83*shine+.78*pow(abs(a),36.)+.34*f);
        gl_FragColor=vec4(rgb,1.);
      }`,
  });
  const rings = (
    knot
      ? [
          [0.69, 0.16, 0.8, 0],
          [0.69, 0.16, -0.9, 1.1],
          [0.69, 0.16, 0.87, 2.1],
        ]
      : [
          [0.71, 0.038, 0.26, -0.1],
          [0.92, 0.023, -1.13, 0.32],
          [0.81, 0.012, 0.63, -0.92],
        ]
  ).map(([radius, tube, x, z]) => {
    const mesh = new Mesh(new TorusGeometry(radius, tube, 32, 192), material);
    mesh.rotation.set(x, 0, z, "ZXY");
    group.add(mesh);
    return mesh;
  });
  const target = new Vector2(),
    current = new Vector2();
  const host = canvas.parentElement;
  function point(e) {
    const b = host.getBoundingClientRect();
    target.set(
      (e.clientX - b.left) / b.width - 0.5,
      (e.clientY - b.top) / b.height - 0.5,
    );
  }
  function reset() {
    target.set(0, 0);
  }
  let frame,
    visible = false,
    previous = 0,
    time = 0;
  function draw(now) {
    const dt = Math.min(0.05, (now - previous) / 1000);
    previous = now;
    time += dt;
    current.lerp(target, 1 - Math.exp(-dt * 5));
    material.uniforms.phase.value = time * 0.45 + current.x;
    group.rotation.set(
      current.y * 0.18,
      current.x * 0.28,
      knot ? time * 0.12 : 0.08 * Math.sin(time * 0.42),
    );
    rings[0].rotation.y = 0.2 * Math.sin(time * 0.6);
    rings[1].rotation.z = (knot ? 1.1 : 0.32) + 0.13 * Math.sin(time * 0.51);
    rings[2].rotation.y = 0.32 * Math.cos(time * 0.34);
    renderer.render(scene, camera);
    canvas.dataset.ready = "true";
    frame = requestAnimationFrame(draw);
  }
  function play() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    play();
  });
  const resize = new ResizeObserver(() => {
    const size = Math.min(
      1100,
      Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.6)),
    );
    renderer.setSize(size, size, false);
  });
  observer.observe(canvas);
  resize.observe(canvas);
  document.addEventListener("visibilitychange", play);
  host.addEventListener("pointermove", point);
  host.addEventListener("pointerleave", reset);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    host.removeEventListener("pointermove", point);
    host.removeEventListener("pointerleave", reset);
    document.removeEventListener("visibilitychange", play);
    rings.forEach((r) => r.geometry.dispose());
    material.dispose();
    renderer.dispose();
  };
}
