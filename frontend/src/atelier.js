import * as T from "three";

// Scene units match the 1000 × 800 framing plane. Shade the plaster, fins
// and podium analytically so the studio needs no HDR or shadow-map passes.
const vertexShader = `
varying vec3 P,N;
varying vec2 st;
void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 P=world.xyz;N=normalize(mat3(modelMatrix)*normal);st=uv;
 gl_Position=projectionMatrix*viewMatrix*world;
}`;
const fragmentShader = `
varying vec3 P,N;
varying vec2 st;
uniform float phase,kind,lightPos;
uniform sampler2D art;
float sq(float a){return a*a;}
float spot(float a,float r){return exp(-sq(a/r));}
float grain(vec2 xy){ vec3 p=fract(xy.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z); }
void main(){
 vec3 n=normalize(N);
 vec3 view=normalize(cameraPosition-P);
 vec3 mint=vec3(.58,1.,.92),sun=vec3(1.,.91,.71);
 float g=grain(floor(gl_FragCoord.xy))-.5;
 float breath=.94+.06*sin(phase*.95);
 float ray=P.y+P.x*.58+70.;
 float slat=spot(ray,37.)+.55*spot(ray-85.,18.)+.32*spot(ray+58.,10.);
 float rim=1.-max(dot(view,n),0.);
 vec3 C=vec3(.02,.102,.102);
 if(kind==0.){
  C+=vec3(.04,.138,.12)*spot(P.x,350.)*spot(P.y,350.);
  C+=sun*(.42*slat+.13*spot(ray,170.))*spot(P.x+193.,133.);
  C+=mint*.25*spot(P.x-210.,135.)*spot(P.y-175.,245.);
  C*=1.-.6*smoothstep(184.,295.,length(vec2(P.x,max(P.y-115.,0.))));
  C+=.008*g;
 }else if(kind==1.){
  float band=atan(max(P.y-105.,0.),P.x);
  float L=max(0.,dot(n,normalize(vec3(.6,.8,.25))));
  float glint=pow(max(0.,dot(reflect(-view,n),normalize(vec3(-.7,.6,.2)))),14.);
  float ao=.5+.5*smoothstep(-120.,40.,P.z);
  C=vec3(.02,.099,.098)+vec3(.01,.22,.22)*L;
  C+=mint*(.14*spot(P.x-215.,155.)+.14*slat*spot(P.x-490.,130.));
  C+=sun*(.19+.74*slat)*spot(P.x+245.,110.)*spot(P.y-54.,270.);
  C+=mint*breath*spot(band-.79,.37)*(.24+.42*L)+sun*glint*.5;
  C*=ao*(.65+.35*n.z);
  C+=mint*(.16*rim*rim+.42*spot(band-lightPos,.16))*smoothstep(-140.,75.,P.y);
  C+=g*.017;
 }else if(kind==2.){
  vec4 im=texture2D(art,st);
  if(im.a<.45)discard;
  float side=smoothstep(.68,1.,abs(st.x-.5)*2.);
  C=im.rgb*vec3(1.,1.02,.98);
  C.b=min(C.b,C.g+.028);C=mix(C,vec3(dot(C,vec3(.299,.587,.114))),.24);
  C*=.99-.17*side;
  C+=mint*.09*smoothstep(.55,1.,st.x);
  C=mix(C,vec3(.02,.09,.09),.85*(1.-smoothstep(.04,.24,st.y)));
  float e=texture2D(art,st+vec2(.006,.003)).a;
  C+=mint*(1.-e)*.32*smoothstep(.28,1.,st.x);
 }else if(kind==3.){
  float left=spot(P.x+240.,94.),right=spot(P.x-240.,110.);
  C+=vec3(.056,.105,.092)*max(n.y,0.);
  C+=sun*(left*.61+spot(P.x+140.,22.)*.24)+mint*right*.24;
  C*=.58+.43*max(n.y,0.);
  C+=mint*.22*spot(P.y+310.,1.1);
  C*=1.-.9*spot(abs(P.x)-183.,144.)*spot(P.z-115.,66.);
  C+=.022*g;
 }else if(kind==4.){
  C=texture2D(art,st).rgb*.95+vec3(.016,.025,.019);
  C+=mint*.075*spot(st.x+st.y*.35-1.17,.19);
 }else if(kind==5.){
  C=vec3(.034,.081,.076)+(.105*n.y+.08*abs(n.x))*mint+rim*.24*sun;
 }else{
  C=mint*(.48+.28*spot(P.y-220.,160.)+.18*sin(phase*.7));
 }
 gl_FragColor=vec4(C,1.);
}`;

