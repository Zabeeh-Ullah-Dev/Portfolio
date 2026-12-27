import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
export function engine(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  const camera = new T.PerspectiveCamera(29, 1.25, 0.1, 60),
    scene = new T.Scene(),
    assembly = new T.Group();
  scene.add(assembly);
  const studio = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio, 0.025, 0.1, 40, {
    size: 64,
  }).texture;
  studio.dispose();
  pmrem.dispose();
  function light(x, y, z, color, intensity) {
    const l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(-3, 5, 3, 0xfff5dc, 2);
  light(2, 3, -3, 0xcbf0e7, 3);
  light(3, -4, 1, 0x88cabb, 0.55);
  const material = (color, metalness, roughness) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const jade = material(0x00786e, 0.57, 0.21),
    pine = material(0x123737, 0.74, 0.26),
    cream = material(0xfff6e0, 0.25, 0.27),
    steel = material(0xbbc7bc, 0.95, 0.27),
    edge = material(0x93bfad, 0.84, 0.19);
  const z = new T.Shape(),
    u = new T.Shape();
  z.moveTo(-2.72, 1.63);
  for (const [x, y] of [
    [0.12, 1.63],
    [0.12, 0.92],
    [-1.65, -0.91],
    [0.33, -0.91],
    [0.33, -1.63],
    [-2.78, -1.63],
    [-2.78, -0.93],
    [-1, 0.91],
    [-2.72, 0.91],
  ])
    z.lineTo(x, y);
  z.closePath();
  u.moveTo(-0.08, 1.63);
  u.lineTo(0.74, 1.63);
  u.lineTo(0.74, -0.22);
  u.bezierCurveTo(0.74, -1.2, 1.99, -1.2, 1.99, -0.22);
  u.lineTo(1.99, 1.63);
  u.lineTo(2.81, 1.63);
  u.lineTo(2.81, -0.26);
  u.bezierCurveTo(2.81, -2.2, -0.08, -2.2, -0.08, -0.26);
  u.closePath();
  function add(parent, geo, mat, x, y, z) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const parts = [];
  for (const [shape, sign] of [
    [u, 1],
    [z, -1],
  ]) {
    const letter = new T.Group();
    assembly.add(letter);
    letter.position.z = -sign * 0.65;
    parts.push(letter);
    function layer(depth, at, mat, r = 0.035) {
      return add(
        letter,
        new T.ExtrudeGeometry(shape, {
          depth,
          bevelThickness: r,
          bevelSize: r,
          bevelSegments: 5,
          curveSegments: 24,
        }),
        mat,
        0,
        0,
        at,
      );
    }
    layer(0.22, -0.58, sign === 1 ? jade : pine, 0.055);
    layer(0.05, -0.265, edge, 0.022);
    layer(0.32, -0.17, steel, 0.035);
    layer(0.085, 0.202, pine, 0.014);
    layer(0.028, 0.306, edge, 0.012);
    const front = layer(0.19, 0.412, sign === 1 ? cream : jade, 0.06);
    parts.push(front);
    // Recessed hex sockets and parallel signal traces on the face plates.
    function disk(x, y, r, depth, mat, n = 32) {
      const m = add(
        front,
        new T.CylinderGeometry(r, r, 0.014, n),
        mat,
        x,
        y,
        depth,
      );
      m.rotation.x = Math.PI / 2;
    }
    function bolt(x, y) {
      disk(x, y, 0.086, 0.25, pine);
      disk(x, y, 0.071, 0.26, steel);
      disk(x, y, 0.036, 0.27, pine, 6);
    }
    function trace(points) {
      const curve = new T.CurvePath();
      for (let i = 1; i < points.length; i++)
        curve.add(
          new T.LineCurve3(
            ...points
              .slice(i - 1, i + 1)
              .map(([x, y]) => new T.Vector3(x, y, 0.248)),
          ),
        );
      add(
        front,
        new T.TubeGeometry(curve, 48, 0.009, 6),
        sign === 1 ? steel : edge,
        0,
        0,
        0,
      );
      for (const [x, y] of [points[0], points.at(-1)])
        disk(x, y, 0.026, 0.248, sign === 1 ? steel : edge);
    }
    if (sign === -1) {
      bolt(-2.51, 1.42);
      bolt(0.1, -1.41);
      trace([
        [-2.49, 1.14],
        [-1.93, 1.14],
        [-1.73, 1.34],
        [-0.38, 1.34],
      ]);
      trace([
        [-1.74, 1.44],
        [-0.88, 1.44],
      ]);
      trace([
        [-2.41, -1.29],
        [-0.39, 0.8],
      ]);
      trace([
        [-1.64, -1.31],
        [-0.87, -1.31],
        [-0.71, -1.15],
        [-0.13, -1.15],
      ]);
      for (let i = 0; i < 12; i++)
        add(
          front,
          new T.BoxGeometry(0.028, i % 3 === 0 ? 0.15 : 0.08, 0.01),
          edge,
          -0.92 + i * 0.066,
          -1.53,
          0.25,
        );
    } else {
      bolt(2.6, 1.41);
      bolt(0.32, 1.4);
      trace([
        [2.21, 1.39],
        [2.21, 0.75],
        [2.46, 0.5],
        [2.46, -0.44],
      ]);
      trace([
        [2.59, 0.52],
        [2.59, -0.2],
      ]);
      for (let i = 0; i < 6; i++)
        add(
          front,
          new T.BoxGeometry(0.32, 0.024, 0.012),
          pine,
          0.32,
          0.14 + i * 0.092,
          0.25,
        );
    }
  }
  function size(w) {
    renderer.setSize(w, Math.round(w * 0.8), false);
  }
  function draw(t, x = 0, y = 0, spread = 0, scroll = 0) {
    camera.position.z = 11.6 + spread * 4;
    assembly.rotation.set(
      0.32 + y * 0.16 + scroll * 0.4,
      -0.49 + x * 0.24 + Math.sin(t * 0.42) * 0.065 + spread * -0.26,
      0.225 + 0.022 * Math.sin(t * 0.65) - 0.2 * scroll,
    );
    assembly.position.set(0.14, -0.04, 0);
    for (let i = 0; i < 4; i += 2) {
      const dir = i === 0 ? 1 : -1;
      parts[i].position.x = spread * dir * 0.63;
      parts[i].position.y = spread * dir * 0.57;
      parts[i + 1].position.z = 0.412 + spread * (i === 0 ? 1.1 : 1.65);
    }
    renderer.render(scene, camera);
  }
  return { size, draw };
}