export async function atelier(canvas, context) {
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    alpha: false,
  });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(
      (2 * Math.atan(400 / 1450) * 180) / Math.PI,
      1.25,
      10,
      2600,
    );
  const phase = { value: 0 },
    lightPos = { value: 0 };
  const loader = new T.TextureLoader();
  const images = await Promise.all(
    [
      "/photo.jpg",
      "/workshots/slayyourday-card.webp",
      "/workshots/codeverse-card.webp",
    ].map((url) => loader.loadAsync(url)),
  );
  // Clip the original photograph along the hair and jacket. Keep the source unchanged.
  const cut = document.createElement("canvas");
  cut.width = 600;
  cut.height = 800;
  const ctx = cut.getContext("2d");
  ctx.scale(2, 2);
  ctx.clip(
    new Path2D(
      "M0 400V286L58 265Q70 262 77 251L92 235L94 220Q82 199 81 181Q70 179 68 160Q59 122 75 134L69 100Q65 66 94 43Q151 -9 209 48Q241 75 232 104L226 130Q236 119 234 144Q232 173 218 176Q216 204 206 219L206 239Q211 255 237 260L300 283V400Z",
    ),
  );
  ctx.drawImage(images[0].image, 0, 0);
  images[0].dispose();
  images[0] = new T.CanvasTexture(cut);
  const mats = new Map();
  function mesh(geo, kind, x, y, z, parent = scene, art = null) {
    const key = art || kind;
    if (!mats.has(key))
      mats.set(
        key,
        new T.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: {
            kind: { value: kind },
            phase,
            lightPos,
            art: { value: art },
          },
        }),
      );
    const m = new T.Mesh(geo, mats.get(key));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  mesh(new T.PlaneGeometry(2000, 1600), 0, 0, 0, -310);
  const portal = new T.Group();
  scene.add(portal);
  function arch(r, width, x, y, z, depth, kind = 1) {
    const s = new T.Shape();
    s.moveTo(r, -705);
    s.lineTo(r, 0);
    s.absarc(0, 0, r, 0, Math.PI, false);
    s.lineTo(-r, -705);
    s.lineTo(-r - width, -705);
    s.lineTo(-r - width, 0);
    s.absarc(0, 0, r + width, Math.PI, 0, true);
    s.lineTo(r + width, -705);
    s.closePath();
    const b = kind === 1 ? 1.45 : 0.18;
    mesh(
      new T.ExtrudeGeometry(s, {
        depth,
        curveSegments: 56,
        bevelSize: b,
        bevelThickness: b,
        bevelSegments: 3,
      }),
      kind,
      x,
      y,
      z,
      portal,
    );
  }
  arch(281, 29, 0, 112, -171, 108);
  arch(280, 1.3, 0, 112, -68, 4, 6);
  for (let i = 0; i < 8; i++)
    arch(315 + i * 13, 6, 3 * i, 112, -150, 101 + i * 12);
  arch(303, 146, 723, 32, -51, 105);
  const portrait = mesh(
    new T.PlaneGeometry(512, 683),
    2,
    0,
    -1,
    -12,
    scene,
    images[0],
  );
  const deck = mesh(
    new T.CylinderGeometry(520, 520, 96, 128),
    3,
    71,
    -358,
    -203,
  );
  deck.scale.z = 0.9;
  mesh(new T.CylinderGeometry(548, 548, 86, 128), 3, 60, -387, -155);
  const displays = [];
  for (const side of [-1, 1]) {
    const panel = new T.Group();
    scene.add(panel);
    displays.push(panel);
    panel.position.set(side * 181, -224, 112);
    panel.rotation.y = -side * 0.34;
    const shape = new T.Shape();
    shape.moveTo(-120, -78);
    shape.lineTo(120, -78);
    shape.quadraticCurveTo(126, -78, 126, -72);
    shape.lineTo(126, 72);
    shape.quadraticCurveTo(126, 78, 120, 78);
    shape.lineTo(-120, 78);
    shape.quadraticCurveTo(-126, 78, -126, 72);
    shape.lineTo(-126, -72);
    shape.quadraticCurveTo(-126, -78, -120, -78);
    mesh(
      new T.ExtrudeGeometry(shape, {
        depth: 5,
        bevelSize: 1.6,
        bevelThickness: 1.6,
        bevelSegments: 3,
      }),
      5,
      0,
      0,
      0,
      panel,
    );
    mesh(
      new T.PlaneGeometry(242, 146),
      4,
      0,
      0,
      6.8,
      panel,
      images[side === -1 ? 1 : 2],
    );
    mesh(new T.BoxGeometry(260, 6, 66), 5, 0, -82, 27, panel);
  }
  function size(width) {
    renderer.setSize(width, Math.round(width * 0.8), false);
  }
  function draw(t = 0, x = 0, y = 0, scroll = 0, enter = 1) {
    phase.value = t;
    lightPos.value =
      enter < 1 ? 3.45 - enter * 3.02 : 0.43 + 0.22 * Math.sin(t * 0.54);
    cam.position.set(
      x * 75,
      y * 46 + scroll * 100,
      1450 + (1 - enter) * 94 - scroll * 115,
    );
    cam.lookAt(x * 4, y * 3 - scroll * 28, 0);
    portal.position.z = (1 - enter) * -118;
    portrait.position.y = -1 - (1 - enter) * 16;
    displays.forEach((d, i) => {
      const k = Math.max(0, 1 - enter * (1.34 - i * 0.34));
      d.position.y = -224 - k * k * 28;
      d.rotation.x = -0.04 - k * 0.24;
    });
    renderer.render(scene, cam);
  }
  function dispose() {
    scene.traverse((m) => m.geometry?.dispose());
    for (const m of mats.values()) m.dispose();
    images.forEach((i) => i.dispose());
    renderer.dispose();
  }
  return { size, draw, dispose };
}
