/* The Glade · a 3D bug hunt for Islam Zaky's portfolio.
   Fly a little wizard through a twilight glade, net the bugs, and every catch unlocks a fact.
   three.js is loaded only when the section comes near the screen. */

export const DURATION = 90;

/* ---------- facts about Islam (from his CV and his own projects) ---------- */
export const FACTS = [
  ['work', 'I have 6 years of experience across government, telecom (Vodafone), mobility and core banking.'],
  ['work', 'Since July 2024 I work on-site at National Housing Company (NHC) in Riyadh, through Adree, a Master Works company.'],
  ['work', 'At NHC I built and maintain a Java framework that automates about 70% of the regression scope and cut regression cycle time by about 60%.'],
  ['work', 'At NHC, regression runs in CI/CD and gives release-readiness feedback within about 20 minutes of each build.'],
  ['work', 'At NHC, boundary and negative-path testing raised pre-release defect detection by about 35%.'],
  ['tech', "I'm driving a Playwright and Cypress (TypeScript) proof of concept at NHC, benchmarked against the Selenium suite."],
  ['tech', 'I use ChatGPT and Claude to draft test cases and test data, which cut my test-design time by about 30%. I review what they produce.'],
  ['tech', 'I validate API contracts, JSON schemas, role-based access (RBAC) and JWT/OAuth flows.'],
  ['tech', 'I turn Arabic BRDs into traceable test suites.'],
  ['work', 'At _VOIS (Vodafone) I owned a Selenium (Java) suite on SHAFT with 200+ tests and cut regression run time by about 50%.'],
  ['work', 'At _VOIS I wrote REST Assured and Postman tests for 40+ microservice endpoints.'],
  ['work', 'At _VOIS, tests ran on every commit in GitHub Actions, and feedback went from days to under 30 minutes.'],
  ['tech', 'My SHAFT framework enhancements at _VOIS improved test stability by about 30%.'],
  ['work', 'I served on the _VOIS Automation Committee.'],
  ['work', 'At Nacita, my Java and Selenium automation reduced manual regression effort by about 40% per release.'],
  ['tech', 'At Nacita I led performance testing with JMeter and Lighthouse. The fixes improved load and response times by about 25%.'],
  ['work', 'At ADCB I delivered 15+ Temenos T24 customizations.'],
  ['tech', 'For mobile testing I have working knowledge of Appium and Maestro.'],
  ['life', 'I hold a B.Sc. in Computer Science (Software Engineering) from Cairo University, 2016 to 2020.'],
  ['life', 'I also hold a Diploma in Software Engineering from Queensland University of Technology, Australia.'],
  ['life', 'Arabic is my native language, my English is fluent and my French is basic.'],
  ['life', "I'm based in Riyadh, Saudi Arabia."],
  ['site', 'There are 5 bugs hidden on this page. The counter in the top menu keeps score.'],
  ['site', 'This page has an Inspect button in the menu. Turn it on to see the Playwright locator for whatever you hover.'],
];
export const TAG = { work: 'work', tech: 'tech', life: 'about me', games: 'games', site: 'this site' };

export const TYPES = {
  bug:     { pts: 10,  speed: 2.4, life: 24, fly: [0.9, 1.9], color: 0xff4a2b, name: 'bug' },
  fast:    { pts: 15,  speed: 4.8, life: 18, fly: [0.8, 1.6], color: 0x3d63ff, name: 'speedy bug' },
  heisen:  { pts: 30,  speed: 2.8, life: 22, fly: [1.0, 2.0], color: 0xb26bff, name: 'heisenbug' },
  gold:    { pts: 50,  speed: 3.2, life: 13, fly: [3.4, 6.5], color: 0xffcf2e, name: 'golden bug' },
  feature: { pts: -20, speed: 1.7, life: 16, fly: [1.1, 2.1], color: 0xff8fd0, name: 'feature' },
};
export const SAYS = {
  bug: ['works on my machine!', 'it passed locally!', 'null? never heard of her', 'off by one', 'the intern wrote me', 'just restart it'],
  fast: ["can't catch me", 'race condition!', "I'm in prod already"],
  heisen: ["can't reproduce me", 'now you see me', 'I only happen on Fridays'],
  gold: ['shiny edge case!', 'one in a million'],
  feature: ["I'm a feature!", 'working as designed', "it's in the spec"],
};
export const RANKS = [
  [700, 'Bug hunting legend', 'Your test suite would be proud. Now go and look at the rest of the page.'],
  [450, 'Senior bug catcher', "Sharp eyes, quick net. You'd do fine in a regression cycle."],
  [250, 'Field tester', 'Solid hunt. A few still made it to production, as they do.'],
  [100, 'Weekend bug spotter', 'A good start. The golden ones fly high, so jump twice and ride the broom.'],
  [-1e9, 'Butterfly enthusiast', 'The bugs say thanks. Have another go.'],
];

const POND = { x: 10, z: -6, r: 4.2 };
const ARENA = 24;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function heightAt(x, z) {
  const r = Math.hypot(x, z);
  let h = 0.28 * Math.sin(x * 0.17 + 1.3) * Math.cos(z * 0.15) + 0.16 * Math.sin(x * 0.37 + z * 0.29) + 0.1 * Math.cos(z * 0.45 - x * 0.2);
  const s = smooth(25, 46, r);
  h += s * s * 11 + s * Math.sin(Math.atan2(z, x) * 5 + 1) * 1.6;
  const dp = Math.hypot(x - POND.x, z - POND.z);
  h -= 1.3 * (1 - smooth(2.5, 6, dp));
  return h;
}

/* ======================================================================
   createGlade: builds the world and the game. No DOM in here, so it can
   run in a test harness too. The page talks to it through hooks.
   ====================================================================== */
export function createGlade(THREE, o) {
  const rand = o.rand || Math.random;
  const R = (a, b) => a + rand() * (b - a);
  const pick = a => a[(rand() * a.length) | 0];
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = (rand() * (i + 1)) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const hooks = Object.assign({ hud() {}, fact() {}, label() {}, sound() {}, end() {}, shake() {} }, o.hooks || {});
  const low = o.quality === 'low';
  const Q = low ? { grass: 2600, shadow: 1024, fireflies: 140, flowers: 220 } : { grass: 7000, shadow: 2048, fireflies: 280, flowers: 480 };
  const H = heightAt;
  const V3 = THREE.Vector3;

  /* ---------- renderer, scene, camera ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, context: o.context, antialias: !low, powerPreference: 'high-performance' });
  renderer.setPixelRatio(o.pixelRatio || 1);
  renderer.setSize(o.width, o.height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const FOG = new THREE.Color(0xa86a9e);
  scene.fog = new THREE.Fog(FOG, 30, 98);
  const camera = new THREE.PerspectiveCamera(50, o.width / o.height, 0.1, 500);
  camera.position.set(0, 6, 16);

  let composer = null, bloom = null;
  if (o.addons && !low) {
    try {
      const A = o.addons;
      composer = new A.EffectComposer(renderer);
      composer.setPixelRatio(o.pixelRatio || 1);
      composer.setSize(o.width, o.height);
      composer.addPass(new A.RenderPass(scene, camera));
      bloom = new A.UnrealBloomPass(new THREE.Vector2(o.width / 2, o.height / 2), 0.7, 0.55, 0.82);
      composer.addPass(bloom);
      composer.addPass(new A.OutputPass());
    } catch (e) { composer = null; }
  }

  const uniforms = { uTime: { value: 0 }, uPlayer: { value: new V3() } };
  const lam = (c, x) => new THREE.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, x));
  const std = (c, x) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, x));
  const glowMat = (c, x) => std(c, Object.assign({ emissive: c, emissiveIntensity: 1.6, roughness: 0.4 }, x));

  // soft round texture for glows, sparks and dust
  const glowTex = (() => {
    const n = 64, d = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = (x + 0.5) / n * 2 - 1, dy = (y + 0.5) / n * 2 - 1;
      let a = Math.max(0, 1 - Math.hypot(dx, dy)); a = a * a;
      const i = (y * n + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(a * 255);
    }
    const t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  })();

  /* ---------- sky: gradient, sunset glow, stars, moon ---------- */
  const SUN = new V3(-0.72, 0.16, -0.68).normalize();
  {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x140c3a) }, mid: { value: new THREE.Color(0x6a3489) }, hor: { value: new THREE.Color(0xffa27e) }, below: { value: new THREE.Color(0x553264) }, sun: { value: SUN } },
      vertexShader: 'varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform vec3 top, mid, hor, below, sun; varying vec3 vW;
        void main(){ vec3 d = normalize(vW); float t = d.y;
          vec3 c = mix(hor, mid, smoothstep(0.0, 0.28, t)); c = mix(c, top, smoothstep(0.28, 0.85, t));
          c = mix(c, below, smoothstep(0.0, -0.25, t));
          float s = max(dot(d, sun), 0.0);
          c += vec3(1.0, 0.72, 0.42) * pow(s, 90.0) * 2.2 + vec3(1.0, 0.5, 0.35) * pow(s, 7.0) * 0.45;
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    sky.renderOrder = -10;
    scene.add(sky);

    const n = 520, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const th = R(0, Math.PI * 2), y = R(0.28, 1);
      const r = Math.sqrt(1 - y * y);
      p.set([Math.cos(th) * r * 280, y * 280, Math.sin(th) * r * 280], i * 3);
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(p, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false })));

    const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff1cf, fog: false }));
    moon.position.set(70, 120, -200);
    scene.add(moon);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd9f0, transparent: true, opacity: 0.55, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(60); halo.position.copy(moon.position); scene.add(halo);
  }

  /* ---------- lights ---------- */
  const hemi = new THREE.HemisphereLight(0xb3a6ff, 0x3f5a3a, 1.55);
  scene.add(hemi);
  const sunLight = new THREE.DirectionalLight(0xffc9a0, 2.6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(Q.shadow, Q.shadow);
  Object.assign(sunLight.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 });
  sunLight.shadow.bias = -0.0006; sunLight.shadow.normalBias = 0.03;
  scene.add(sunLight, sunLight.target);

  /* ---------- ground ---------- */
  {
    const g = new THREE.PlaneGeometry(170, 170, low ? 110 : 170, low ? 110 : 170);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
    const cA = new THREE.Color(0x3f9a5c), cB = new THREE.Color(0x86c869), cHill = new THREE.Color(0x6b6f9a), cSand = new THREE.Color(0xd8c08a), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      pos.setY(i, H(x, z));
      const n = 0.5 + 0.5 * Math.sin(x * 0.31 + Math.cos(z * 0.23) * 2) * Math.cos(z * 0.27 - x * 0.11);
      c.copy(cA).lerp(cB, n * 0.85);
      c.lerp(cHill, smooth(28, 60, Math.hypot(x, z)) * 0.8);
      const dp = Math.hypot(x - POND.x, z - POND.z);
      if (dp < 6) c.lerp(cSand, (1 - smooth(4.3, 5.6, dp)) * 0.85);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    const ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    ground.receiveShadow = true;
    scene.add(ground);
  }

  /* ---------- static decor, merged by material to keep draw calls low ---------- */
  const obstacles = [{ x: POND.x, z: POND.z, r: POND.r }];
  const occluders = []; // things tall enough to hide the ranger from the camera: {x, z, r, top}
  const decor = new THREE.Group();
  const G = {
    ico: new THREE.IcosahedronGeometry(1, 0), dodec: new THREE.DodecahedronGeometry(1, 0), oct: new THREE.OctahedronGeometry(1, 0),
    trunk: new THREE.CylinderGeometry(0.5, 1, 1, 7), cone: new THREE.ConeGeometry(1, 1, 8), stem: new THREE.CylinderGeometry(0.6, 1, 1, 8),
    cap: new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), box: new THREE.BoxGeometry(1, 1, 1), sphere: new THREE.SphereGeometry(1, 12, 10),
  };
  const M = {
    trunk: lam(0x6e4b57), bark: lam(0x5a3d4a), stone: lam(0x8e88a8), moss: lam(0x5f8f6a), rock: lam(0x7a7392),
    leaves: [lam(0x3fae8f), lam(0x7c5fd6), lam(0xe58ac4), lam(0x4fbf7a), lam(0x5a7be0), lam(0x2f9c84)],
    pine: lam(0x2c8a7a), stemW: lam(0xf1e6d8),
    capCyan: glowMat(0x5ff2ff, { emissive: 0x24d8ff, emissiveIntensity: 1.5 }), capPink: glowMat(0xff7ad9, { emissive: 0xff4fc8, emissiveIntensity: 1.4 }),
    crystalPink: glowMat(0xff86dc, { emissiveIntensity: 1.1, roughness: 0.15, metalness: 0.2, flatShading: true }),
    crystalCyan: glowMat(0x7ef6ff, { emissiveIntensity: 1.1, roughness: 0.15, metalness: 0.2, flatShading: true }),
    crystalViolet: glowMat(0xa98bff, { emissiveIntensity: 1.2, roughness: 0.15, metalness: 0.2, flatShading: true }),
    lantern: glowMat(0xffb24a, { emissive: 0xff9a2e, emissiveIntensity: 2.4 }), gold: std(0xe0b34a, { metalness: 0.6, roughness: 0.35 }),
    lily: lam(0x3e9a4e), lotus: glowMat(0xffa6dc, { emissiveIntensity: 1.2 }), island: lam(0x6d5b86), islandTop: lam(0x77c07a),
  };
  // anything that comes too close to the camera dissolves, so the ranger never disappears behind a tree
  // and anything standing between the camera and the ranger turns see-through around them
  const nearFade = { value: 4.2 }, seeRanger = { value: new V3(0, 0, -10) };
  const fadeNear = m => {
    m.onBeforeCompile = sh => {
      sh.uniforms.uFade = nearFade; sh.uniforms.uPV = seeRanger;
      sh.fragmentShader = 'uniform float uFade; uniform vec3 uPV;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        vec3 fp = -vViewPosition;
        float camD = length(fp);
        float keep = smoothstep(uFade * 0.35, uFade, camD);
        float tl = dot(fp, uPV) / dot(uPV, uPV);
        if (tl > 0.0 && tl < 0.94) keep = min(keep, smoothstep(1.2, 2.2, length(fp - uPV * tl)) + smoothstep(0.8, 0.94, tl));
        if (keep < 1.0) {
          float dz = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
          if (dz > keep) discard;
        }`);
    };
    m.customProgramCacheKey = () => 'fadeNear';
  };
  [M.trunk, M.bark, M.stone, M.moss, M.rock, M.pine, ...M.leaves, M.crystalPink, M.crystalCyan, M.crystalViolet].forEach(fadeNear);
  const put = (geo, mat, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0, parent = decor) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy ?? sx, sz ?? sx); m.rotation.set(rx, ry, rz); parent.add(m); return m;
  };

  function tree(x, z, s, solid) {
    const y = H(x, z) - 0.15, h = R(2.2, 3.4) * s, ry = R(0, 6.28);
    if (rand() < 0.3) { // pine
      put(G.trunk, M.trunk, x, y + h * 0.3, z, 0.25 * s, h * 0.6, 0.25 * s);
      for (let k = 0; k < 3; k++) put(G.cone, M.pine, x, y + h * 0.5 + k * 0.85 * s, z, (1.5 - k * 0.38) * s, 1.5 * s, (1.5 - k * 0.38) * s, ry + k);
    } else {
      put(G.trunk, M.trunk, x, y + h / 2, z, 0.3 * s, h, 0.3 * s, ry, R(-0.08, 0.08), R(-0.08, 0.08));
      const m = pick(M.leaves), n = 3 + ((rand() * 3) | 0);
      for (let k = 0; k < n; k++) { const r = R(0.85, 1.35) * s; put(G.ico, m, x + R(-0.8, 0.8) * s, y + h + R(-0.2, 1.0) * s, z + R(-0.8, 0.8) * s, r, r, r, R(0, 6)); }
    }
    if (solid) obstacles.push({ x, z, r: 0.55 * s });
    if (Math.hypot(x, z) < 38) occluders.push({ x, z, r: 2.1 * s, top: y + h + 2 * s });
  }
  function rock(x, z, s) { put(G.dodec, M.rock, x, H(x, z) + s * 0.25, z, s * R(0.9, 1.4), s * R(0.6, 0.9), s, R(0, 6), R(-0.3, 0.3)); obstacles.push({ x, z, r: s * 0.95 }); occluders.push({ x, z, r: s * 1.3, top: H(x, z) + s * 1.2 }); }
  function mushrooms(x, z) {
    const n = 2 + ((rand() * 3) | 0), mat = rand() < 0.6 ? M.capCyan : M.capPink;
    for (let k = 0; k < n; k++) {
      const px = x + R(-0.6, 0.6), pz = z + R(-0.6, 0.6), s = R(0.18, 0.42), y = H(px, pz);
      put(G.stem, M.stemW, px, y + s * 0.6, pz, s * 0.28, s * 1.2, s * 0.28);
      put(G.cap, mat, px, y + s * 1.15, pz, s * 0.85, s * 0.55, s * 0.85);
    }
  }
  function crystals(x, z, s, mat) {
    const y = H(x, z);
    for (let k = 0; k < 4; k++) put(G.oct, mat, x + R(-0.5, 0.5) * s, y + 0.4 * s, z + R(-0.5, 0.5) * s, 0.28 * s, R(0.9, 1.7) * s, 0.28 * s, R(0, 6), R(-0.35, 0.35), R(-0.35, 0.35));
    obstacles.push({ x, z, r: 0.7 * s }); occluders.push({ x, z, r: 0.9 * s, top: y + 1.8 * s });
  }

  // a ring of trees and rocks around the glade, plus a few inside
  for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2 + R(-0.05, 0.05), r = R(27, 46); tree(Math.cos(a) * r, Math.sin(a) * r, R(1.1, 1.9), false); }
  for (let i = 0; i < 26; i++) { const a = R(0, 6.28), r = R(26, 34); put(G.ico, pick(M.leaves), Math.cos(a) * r, H(Math.cos(a) * r, Math.sin(a) * r) + 0.4, Math.sin(a) * r, R(1, 1.8), R(0.8, 1.2), R(1, 1.8)); }
  [[-15, 9, 1.3], [16, 14, 1.2], [-18, -12, 1.25], [19, -15, 1.1], [-4, 19, 1.15], [21, 2, 1]].forEach(([x, z, s]) => tree(x, z, s, true));
  [[-11, 16, 0.9], [6, 13, 0.7], [-19, 2, 1.1], [14, -18, 0.8], [3, -9, 0.55], [-13, -1, 0.6]].forEach(([x, z, s]) => rock(x, z, s));
  [[-6, 12], [9, 4], [-17, 6], [4, -20], [17, -9], [-10, -16], [13, 19], [-21, -6], [1, 16], [20, 10], [-3, -13], [7, -13], [-15, 19], [16, -2]].forEach(([x, z]) => mushrooms(x, z));
  [[-20, -3, 1.3, M.crystalPink], [18, 9, 1.1, M.crystalCyan], [-8, 19, 1, M.crystalViolet], [12, -20, 1.2, M.crystalPink], [-14, -20, 1, M.crystalCyan], [22, -8, 0.9, M.crystalViolet]].forEach(a => crystals(...a));

  // the shrine: a stone platform with standing stones; the floating crystal is animated below
  const SHRINE = { x: -8, z: -7 };
  {
    const y = H(SHRINE.x, SHRINE.z);
    put(new THREE.CylinderGeometry(2.4, 2.7, 0.5, 10), M.stone, SHRINE.x, y + 0.1, SHRINE.z, 1);
    put(new THREE.CylinderGeometry(1.4, 1.6, 0.35, 10), M.stone, SHRINE.x, y + 0.45, SHRINE.z, 1);
    obstacles.push({ x: SHRINE.x, z: SHRINE.z, r: 2.6 }); occluders.push({ x: SHRINE.x, z: SHRINE.z, r: 1, top: y + 3 });
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * Math.PI * 2 + 0.3, sx = SHRINE.x + Math.cos(a) * 4, sz = SHRINE.z + Math.sin(a) * 4;
      put(G.box, M.stone, sx, H(sx, sz) + 0.9, sz, 0.6, R(1.6, 2.4), 0.45, -a, R(-0.08, 0.08), R(-0.1, 0.1));
      obstacles.push({ x: sx, z: sz, r: 0.5 }); occluders.push({ x: sx, z: sz, r: 0.8, top: H(sx, sz) + 2.2 });
    }
  }
  // a ruined arch with lanterns
  const ARCH = { x: 12, z: 8 };
  {
    const y = H(ARCH.x, ARCH.z);
    [-1.8, 1.8].forEach(d => { put(G.box, M.stone, ARCH.x + d, y + 1.7, ARCH.z, 0.8, 3.6, 0.8, 0.5); obstacles.push({ x: ARCH.x + d * Math.cos(0.5), z: ARCH.z - d * Math.sin(0.5), r: 0.6 }); });
    put(G.box, M.stone, ARCH.x, y + 3.75, ARCH.z, 4.8, 0.7, 1.05, 0.5, 0, 0.05);
    occluders.push({ x: ARCH.x, z: ARCH.z, r: 2.6, top: y + 4.3 });
    put(G.box, M.moss, ARCH.x, y + 4.15, ARCH.z, 4.4, 0.15, 1.1, 0.5, 0, 0.05);
    [-1, 1].forEach(d => put(G.sphere, M.lantern, ARCH.x + d * Math.cos(0.5), y + 3.0, ARCH.z - d * Math.sin(0.5), 0.17));
  }
  // the elder tree with hanging lanterns
  const ELDER = { x: 2, z: -17 };
  {
    const y = H(ELDER.x, ELDER.z);
    put(G.trunk, M.bark, ELDER.x, y + 3.5, ELDER.z, 0.9, 7, 0.9);
    [[-1.6, 5.4, 0.3, 0.7], [1.5, 6, -0.2, -0.8]].forEach(([dx, hy, dz, rz]) => put(G.trunk, M.bark, ELDER.x + dx * 0.6, y + hy, ELDER.z + dz, 0.3, 3, 0.3, 0, 0, rz));
    const cm = [M.leaves[1], M.leaves[2], M.leaves[4]];
    for (let k = 0; k < 11; k++) { const r = R(2, 3.2); put(G.ico, cm[k % 3], ELDER.x + R(-3.6, 3.6), y + R(7.5, 10.5), ELDER.z + R(-3.2, 3.2), r, r * 0.85, r, R(0, 6)); }
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * Math.PI * 2, lx = ELDER.x + Math.cos(a) * R(2.2, 3.4), lz = ELDER.z + Math.sin(a) * R(2.2, 3.4), ly = y + R(4.2, 5.6);
      put(G.box, M.bark, lx, ly + 0.9, lz, 0.02, 1.8, 0.02);
      put(G.sphere, M.lantern, lx, ly, lz, 0.2, 0.26, 0.2);
    }
    obstacles.push({ x: ELDER.x, z: ELDER.z, r: 1.3 }); occluders.push({ x: ELDER.x, z: ELDER.z, r: 4.5, top: y + 11.5 });
  }
  // pond: lily pads and glowing lotus
  for (let k = 0; k < 9; k++) {
    const a = R(0, 6.28), r = R(0.8, 3.6), x = POND.x + Math.cos(a) * r, z = POND.z + Math.sin(a) * r;
    put(new THREE.CircleGeometry(1, 12, 0.35, 5.8), M.lily, x, -0.47, z, R(0.28, 0.45), R(0.28, 0.45), 1, 0, -Math.PI / 2, R(0, 6));
    if (k % 3 === 0) put(G.ico, M.lotus, x, -0.38, z, 0.13);
  }
  // floating islands and clouds far away
  const floaters = [];
  [[-55, 22, -60, 1.3], [62, 28, -40, 1], [35, 18, 70, 0.9], [-70, 30, 35, 1.1], [5, 34, -95, 1.4]].forEach(([x, y, z, s], i) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s);
    const island = new THREE.Mesh(G.cone, M.island); island.scale.set(5, 9, 5); island.rotation.x = Math.PI; island.position.y = -4.5; g.add(island);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 0.8, 8), M.islandTop); g.add(top);
    for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(G.ico, pick(M.leaves)); t.position.set(R(-2.5, 2.5), R(1.2, 2.2), R(-2.5, 2.5)); t.scale.setScalar(R(1.1, 1.8)); g.add(t); }
    if (i % 2 === 0) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 16), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.55, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); f.position.set(3.2, -8, 2); f.lookAt(0, -8, 100); g.add(f); }
    g.userData = { base: y, ph: R(0, 6) };
    floaters.push(g); scene.add(g);
  });
  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffd6ec, emissive: 0x8a5a9a, emissiveIntensity: 0.35, flatShading: true, fog: false });
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group(), a = R(0, 6.28), r = R(90, 140);
    g.position.set(Math.cos(a) * r, R(32, 55), Math.sin(a) * r);
    for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(G.ico, cloudMat); c.position.set(R(-6, 6), R(-1, 1.5), R(-3, 3)); c.scale.set(R(4, 7), R(2.5, 4), R(3, 5)); g.add(c); }
    g.userData = { a, r, sp: R(0.004, 0.01) };
    floaters.push(g); scene.add(g);
  }
  // fog off for far props so they sit in the sky
  [M.island, M.islandTop].forEach(m => { m.fog = false; });
  floaters.forEach(g => g.traverse(m => { if (m.isMesh && m.material.fog) { m.material = m.material.clone(); m.material.fog = false; } }));

  // merge the static decor
  (function merge(group) {
    group.updateMatrixWorld(true);
    const buckets = new Map();
    group.traverse(m => {
      if (!m.isMesh) return;
      const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()); g.applyMatrix4(m.matrixWorld);
      if (!buckets.has(m.material)) buckets.set(m.material, []);
      buckets.get(m.material).push(g);
    });
    buckets.forEach((geos, mat) => {
      let n = 0; geos.forEach(g => { n += g.attributes.position.count; });
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o2 = 0;
      geos.forEach(g => { P.set(g.attributes.position.array, o2 * 3); N.set(g.attributes.normal.array, o2 * 3); o2 += g.attributes.position.count; g.dispose(); });
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      bg.computeBoundingSphere();
      const mesh = new THREE.Mesh(bg, mat);
      const glowy = mat.emissiveIntensity > 1 || mat === M.lily;
      mesh.castShadow = !glowy; mesh.receiveShadow = true;
      scene.add(mesh);
    });
  })(decor);

  // water
  const water = new THREE.Mesh(new THREE.CircleGeometry(POND.r + 0.9, 48), std(0x3ab4e6, { roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.82, emissive: 0x0e4a7a, emissiveIntensity: 0.7 }));
  water.rotation.x = -Math.PI / 2; water.position.set(POND.x, -0.5, POND.z); water.receiveShadow = true;
  scene.add(water);

  // the shrine crystal (animated) and the warm lights
  const shrineCrystal = new THREE.Mesh(G.oct, glowMat(0x8ff8ff, { emissive: 0x3ee8ff, emissiveIntensity: 2.2, roughness: 0.1, flatShading: true }));
  shrineCrystal.scale.set(0.55, 1.1, 0.55);
  const shrineY = H(SHRINE.x, SHRINE.z) + 2.3;
  shrineCrystal.position.set(SHRINE.x, shrineY, SHRINE.z);
  scene.add(shrineCrystal);
  const pl = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); scene.add(l); return l; };
  const shrineLight = pl(0x55e6ff, 26, 14, SHRINE.x, shrineY, SHRINE.z);
  pl(0xffa24a, 34, 16, ELDER.x, H(ELDER.x, ELDER.z) + 4.6, ELDER.z);
  pl(0xffa24a, 16, 10, ARCH.x, H(ARCH.x, ARCH.z) + 2.8, ARCH.z);

  /* ---------- grass that sways and bends around the ranger ---------- */
  {
    const w = 0.05, h = 0.5;
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-w, 0, 0, w, 0, 0, -w * 0.6, h * 0.5, 0, w * 0.6, h * 0.5, 0, 0, h, 0]), 3));
    bg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
    bg.setAttribute('color', new THREE.BufferAttribute(new Float32Array([0.5, 0.68, 0.45, 0.5, 0.68, 0.45, 0.78, 0.9, 0.62, 0.78, 0.9, 0.62, 1, 1, 0.82]), 3));
    bg.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
    const gm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    gm.onBeforeCompile = sh => {
      sh.uniforms.uTime = uniforms.uTime; sh.uniforms.uPlayer = uniforms.uPlayer;
      sh.vertexShader = 'uniform float uTime; uniform vec3 uPlayer;\n' + sh.vertexShader.replace('#include <project_vertex>', `
        vec4 wp = instanceMatrix * vec4(transformed, 1.0);
        float bend = transformed.y * transformed.y * 2.6;
        float wv = sin(uTime * 1.6 + wp.x * 0.35 + wp.z * 0.25) * 0.18 + sin(uTime * 2.7 + wp.x * 1.1 - wp.z * 0.7) * 0.05;
        wp.x += wv * bend; wp.z += wv * 0.55 * bend;
        vec2 dp = wp.xz - uPlayer.xz; float dl = length(dp);
        float push = (1.0 - smoothstep(0.0, 1.4, dl));
        wp.xz += (dp / max(dl, 0.001)) * push * bend * 0.9;
        wp.y -= push * bend * 0.35;
        vec4 mvPosition = modelViewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;`);
      // blades are lit from above on both sides, so the back faces don't turn black
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''));
    };
    const grass = new THREE.InstancedMesh(bg, gm, Q.grass);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new V3(), p = new V3(), c = new THREE.Color(), e = new THREE.Euler();
    const gA = new THREE.Color(0x5fbf6a), gB = new THREE.Color(0xa6e07a), gC = new THREE.Color(0x46a38a);
    for (let i = 0; i < Q.grass; i++) {
      let x, z, tries = 0;
      do { const a = R(0, 6.28), r = Math.sqrt(rand()) * 30; x = Math.cos(a) * r; z = Math.sin(a) * r; tries++; }
      while (tries < 8 && (Math.hypot(x - POND.x, z - POND.z) < POND.r + 0.4 || Math.hypot(x - SHRINE.x, z - SHRINE.z) < 2.6));
      p.set(x, H(x, z) - 0.02, z); e.set(R(-0.15, 0.15), R(0, 6.28), R(-0.15, 0.15)); q.setFromEuler(e); const k = R(0.7, 1.5); s.set(k, k * R(0.8, 1.3), k);
      grass.setMatrixAt(i, m4.compose(p, q, s));
      c.copy(gA).lerp(rand() < 0.5 ? gB : gC, rand()); grass.setColorAt(i, c);
    }
    grass.receiveShadow = true;
    grass.frustumCulled = false;
    scene.add(grass);

    // small flowers
    const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshLambertMaterial({ emissive: 0x332244, flatShading: true }), Q.flowers);
    const fc = [0xffffff, 0xffd84a, 0xff9ed0, 0xb9c4ff, 0x9ff0ff].map(h => new THREE.Color(h));
    for (let i = 0; i < Q.flowers; i++) {
      const a = R(0, 6.28), r = Math.sqrt(rand()) * 27, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 0.5) continue;
      p.set(x, H(x, z) + R(0.18, 0.4), z); q.identity(); s.setScalar(R(0.8, 1.4));
      fl.setMatrixAt(i, m4.compose(p, q, s)); fl.setColorAt(i, pick(fc));
    }
    scene.add(fl);
  }

  /* ---------- fireflies ---------- */
  const fireflies = (() => {
    const n = Q.fireflies, p = new Float32Array(n * 3), ph = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const nearPond = i < n * 0.25, a = R(0, 6.28), r = nearPond ? R(0, 6) : Math.sqrt(rand()) * 30;
      const x = (nearPond ? POND.x : 0) + Math.cos(a) * r, z = (nearPond ? POND.z : 0) + Math.sin(a) * r;
      p.set([x, H(x, z) + R(0.4, 4.5), z], i * 3); ph[i] = rand();
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: uniforms.uTime, uPR: { value: o.pixelRatio || 1 }, uColor: { value: new THREE.Color(0xfff27a) } },
      vertexShader: `uniform float uTime, uPR; attribute float aPhase; varying float vA;
        void main(){ vec3 p = position; float t = uTime + aPhase * 40.0;
          p.x += sin(t * 0.6 + aPhase * 6.0) * 0.7; p.y += sin(t * 0.9 + aPhase * 3.0) * 0.45; p.z += cos(t * 0.5 + aPhase * 5.0) * 0.7;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          vA = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(t * 2.2 + aPhase * 20.0), 2.0);
          gl_PointSize = (55.0 * uPR) / -mv.z * (0.5 + vA * 0.7); }`,
      fragmentShader: `uniform vec3 uColor; varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a = a * a;
          gl_FragColor = vec4(uColor * 1.6, a * vA);
          #include <colorspace_fragment>
        }`,
    });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts); return m;
  })();

  /* ---------- the wizard: a real bone rig with skinned robe, sleeves, cape and a floppy hat ---------- */
  const P = { pos: new V3(0, 0, 7), vel: new V3(), vy: 0, grounded: true, facing: Math.PI, walk: 0, swingT: -1, swingHit: false, dizzy: 0, blink: 2, step: 0, land: 0, idleSwing: 4,
    fly: false, mana: 1, flyBlend: 0, cheer: 0, turnRate: 0, lastFacing: Math.PI, wave: 0 };
  const ranger = (() => {
    const root = new THREE.Group(); root.scale.setScalar(0.8); scene.add(root);
    const mat = (c, x) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, x));
    const robeM = mat(0x3446ff), robeIn = mat(0x1d27b8, { side: THREE.DoubleSide }), skinM = mat(0xf2c9a5), bootM = mat(0x4a2f22), pantsM = mat(0x2a2540),
      hatM = mat(0x2430c8), capeM = mat(0xff4a2b, { side: THREE.DoubleSide }), beardM = mat(0xf4f1ea), inkM2 = new THREE.MeshBasicMaterial({ color: 0x15131f }),
      whiteM2 = new THREE.MeshBasicMaterial({ color: 0xffffff }), cheekM = mat(0xff9aa8), woodM = mat(0x8a5a32), strawM = mat(0xe0b35a);

    // bones
    const B = {};
    const bone = (name, parent, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z); b.rotation.set(rx, ry, rz);
      (parent ? B[parent] : root).add(b); B[name] = b; b.userData.rest = new THREE.Euler(rx, ry, rz); return b;
    };
    bone('hips', null, 0, 0.8, 0);
    bone('spine', 'hips', 0, 0.14, 0); bone('chest', 'spine', 0, 0.16, 0); bone('neck', 'chest', 0, 0.16, 0); bone('head', 'neck', 0, 0.1, 0);
    [['L', 1], ['R', -1]].forEach(([s, sd]) => {
      bone('arm' + s, 'chest', 0.25 * sd, 0.1, 0, 0, 0, 0.16 * sd); bone('fore' + s, 'arm' + s, 0, -0.3, 0); bone('hand' + s, 'fore' + s, 0, -0.27, 0);
      bone('thigh' + s, 'hips', 0.12 * sd, -0.02, 0); bone('shin' + s, 'thigh' + s, 0, -0.36, 0); bone('foot' + s, 'shin' + s, 0, -0.36, 0);
    });
    bone('hat0', 'head', 0, 0.5, 0); bone('hat1', 'hat0', 0, 0.2, 0, 0, 0, -0.12); bone('hat2', 'hat1', 0, 0.18, 0, 0, 0, -0.3); bone('hat3', 'hat2', 0, 0.15, 0, 0, 0, -0.42);
    bone('cape0', 'chest', 0, 0.1, -0.21, 0.12); bone('cape1', 'cape0', 0, -0.24, 0); bone('cape2', 'cape1', 0, -0.24, 0); bone('cape3', 'cape2', 0, -0.24, 0);
    bone('beard', 'head', 0, 0.02, 0.2);
    root.updateMatrixWorld(true);
    const bones = Object.values(B), idx = n => bones.indexOf(B[n]);
    const wpos = n => { const v = new V3(); B[n].getWorldPosition(v); return root.worldToLocal(v); };

    // a smooth tube that follows a chain of bones and bends at the joints
    function tube(chain, radii, m, o = {}) {
      const pts = chain.map(wpos); if (o.end) pts.push(o.end);
      const seg = o.seg || 14, per = o.per || 6, rows = (pts.length - 1) * per + 1;
      const P2 = [], N2 = [], SI = [], SW = [], I = [];
      const up = new V3(0, 0, 1), tan = new V3(), nx = new V3(), ny = new V3();
      for (let r = 0; r < rows; r++) {
        const f = r / per, i = Math.min(pts.length - 2, Math.floor(f)), t = f - i;
        const c = new V3().lerpVectors(pts[i], pts[i + 1], t);
        tan.subVectors(pts[i + 1], pts[i]).normalize();
        nx.crossVectors(tan, Math.abs(tan.z) > 0.9 ? new V3(1, 0, 0) : up).normalize(); ny.crossVectors(tan, nx).normalize();
        const rf = f / (pts.length - 1) * (radii.length - 1), ri = Math.min(radii.length - 2, Math.floor(rf)), rad = radii[ri] + (radii[ri + 1] - radii[ri]) * (rf - ri);
        // weights: blend between this bone and the previous one near each joint
        const bi = Math.min(chain.length - 1, i), bn = idx(chain[bi]), bp = idx(chain[Math.max(0, bi - 1)]);
        let w = 1; if (bi > 0 && t < 0.35) w = 0.5 + t / 0.35 * 0.5;
        for (let k = 0; k <= seg; k++) {
          const a = k / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
          const n = new V3().addScaledVector(nx, ca).addScaledVector(ny, sa);
          P2.push(c.x + n.x * rad * (o.flat || 1), c.y + n.y * rad, c.z + n.z * rad); N2.push(n.x, n.y, n.z);
          SI.push(bn, bp, 0, 0); SW.push(w, 1 - w, 0, 0);
        }
      }
      for (let r = 0; r < rows - 1; r++) for (let k = 0; k < seg; k++) { const a = r * (seg + 1) + k, b = a + seg + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
      return skinned(P2, N2, SI, SW, I, m);
    }
    // skinning done in our own small vertex shader, so it runs on WebGL1 and WebGL2 alike
    const boneMats = bones.map(() => new THREE.Matrix4()), bindInv = [], rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    bones.forEach(b => bindInv.push(new THREE.Matrix4().multiplyMatrices(rootInv, b.matrixWorld).invert()));
    const uBones = { value: boneMats }, NB = bones.length;
    const skinPatch = sh => {
      sh.uniforms.uBones = uBones;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nattribute vec4 aSkinI;\nattribute vec4 aSkinW;\nuniform mat4 uBones[${NB}];\nmat4 skinMat() { return aSkinW.x * uBones[int(aSkinI.x)] + aSkinW.y * uBones[int(aSkinI.y)] + aSkinW.z * uBones[int(aSkinI.z)]; }`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize((skinMat() * vec4(normal, 0.0)).xyz);')
        .replace('#include <begin_vertex>', 'vec3 transformed = (skinMat() * vec4(position, 1.0)).xyz;');
    };
    const skinCache = new Map();
    const skinMat = m => {
      if (skinCache.has(m)) return skinCache.get(m);
      const c = m.clone(); c.onBeforeCompile = skinPatch; c.customProgramCacheKey = () => 'skin' + NB; skinCache.set(m, c); return c;
    };
    const depthSkin = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); depthSkin.onBeforeCompile = skinPatch; depthSkin.customProgramCacheKey = () => 'skind' + NB;
    function skinned(P2, N2, SI, SW, I, m) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3));
      g.setAttribute('aSkinI', new THREE.Float32BufferAttribute(SI, 4)); g.setAttribute('aSkinW', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(I);
      const s = new THREE.Mesh(g, skinMat(m)); s.castShadow = true; s.frustumCulled = false; s.customDepthMaterial = depthSkin; root.add(s); return s;
    }
    const tmpM = new THREE.Matrix4();
    function updateSkin() {
      root.updateMatrixWorld(true); rootInv.copy(root.matrixWorld).invert();
      bones.forEach((b, i) => boneMats[i].multiplyMatrices(tmpM.multiplyMatrices(rootInv, b.matrixWorld), bindInv[i]));
    }
    // torso, sleeves and legs
    tube(['hips', 'spine', 'chest', 'neck'], [0.25, 0.27, 0.27, 0.15], robeM, { end: wpos('neck').add(new V3(0, 0.05, 0)), per: 5 });
    ['L', 'R'].forEach(s => {
      tube(['arm' + s, 'fore' + s], [0.075, 0.07, 0.115], robeM, { end: wpos('hand' + s).add(new V3(0, 0.02, 0)), per: 6, seg: 12 });
      tube(['thigh' + s, 'shin' + s], [0.085, 0.07, 0.06], pantsM, { end: wpos('foot' + s), per: 5, seg: 10 });
    });
    // the robe skirt: rides the hips, and its front and back follow the legs
    (() => {
      const seg = 26, rows = 9, P2 = [], N2 = [], SI = [], SW = [], I = [], hi = idx('hips'), tl = idx('thighL'), tr = idx('thighR');
      for (let r = 0; r < rows; r++) {
        const v = r / (rows - 1), y = 0.84 - v * 0.7, rad = 0.255 + v * v * 0.2 + v * 0.03;
        for (let k = 0; k <= seg; k++) {
          const a = k / seg * Math.PI * 2, x = Math.sin(a) * rad, z = Math.cos(a) * rad;
          P2.push(x, y + Math.sin(a * 5) * 0.012 * v, z); N2.push(Math.sin(a), 0.25, Math.cos(a));
          const sideL = Math.min(1, Math.max(0, 0.5 + x / rad * 0.9)), legW = Math.min(0.85, v * 1.05);
          SI.push(hi, tl, tr, 0); SW.push(1 - legW, legW * sideL, legW * (1 - sideL), 0);
        }
      }
      for (let r = 0; r < rows - 1; r++) for (let k = 0; k < seg; k++) { const a = r * (seg + 1) + k, b = a + seg + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
      skinned(P2, N2, SI, SW, I, robeM);
      // inner lining so the hem reads from below
      const inner = skinned(P2.map((q, i) => i % 3 === 1 ? q : q * 0.97), N2.map(q => -q), SI, SW, I, robeIn); inner.castShadow = false;
    })();
    // the cape: a strip down a chain of four bones, with a little spring in each
    (() => {
      const ch = ['cape0', 'cape1', 'cape2', 'cape3'], pts = ch.map(wpos), last = pts[3].clone().add(new V3(0, -0.22, -0.02)); pts.push(last);
      const per = 4, rows = (pts.length - 1) * per + 1, cols = 8, P2 = [], N2 = [], SI = [], SW = [], I = [];
      for (let r = 0; r < rows; r++) {
        const f = r / per, i = Math.min(pts.length - 2, Math.floor(f)), t = f - i, c = new V3().lerpVectors(pts[i], pts[i + 1], t), v = r / (rows - 1);
        const half = 0.2 + v * 0.17, bi = Math.min(3, i), bp = Math.max(0, bi - 1); let w = 1; if (bi > 0 && t < 0.4) w = 0.5 + t / 0.4 * 0.5;
        for (let k = 0; k <= cols; k++) {
          const u = k / cols * 2 - 1; P2.push(c.x + u * half, c.y, c.z - Math.cos(u * 1.4) * 0.05 * (1 - v * 0.5)); N2.push(0, 0, -1);
          SI.push(idx(ch[bi]), idx(ch[bp]), 0, 0); SW.push(w, 1 - w, 0, 0);
        }
      }
      for (let r = 0; r < rows - 1; r++) for (let k = 0; k < cols; k++) { const a = r * (cols + 1) + k, b = a + cols + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
      skinned(P2, N2, SI, SW, I, capeM);
    })();
    // a floppy hat: rigid brim, skinned cone that bends down a bone chain
    const attach = (n, geo, m, x, y, z, shadow = true) => { const o2 = new THREE.Mesh(geo, m); o2.position.set(x, y, z); o2.castShadow = shadow; B[n].add(o2); return o2; };
    attach('hat0', new THREE.CylinderGeometry(0.56, 0.6, 0.05, 32), hatM, 0, -0.02, 0);
    const band = attach('hat0', new THREE.TorusGeometry(0.3, 0.035, 8, 28), M.gold, 0, 0.06, 0); band.rotation.x = Math.PI / 2;
    tube(['hat0', 'hat1', 'hat2', 'hat3'], [0.31, 0.22, 0.13, 0.06, 0.012], hatM, { end: wpos('hat3').add(new V3(-0.05, 0.14, 0)), per: 5, seg: 16 });
    const star = attach('hat3', G.oct, glowMat(0xffe27a, { emissive: 0xffc93a, emissiveIntensity: 2.4 }), -0.05, 0.17, 0); star.scale.setScalar(0.085);
    // head and face
    const headM = attach('head', new THREE.SphereGeometry(0.33, 28, 20), skinM, 0, 0.24, 0);
    const face = new THREE.Group(); face.position.set(0, 0.24, 0); B.head.add(face);
    const eyes = [-0.115, 0.115].map(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), inkM2); e.position.set(x, 0.05, 0.29); e.scale.set(1, 1.3, 0.6); face.add(e);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), whiteM2); gl.position.set(0.02, 0.025, 0.04); e.add(gl); return e; });
    const brows = [-0.12, 0.12].map(x => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.03), inkM2); b.position.set(x, 0.16, 0.285); b.rotation.z = x > 0 ? -0.12 : 0.12; face.add(b); return b; });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), mat(0xf0b593)); nose.position.set(0, -0.02, 0.33); face.add(nose);
    [-0.2, 0.2].forEach(x => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), cheekM); c.position.set(x, -0.04, 0.26); c.scale.set(1, 0.6, 0.4); face.add(c); });
    const mustache = [-1, 1].map(sd => { const m2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.1, 4, 8), beardM); m2.position.set(0.075 * sd, -0.08, 0.31); m2.rotation.z = sd * 1.25; face.add(m2); return m2; });
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), mat(0x7a2a3a)); mouth.position.set(0, -0.13, 0.3); mouth.scale.set(1, 0.3, 0.5); face.add(mouth);
    // beard: a soft cone on its own bone, so it sways
    const beard = attach('beard', new THREE.ConeGeometry(0.2, 0.36, 18), beardM, 0, -0.12, 0.05); beard.rotation.x = Math.PI; beard.scale.set(1, 1, 0.55);
    attach('beard', new THREE.SphereGeometry(0.2, 16, 12), beardM, 0, 0.03, 0.04).scale.set(1, 0.6, 0.55);
    // hands, boots, belt, jar, scarf
    ['L', 'R'].forEach(s => { attach('hand' + s, new THREE.SphereGeometry(0.07, 12, 10), skinM, 0, -0.03, 0);
      const b = attach('foot' + s, new THREE.SphereGeometry(0.1, 14, 10), bootM, 0, 0.03, 0.05); b.scale.set(1, 0.7, 1.55); });
    const belt = attach('hips', new THREE.TorusGeometry(0.265, 0.03, 8, 28), M.gold, 0, 0.04, 0); belt.rotation.x = Math.PI / 2;
    const buckle = attach('hips', new THREE.BoxGeometry(0.09, 0.08, 0.03), M.gold, 0, 0.04, 0.27);
    const jar = attach('hips', new THREE.CylinderGeometry(0.08, 0.08, 0.16, 12), std(0xd8f3ff, { transparent: true, opacity: 0.4, roughness: 0.1 }), -0.3, -0.04, 0.1, false);
    attach('hips', new THREE.CylinderGeometry(0.055, 0.055, 0.045, 10), bootM, -0.3, 0.06, 0.1);
    const jarGlow = attach('hips', new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0 }), -0.3, -0.05, 0.1, false);
    const scarf = attach('neck', new THREE.TorusGeometry(0.15, 0.055, 8, 20), M.gold, 0, 0.02, 0); scarf.rotation.x = Math.PI / 2;
    // the net, held in the right hand
    const net = new THREE.Group(); net.position.set(0, -0.02, 0); B.handR.add(net);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.3, 8), woodM); shaft.position.y = -0.45; shaft.castShadow = true; net.add(shaft);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.028, 8, 28), M.gold); hoop.position.y = -1.38; hoop.castShadow = true; net.add(hoop);
    const bag = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.52, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.5 }));
    bag.position.set(0, -1.38, -0.26); bag.rotation.x = -Math.PI / 2; net.add(bag);
    const hoopGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd86a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
    hoopGlow.scale.setScalar(1.1); hoop.add(hoopGlow);
    // the broom, which appears when he takes off
    const broom = new THREE.Group(); broom.position.set(0, 0.62, 0.05); root.add(broom); broom.visible = false;
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.9, 8), woodM); stick.rotation.x = Math.PI / 2; stick.castShadow = true; broom.add(stick);
    const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.62, 14), strawM); bristles.rotation.x = Math.PI / 2; bristles.position.z = -1.15; bristles.castShadow = true; broom.add(bristles);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.025, 6, 14), capeM); tie.position.z = -0.86; broom.add(tie);
    const tipGem = new THREE.Mesh(G.oct, glowMat(0x7dfcff, { emissive: 0x39d8ff, emissiveIntensity: 2.6 })); tipGem.scale.setScalar(0.07); tipGem.position.z = 0.98; broom.add(tipGem);
    // dizzy stars
    const dizzy = new THREE.Group(); dizzy.position.y = 0.75; B.head.add(dizzy); dizzy.visible = false;
    for (let k = 0; k < 3; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffe27a, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(Math.cos(k * 2.09) * 0.38, 0, Math.sin(k * 2.09) * 0.38); s.scale.setScalar(0.24); dizzy.add(s); }

    // pose blending: each bone eases toward a target made of rest pose plus offsets
    const tgt = {}; bones.forEach(b => { tgt[b.name] = new V3(); });
    const eul = new THREE.Euler(), qt = new THREE.Quaternion();
    function setPose(dt, rate = 14) {
      const k = 1 - Math.exp(-dt * rate);
      for (const b of bones) {
        if (b.name.startsWith('cape') || b.name.startsWith('hat') && b.name !== 'hat0' || b.name === 'beard') continue;
        const r = b.userData.rest, o2 = tgt[b.name]; eul.set(r.x + o2.x, r.y + o2.y, r.z + o2.z); qt.setFromEuler(eul); b.quaternion.slerp(qt, k);
      }
    }
    // springs for cape, hat tip and beard
    const springs = {};
    const spring = (name, target, dt, stiff = 60, damp = 8, axis = 'x') => {
      const s = springs[name + axis] || (springs[name + axis] = { a: 0, v: 0 });
      s.v += (target - s.a) * stiff * dt; s.v *= Math.exp(-damp * dt); s.a += s.v * dt;
      const r = B[name].userData.rest; B[name].rotation[axis] = r[axis] + s.a;
    };
    return { root, B, eyes, brows, mouth, jar, jarGlow, hoop, hoopGlow, net, broom, dizzy, star, tgt, setPose, spring, tipGem, head: B.head, updateSkin };
  })();

  /* ---------- particles ---------- */
  const parts = [];
  for (let i = 0; i < 220; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.visible = false; scene.add(s); parts.push({ s, v: new V3(), life: 0, max: 1, size: 0.3, g: 0 });
  }
  let pi = 0;
  function emit(pos, color, n, o2 = {}) {
    for (let k = 0; k < n; k++) {
      const p = parts[pi = (pi + 1) % parts.length];
      p.s.visible = true; p.s.position.copy(pos);
      p.s.material.color.set(color); p.s.material.blending = o2.dust ? THREE.NormalBlending : THREE.AdditiveBlending; p.s.material.opacity = o2.dust ? 0.5 : 1;
      const sp = o2.speed ?? 3, a = R(0, 6.28), up = o2.up ?? 0.6;
      p.v.set(Math.cos(a) * sp * R(0.3, 1), R(0.2, 1) * sp * up, Math.sin(a) * sp * R(0.3, 1));
      p.life = 0; p.max = o2.life ?? R(0.5, 0.9); p.size = o2.size ?? R(0.18, 0.36); p.g = o2.g ?? -3;
    }
  }
  function updateParts(dt) {
    for (const p of parts) {
      if (!p.s.visible) continue;
      p.life += dt; if (p.life >= p.max) { p.s.visible = false; continue; }
      p.v.y += p.g * dt; p.v.multiplyScalar(Math.exp(-dt * 2));
      p.s.position.addScaledVector(p.v, dt);
      const k = 1 - p.life / p.max; p.s.scale.setScalar(p.size * (0.4 + k)); p.s.material.opacity = k * (p.s.material.blending === THREE.NormalBlending ? 0.5 : 1);
    }
  }

  // expanding rings for catches and take-offs
  const ringTex = (() => {
    const n = 128, d = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const r = Math.hypot((x + 0.5) / n * 2 - 1, (y + 0.5) / n * 2 - 1), a = Math.max(0, 1 - Math.abs(r - 0.82) / 0.14);
      const i = (y * n + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(a * a * 255);
    }
    const t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  })();
  const rings = [];
  for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; scene.add(s); rings.push({ s, life: 0, max: 0.55, size: 2.4 }); }
  let ri2 = 0;
  function ring(pos, color, size = 2.4) { const r = rings[ri2 = (ri2 + 1) % rings.length]; r.s.visible = true; r.s.position.copy(pos); r.s.material.color.set(color); r.life = 0; r.size = size; }
  function updateRings(dt) { for (const r of rings) { if (!r.s.visible) continue; r.life += dt; const k = r.life / r.max; if (k >= 1) { r.s.visible = false; continue; } const e = 1 - Math.pow(1 - k, 3); r.s.scale.setScalar(0.2 + e * r.size); r.s.material.opacity = 1 - k; } }

  /* ---------- the bugs ---------- */
  const bugs = [];
  const shellGeo = new THREE.SphereGeometry(0.22, 18, 12), headGeo = new THREE.SphereGeometry(0.13, 14, 10), eyeGeo = new THREE.SphereGeometry(0.06, 10, 8), pupilGeo = new THREE.SphereGeometry(0.032, 8, 6), wingGeo = new THREE.PlaneGeometry(0.34, 0.17), antGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.22, 4);
  const inkM = new THREE.MeshBasicMaterial({ color: 0x15131f }), whiteM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const wingM = new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
  const bugMats = {}; Object.entries(TYPES).forEach(([k, t]) => { bugMats[k] = std(t.color, { roughness: 0.3, metalness: 0.15, emissive: t.color, emissiveIntensity: k === 'gold' ? 0.9 : 0.35 }); });
  const wireM = new THREE.MeshBasicMaterial({ color: 0x7dffb0, wireframe: true, transparent: true, opacity: 0.8 });
  const butterflyM = [glowMat(0xff8fd0, { emissiveIntensity: 0.55, side: THREE.DoubleSide, roughness: 0.6 }), glowMat(0xffc4e6, { emissiveIntensity: 0.5, side: THREE.DoubleSide, roughness: 0.6 })];
  const wingShape = new THREE.CircleGeometry(0.3, 16);

  function makeBugMesh(type) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const o2 = { g, body, wings: [] };
    if (type === 'feature') {
      const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.3, 4, 8), inkM); b.rotation.x = Math.PI / 2; body.add(b);
      [-1, 1].forEach(sd => {
        const w = new THREE.Group(); body.add(w);
        const a = new THREE.Mesh(wingShape, butterflyM[0]); a.scale.set(1.15, 0.85, 1); a.position.set(0.3 * sd, 0, 0.08); a.rotation.x = -Math.PI / 2; w.add(a);
        const c = new THREE.Mesh(wingShape, butterflyM[1]); c.scale.set(0.75, 0.6, 1); c.position.set(0.22 * sd, 0, -0.17); c.rotation.x = -Math.PI / 2; w.add(c);
        w.userData.sd = sd; o2.wings.push(w);
      });
      const hd = new THREE.Mesh(eyeGeo, inkM); hd.position.z = 0.2; body.add(hd);
      [-1, 1].forEach(sd => { const e = new THREE.Mesh(pupilGeo, whiteM); e.position.set(0.035 * sd, 0.03, 0.24); e.scale.setScalar(0.9); body.add(e); });
    } else {
      const shell = new THREE.Mesh(shellGeo, bugMats[type]); shell.scale.set(1, 0.72, 1.25); shell.castShadow = true; body.add(shell); o2.shell = shell;
      if (type === 'heisen') { const w = new THREE.Mesh(shellGeo, wireM); w.scale.set(1.12, 0.84, 1.38); body.add(w); o2.wire = w; }
      [[0.09, 0.12, 0.02], [-0.1, 0.11, -0.1], [0.05, 0.1, -0.2]].forEach(([x, y, z]) => { const s = new THREE.Mesh(pupilGeo, inkM); s.position.set(x, y, z); s.scale.set(1.2, 0.4, 1.2); body.add(s); });
      const hd = new THREE.Mesh(headGeo, inkM); hd.position.set(0, 0.02, 0.27); body.add(hd);
      [-1, 1].forEach(sd => {
        const e = new THREE.Mesh(eyeGeo, whiteM); e.position.set(0.065 * sd, 0.08, 0.35); body.add(e);
        const p = new THREE.Mesh(pupilGeo, inkM); p.position.set(0.01 * sd, 0, 0.045); e.add(p);
        const an = new THREE.Mesh(antGeo, inkM); an.position.set(0.05 * sd, 0.2, 0.33); an.rotation.set(0.6, 0, -0.5 * sd); body.add(an);
        const w = new THREE.Group(); w.position.set(0.02 * sd, 0.13, -0.02); body.add(w);
        const wm = new THREE.Mesh(wingGeo, wingM); wm.position.x = 0.17 * sd; wm.rotation.x = -Math.PI / 2; w.add(wm);
        w.userData.sd = sd; o2.wings.push(w);
      });
      if (type === 'gold') { const st = new THREE.Mesh(G.oct, glowMat(0xfff3a0, { emissiveIntensity: 2.5 })); st.scale.setScalar(0.09); st.position.set(0, 0.32, 0); body.add(st); o2.star = st; }
      if (type === 'fast') { [-0.08, 0.08].forEach(y => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.35), whiteM); l.position.set(0.18, y, -0.45); body.add(l); }); }
    }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: TYPES[type].color, transparent: true, opacity: type === 'gold' ? 0.95 : 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.scale.setScalar(type === 'gold' ? 2.4 : 1.5); g.add(glow); o2.glow = glow;
    body.scale.setScalar(type === 'feature' ? 1.25 : 1.3);
    scene.add(g);
    return o2;
  }

  function randomSpot(minFromPlayer = 0, maxR = 21) {
    for (let t = 0; t < 30; t++) {
      const a = R(0, 6.28), r = Math.sqrt(rand()) * maxR, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 1) continue;
      if (Math.hypot(x - P.pos.x, z - P.pos.z) < minFromPlayer) continue;
      if (obstacles.some(ob => Math.hypot(x - ob.x, z - ob.z) < ob.r + 0.6)) continue;
      return { x, z };
    }
    return { x: R(-8, 8), z: R(-8, 8) };
  }
  function newTarget(b) {
    const s = randomSpot(0, 21), T = TYPES[b.type];
    b.t.set(s.x, H(s.x, s.z) + R(T.fly[0], T.fly[1]), s.z);
  }
  function spawnBug(type, near) {
    const m = makeBugMesh(type), T = TYPES[type];
    const s = near || randomSpot(6, 19);
    const b = { type, m, p: new V3(), t: new V3(), state: 'enter', age: 0, life: T.life * R(0.85, 1.15), hover: 0, ph: R(0, 6), seed: R(0, 100), tele: 0, cool: 0, k: 0 };
    b.t.set(s.x, H(s.x, s.z) + R(T.fly[0], T.fly[1]), s.z);
    b.p.set(s.x + R(-4, 4), b.t.y + R(7, 10), s.z + R(-4, 4));
    m.g.position.copy(b.p);
    bugs.push(b);
    if (S.running && type !== 'feature' && rand() < 0.38) say(b, pick(SAYS[type]), 2.6);
    if (S.running && type === 'feature' && rand() < 0.5) say(b, pick(SAYS.feature), 2.4);
    return b;
  }
  function removeBug(b) {
    scene.remove(b.m.g);
    b.m.g.traverse(x => { if (x.isSprite) x.material.dispose(); });
    const i = bugs.indexOf(b); if (i >= 0) bugs.splice(i, 1);
  }
  function say(b, text, life) { hooks.label({ text, cls: 'say', life, pos: () => b.m.g.position.clone().add(new V3(0, 0.75, 0)), alive: () => bugs.includes(b) && b.state !== 'caught' }); }
  const lerpAngle = (a, b, k) => { let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };

  // when the wizard takes to the sky, the swarm rises with them (each bug a little differently)
  let skyLift = 0;
  const liftOf = b => b.type === 'gold' ? 0.45 : b.type === 'feature' ? 0.85 : 0.82 + ((b.seed * 7.13) % 1) * 0.2;
  function updateBugs(dt) {
    const pp = P.pos;
    const liftT = P.fly ? Math.max(0, Math.min(7.5, pp.y - H(pp.x, pp.z) - 1.2)) : 0;
    skyLift += (liftT - skyLift) * (1 - Math.exp(-dt * (liftT > skyLift ? 1.5 : 0.9)));
    for (let i = bugs.length - 1; i >= 0; i--) {
      const b = bugs[i], T = TYPES[b.type], g = b.m.g;
      b.age += dt; b.ph += dt; b.cool -= dt;
      const flapF = b.type === 'feature' ? 9 : 38, flapA = b.type === 'feature' ? 0.9 : 0.75;
      b.m.wings.forEach(w => { w.rotation.z = Math.sin(time * flapF + b.seed) * flapA * w.userData.sd; });
      if (b.m.star) b.m.star.rotation.y += dt * 4;
      if (b.m.wire) {
        const f = Math.sin(time * 23 + b.seed) + Math.sin(time * 7.3 + b.seed * 2);
        b.m.shell.visible = f > -1.1; b.m.wire.visible = f < 0.4;
      }
      if (b.state === 'caught') {
        b.k += dt / 0.45;
        const jarPos = ranger.jar.getWorldPosition(new V3());
        g.position.lerp(jarPos, Math.min(1, dt * 9)); g.scale.setScalar(Math.max(0.05, 1 - b.k)); g.rotation.y += dt * 12;
        if (b.k >= 1) removeBug(b);
        continue;
      }
      if (b.state === 'freed') {
        b.k += dt; b.p.y += dt * 6; b.p.x += dt * 2; g.position.copy(b.p); g.rotation.y += dt * 6;
        if (b.k > 1.3) removeBug(b);
        continue;
      }
      if (b.state === 'leave') {
        b.p.y += dt * 4.5; b.p.x += b.t.x * dt; b.p.z += b.t.z * dt; g.position.copy(b.p);
        b.m.glow.material.opacity *= Math.exp(-dt * 1.5);
        if (b.p.y > H(b.p.x, b.p.z) + 14) { if (S.running && b.type !== 'feature') S.escaped++; removeBug(b); }
        continue;
      }
      let speed = T.speed * (S.running ? 1 + S.t / 150 : 0.7);
      const dx = b.p.x - pp.x, dz = b.p.z - pp.z, dist = Math.hypot(dx, dz);
      if (b.state === 'roam' && S.running && b.age > b.life) {
        b.p.y += skyLift * liftOf(b); b.state = 'leave'; const a = Math.atan2(b.p.z, b.p.x); b.t.set(Math.cos(a) * 2.5, 0, Math.sin(a) * 2.5); continue;
      }
      if ((b.state === 'roam' || b.state === 'enter') && S.running) {
        if (b.type === 'fast' && dist < 5.5) {
          const k = 6 / Math.max(dist, 0.1); let tx = b.p.x + dx * k, tz = b.p.z + dz * k; const r = Math.hypot(tx, tz);
          if (r > 21) { tx *= 21 / r; tz *= 21 / r; }
          b.t.set(tx, H(tx, tz) + R(TYPES.fast.fly[0], TYPES.fast.fly[1]), tz); b.hover = 0; speed *= 1.3;
        }
        if (b.type === 'heisen' && dist < 3.4 && b.tele < 2 && b.cool <= 0) {
          emit(g.position, 0xb26bff, 14, { speed: 4 }); emit(g.position, 0x7dffb0, 8, { speed: 3 });
          const s = randomSpot(9, 20); b.p.set(s.x, H(s.x, s.z) + R(1, 2), s.z); newTarget(b);
          b.tele++; b.cool = 1.6; b.state = 'roam'; hooks.sound('glitch'); emit(b.p, 0xb26bff, 12, { speed: 3 });
          say(b, b.tele === 1 ? "can't reproduce me" : 'fine, you win', 2);
        }
        if (b.type === 'feature' && b.hover <= 0 && dist < 9 && rand() < dt * 0.6) b.t.set(pp.x + R(-1, 1), H(pp.x, pp.z) + R(1.2, 1.8), pp.z + R(-1, 1));
      }
      if (b.hover > 0) b.hover -= dt;
      else {
        const v = new V3().subVectors(b.t, b.p), d = v.length(), mult = b.state === 'enter' ? 1.8 : 1;
        if (d < 0.5) { if (b.state === 'enter') { b.state = 'roam'; emit(b.p, TYPES[b.type].color, 6, { speed: 1.5 }); } b.hover = b.type === 'fast' ? R(0.1, 0.4) : R(0.4, 1.4); newTarget(b); }
        else {
          b.p.addScaledVector(v, Math.min(d, speed * mult * dt) / d);
          g.rotation.y = lerpAngle(g.rotation.y, Math.atan2(v.x, v.z), Math.min(1, dt * 6));
        }
      }
      g.position.set(b.p.x, b.p.y + skyLift * liftOf(b) + Math.sin(b.ph * 3) * 0.12, b.p.z);
      b.m.glow.material.opacity = (b.type === 'gold' ? 0.75 : 0.45) + Math.sin(b.ph * 5) * 0.15;
      if (b.type === 'gold' && rand() < dt * 10) emit(g.position, 0xffe27a, 1, { speed: 0.6, life: 0.7, size: 0.16, g: -1 });
    }
  }

  /* ---------- game state ---------- */
  const S = { running: false, t: 0, score: 0, jar: 0, gold: 0, escaped: 0, netted: 0, heisen: 0, combo: 0, lastCatch: -9, spawnT: 0, goldSpawned: 0, hudT: 0 };
  let baseFov = 50, camNear = 1, deck = [], seen = new Set(), time = 0, camYaw = 0, idleYaw = Math.PI + 0.5, shake = 0, camPull = 1;
  // camera: smoothed yaw and pitch, and a blend between the view behind the wizard (0) and through their eyes (1)
  let view = 'third', vb = 0, camYawT = 0, pitch = -0.04, pitchT = -0.04, turnV = 0, roll = 0, eyeY = 0, bobT = 0;
  const tpPos = new V3(0, 6, 16), tpLook = new V3(0, 1, 0), eye = new V3(), fpLook = new V3(), mixLook = new V3();
  const input = { x: 0, y: 0, jump: false, jumpHeld: false, down: false, swing: false, turn: 0, yawDelta: 0, pitchDelta: 0 };
  const look = new V3(0, 1, 0);

  function drawFact(gold) {
    if (!deck.length) deck = shuffle(FACTS.map((_, i) => i).filter(i => !seen.has(i)));
    if (!deck.length) deck = shuffle(FACTS.map((_, i) => i));
    let k = 0;
    if (gold) { const g = deck.findIndex(i => FACTS[i][0] === 'life'); if (g >= 0) k = g; }
    const i = deck.splice(k, 1)[0]; seen.add(i); return i;
  }
  const hud = () => hooks.hud({ score: S.score, jar: S.jar, facts: seen.size, total: FACTS.length, time: Math.ceil(Math.max(0, DURATION - S.t)), combo: S.combo, mana: P.mana, fly: P.fly });

  function tryCatch() {
    const f = new V3(Math.sin(P.facing), 0, Math.cos(P.facing));
    const hits = [];
    for (const b of bugs) {
      if (b.state !== 'roam' && b.state !== 'enter') continue;
      const gp = b.m.g.position, dx = gp.x - P.pos.x, dz = gp.z - P.pos.z, d = Math.hypot(dx, dz), dy = gp.y - P.pos.y;
      if (dy < (P.fly ? -1.6 : -0.3) || dy > 2.8 || d > 2.6) continue;
      if (d > 0.9 && (dx * f.x + dz * f.z) / d < 0.25) continue;
      hits.push(b);
    }
    if (!S.running) return hits.length;
    let caughtAny = false, lastFact = -1, gold = false;
    for (const b of hits) {
      const T = TYPES[b.type], at = b.m.g.position.clone();
      if (b.type === 'feature') {
        S.score += T.pts; S.netted++; S.combo = 0; P.dizzy = 1.1; b.p.copy(b.m.g.position); b.state = 'freed'; b.k = 0;
        emit(at, 0xff8fd0, 16, { speed: 3 }); hooks.sound('bad'); hooks.shake(); shake = 0.35;
        hooks.label({ text: "−20 · that's a feature", cls: 'pop bad', life: 1.2, pos: () => at.clone().add(new V3(0, 0.6, 0)), rise: true });
        continue;
      }
      S.combo = S.t - S.lastCatch < 3.5 ? Math.min(S.combo + 1, 5) : 1; S.lastCatch = S.t;
      const mult = Math.min(S.combo, 3), pts = T.pts * mult;
      S.score += pts; S.jar++; caughtAny = true;
      if (b.type === 'gold') { S.gold++; gold = true; }
      if (b.type === 'heisen') S.heisen++;
      b.state = 'caught'; b.k = 0;
      emit(at, T.color, 22, { speed: 4.5 }); emit(at, 0xffffff, 10, { speed: 2.5 }); ring(at, T.color, b.type === 'gold' ? 3.6 : 2.4); P.cheer = 0.7;
      lastFact = drawFact(b.type === 'gold');
      const txt = `+${pts}${mult > 1 ? ` · combo ×${mult}` : ''}`;
      hooks.label({ text: b.type === 'gold' ? `+${pts} · golden!` : txt, cls: b.type === 'gold' ? 'pop gold' : 'pop good', life: 1.1, pos: () => at.clone().add(new V3(0, 0.6, 0)), rise: true });
    }
    if (caughtAny) {
      hooks.sound(gold ? 'gold' : 'catch', S.combo);
      const [tag, text] = FACTS[lastFact];
      hooks.fact({ tag, label: TAG[tag], text, gold, n: seen.size, total: FACTS.length });
    }
    if (hits.length) hud();
    return hits.length;
  }

  function updatePlayer(dt) {
    const pos = P.pos, live = S.running;
    // movement relative to the camera
    let ix = live ? input.x : 0, iy = live ? input.y : 0; const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    const spd = P.dizzy > 0 ? 3.2 : P.fly ? 9.2 : 6.6;
    const moving = Math.hypot(ix, iy) > 0.05, k = 1 - Math.exp(-dt * (P.fly ? 3.6 : moving ? 10 : 13));
    P.vel.x += ((ix * rx + iy * fx) * spd - P.vel.x) * k;
    P.vel.z += ((ix * rz + iy * fz) * spd - P.vel.z) * k;
    pos.x += P.vel.x * dt; pos.z += P.vel.z * dt;
    const ground = H(pos.x, pos.z);
    for (const ob of obstacles) {
      if (P.fly && pos.y > ground + 3.2) continue; // fly over rocks and stones
      const dx = pos.x - ob.x, dz = pos.z - ob.z, d = Math.hypot(dx, dz), m = ob.r + 0.35;
      if (d < m && d > 1e-4) { pos.x = ob.x + dx / d * m; pos.z = ob.z + dz / d * m; }
    }
    const r = Math.hypot(pos.x, pos.z); if (r > ARENA) { pos.x *= ARENA / r; pos.z *= ARENA / r; }
    // jump, then tap jump again in the air to hop on the broom
    if (live && input.jump) {
      if (P.grounded) { P.vy = 7.4; P.grounded = false; hooks.sound('jump'); }
      else if (!P.fly && P.mana > 0.15) {
        P.fly = true; P.vy = Math.max(P.vy, 3); hooks.sound('fly');
        emit(pos.clone().add(new V3(0, 0.6, 0)), 0x9ff3ff, 22, { speed: 4 }); emit(pos.clone().add(new V3(0, 0.6, 0)), 0xffe27a, 12, { speed: 3 }); ring(pos.clone().add(new V3(0, 0.55, 0)), 0x9ff3ff);
      }
    }
    input.jump = false;
    if (P.fly) {
      const want = live && input.jumpHeld ? 4.6 : live && input.down ? -8.5 : -1.1;
      P.vy += (want - P.vy) * Math.min(1, dt * 3);
      if (pos.y > ground + 8.5) P.vy = Math.min(P.vy, 0);
      P.mana = Math.max(0, P.mana - dt * (input.jumpHeld ? 0.13 : 0.08));
      if (P.mana <= 0) { P.fly = false; hooks.sound('poof'); emit(pos.clone().add(new V3(0, 0.6, 0)), 0x9ff3ff, 10, { speed: 2 }); }
      // a sparkly trail behind the broom
      if (rand() < dt * 40) {
        const back = new V3(-Math.sin(P.facing), 0, -Math.cos(P.facing)).multiplyScalar(1.1 * 0.8);
        emit(pos.clone().add(back).add(new V3(R(-0.1, 0.1), 0.5, R(-0.1, 0.1))), rand() < 0.5 ? 0x9ff3ff : 0xffe27a, 1, { speed: 0.5, life: R(0.5, 0.9), size: R(0.14, 0.26), g: 0.4 });
      }
    } else {
      P.vy -= 21 * dt;
      if (P.grounded) P.mana = Math.min(1, P.mana + dt * 0.28);
    }
    pos.y += P.vy * dt;
    if (pos.y <= ground) {
      if (!P.grounded && P.vy < -4) { emit(new V3(pos.x, ground + 0.1, pos.z), 0xe8dcc8, 10, { dust: true, speed: 2.4, up: 0.3, g: 0, size: 0.45 }); P.land = 0.22; hooks.sound('land'); }
      if (P.fly) { P.fly = false; emit(new V3(pos.x, ground + 0.4, pos.z), 0x9ff3ff, 10, { speed: 2 }); }
      pos.y = ground; P.vy = 0; P.grounded = true;
    } else if (pos.y > ground + 0.05) P.grounded = false;
    // swing the net
    if (live && input.swing && P.swingT < 0) { P.swingT = 0; P.swingHit = false; hooks.sound('swing'); }
    input.swing = false;
    if (!live) { P.idleSwing -= dt; if (P.idleSwing <= 0 && P.swingT < 0) { if (rand() < 0.5) { P.swingT = 0; P.swingHit = true; } else P.wave = 1.6; P.idleSwing = R(4, 7); } }
    const hs = Math.hypot(P.vel.x, P.vel.z);
    if (vb > 0.5) P.facing = camYaw + Math.PI;
    else if (hs > 0.4) P.facing = lerpAngle(P.facing, Math.atan2(P.vel.x, P.vel.z), 1 - Math.exp(-dt * (P.fly ? 6 : 12)));
    let dF = P.facing - P.lastFacing; dF = Math.atan2(Math.sin(dF), Math.cos(dF)); P.lastFacing = P.facing;
    P.turnRate += (dF / Math.max(dt, 1e-3) - P.turnRate) * Math.min(1, dt * 6);
    P.dizzy = Math.max(0, P.dizzy - dt); P.cheer = Math.max(0, P.cheer - dt); P.wave = Math.max(0, P.wave - dt);
    P.walk += dt * hs * (P.fly ? 0 : 2.3);
    P.flyBlend += ((P.fly ? 1 : 0) - P.flyBlend) * Math.min(1, dt * 6);

    /* ---------- animation: blend poses on the bone rig ---------- */
    const W = ranger, T = W.tgt, walkK = P.fly ? 0 : Math.min(1, hs / 5), air = !P.grounded && !P.fly, fb = P.flyBlend;
    const set = (n, x, y = 0, z = 0) => T[n].set(x, y, z);
    const add = (n, x, y = 0, z = 0) => { T[n].x += x; T[n].y += y; T[n].z += z; };
    Object.values(T).forEach(v => v.set(0, 0, 0));
    const t = time, ph = P.walk, br = Math.sin(t * 2.1);
    // idle: breathing, a slow weight shift, relaxed arms; the net rests on the shoulder
    set('spine', 0.03 + br * 0.015, 0, Math.sin(t * 0.8) * 0.025); set('chest', br * 0.025);
    set('head', -0.04, !live ? Math.sin(t * 0.55) * 0.4 : 0, 0);
    set('armL', -0.05 + br * 0.03, 0, 0.05); set('foreL', -0.3);
    set('armR', -0.3, 0, -0.1); set('foreR', -0.5);
    set('thighL', 0, 0, Math.sin(t * 0.8) * 0.02); set('thighR', 0, 0, Math.sin(t * 0.8) * 0.02); set('shinL', 0.05); set('shinR', 0.05);
    let hipY = 0.8 + br * 0.008;
    // run: long strides, bent knees, opposite arm swing, a small forward lean and twist
    if (walkK > 0.01) {
      const s = Math.sin(ph), c = Math.cos(ph), w = walkK;
      add('thighL', -s * 0.85 * w); add('thighR', s * 0.85 * w);
      add('shinL', (0.25 + Math.max(0, c) * 1.1) * w); add('shinR', (0.25 + Math.max(0, -c) * 1.1) * w);
      add('footL', (-0.2 + s * 0.3) * w); add('footR', (-0.2 - s * 0.3) * w);
      add('armL', s * 0.75 * w, 0, 0.08 * w); add('foreL', -0.7 * w);
      add('armR', -s * 0.25 * w); add('foreR', 0.1 * w);
      add('spine', 0.16 * w, s * 0.1 * w); add('chest', 0, s * 0.14 * w); add('hips', 0, -s * 0.16 * w); add('head', -0.1 * w, -s * 0.1 * w);
      hipY += (Math.abs(c) * 0.07 - 0.035) * w;
    }
    // jumping and falling: knees tuck, arms open
    if (air) {
      const up = P.vy > 0 ? 1 : 0;
      add('thighL', -0.9); add('thighR', 0.25 - up * 0.35); add('shinL', 1.1); add('shinR', 0.55 + up * 0.4);
      add('armL', -0.5 - up * 0.6, 0, 0.9); add('foreL', -0.4); add('spine', 0.08); add('head', 0.1 * (1 - up));
    }
    // flying: seated on the broom, leaning into the wind and banking into turns
    if (fb > 0.01) {
      const bank = Math.max(-0.5, Math.min(0.5, -P.turnRate * 0.18));
      add('thighL', -1.45 * fb, 0, 0.12 * fb); add('thighR', -1.45 * fb, 0, -0.12 * fb);
      add('shinL', 1.5 * fb + Math.sin(t * 5) * 0.12 * fb); add('shinR', 1.5 * fb + Math.sin(t * 5 + 1) * 0.12 * fb);
      add('spine', 0.32 * fb, 0, bank * 0.5 * fb); add('chest', 0.1 * fb); add('head', -0.4 * fb, 0, -bank * 0.6 * fb);
      add('armL', -0.85 * fb, 0, -0.05 * fb); add('foreL', -0.75 * fb);
      add('armR', 0.1 * fb, 0, -0.35 * fb);
      hipY += (-0.17 + Math.sin(t * 3) * 0.03) * fb;
    }
    // landing squash
    P.land = Math.max(0, P.land - dt);
    if (P.land > 0) { const q = Math.sin(P.land / 0.22 * Math.PI); hipY -= q * 0.12; add('spine', q * 0.3); add('thighL', -q * 0.5); add('thighR', -q * 0.5); add('shinL', q * 0.9); add('shinR', q * 0.9); }
    // a quick fist pump after a catch, and a friendly wave while idle
    if (P.cheer > 0) { const q = Math.sin(Math.min(1, P.cheer / 0.7) * Math.PI); add('armL', -2.5 * q, 0, 0.2 * q); add('foreL', -1.2 * q); add('head', -0.15 * q); }
    if (P.wave > 0 && !live) { const q = Math.min(1, P.wave * 3, (1.6 - P.wave) * 4); add('armL', -0.4 * q, 0, 2.3 * q); add('foreL', (-0.4 + Math.sin(t * 12) * 0.45) * q, 0, 0); }
    // dizzy: wobbly head, flailing arms
    if (P.dizzy > 0) { const q = Math.min(1, P.dizzy * 3); add('head', 0, 0, Math.sin(t * 9) * 0.3 * q); add('spine', 0, 0, Math.sin(t * 7) * 0.12 * q); add('armL', 0, 0, (0.9 + Math.sin(t * 11) * 0.4) * q); }
    // the overhead net swing, with the whole body behind it
    if (P.swingT >= 0) {
      P.swingT += dt; const s = P.swingT / 0.38, e = x => 1 - Math.pow(1 - x, 3);
      let ax, fx2, tw, lean;
      if (s < 0.3) { const q = e(s / 0.3); ax = -0.3 + (-2.95 + 0.3) * q; fx2 = -0.5 + 0.4 * q; tw = -0.35 * q; lean = -0.12 * q; }
      else { const q = e(Math.min(1, (s - 0.3) / 0.5)); ax = -2.95 + (2.95 - 0.95) * q; fx2 = -0.1 - 0.15 * q; tw = -0.35 + 0.75 * q; lean = -0.12 + 0.42 * q; }
      const fade = s > 0.85 ? Math.max(0, 1 - (s - 0.85) / 0.25) : 1;
      T.armR.x += (ax - T.armR.x) * fade; T.foreR.x += (fx2 - T.foreR.x) * fade; add('armR', 0, 0, 0.2 * fade);
      add('chest', lean * 0.5 * fade, tw * fade); add('spine', lean * 0.5 * fade, tw * 0.5 * fade); add('armL', 0.4 * fade, 0, 0.5 * fade);
      if (!P.swingHit && P.swingT > 0.16) { P.swingHit = true; tryCatch(); }
      W.hoopGlow.material.opacity = s > 0.25 && s < 0.9 ? 0.9 : Math.max(0, W.hoopGlow.material.opacity - dt * 4);
      if (s > 0.3 && s < 0.85) { const hp = W.hoop.getWorldPosition(new V3()); emit(hp, 0xfff2c0, 2, { speed: 0.3, life: 0.4, size: 0.28, g: 0 }); }
      if (s >= 1.1) P.swingT = -1;
    } else W.hoopGlow.material.opacity = Math.max(0, W.hoopGlow.material.opacity - dt * 4);
    W.setPose(dt, P.swingT >= 0 ? 26 : 13);
    W.B.hips.position.y += (hipY - W.B.hips.position.y) * Math.min(1, dt * 16);
    // secondary motion: cape, hat tip and beard lag behind the body
    const fwd = hs * (P.fly ? 1.2 : 1), sway = Math.sin(t * 6.5) * 0.06 * Math.min(1, fwd / 4);
    const capeLift = Math.min(1.35, 0.06 + fwd * 0.11 + fb * 0.45 + Math.max(0, -P.vy) * 0.05);
    W.spring('cape0', capeLift * 0.55 + sway, dt, 40, 7); W.spring('cape1', capeLift * 0.2 + sway * 1.4, dt, 34, 6);
    W.spring('cape2', capeLift * 0.15 + sway * 1.8, dt, 28, 5); W.spring('cape3', capeLift * 0.1 + sway * 2.2, dt, 22, 4);
    const hatBack = -Math.min(0.8, fwd * 0.07 + fb * 0.3) + (air ? (P.vy > 0 ? -0.25 : 0.3) : 0) + Math.sin(ph) * 0.06 * walkK;
    W.spring('hat1', hatBack * 0.5, dt, 55, 6); W.spring('hat2', hatBack * 0.8 + Math.sin(t * 1.6) * 0.04, dt, 45, 5); W.spring('hat3', hatBack + Math.sin(t * 1.6 + 1) * 0.06, dt, 35, 4);
    W.spring('hat2', -P.turnRate * 0.05, dt, 45, 5, 'z'); W.spring('hat3', -P.turnRate * 0.08, dt, 35, 4, 'z');
    W.spring('beard', -Math.min(0.5, fwd * 0.05 + fb * 0.2) + (P.dizzy > 0 ? Math.sin(t * 9) * 0.2 : 0), dt, 50, 6);
    // the whole body: facing, banking in flight, a stretch on take-off
    W.root.position.copy(pos);
    W.root.rotation.set(fb * Math.max(-0.25, Math.min(0.25, -P.vy * 0.04)) + fb * 0.05, P.facing, fb * Math.max(-0.5, Math.min(0.5, -P.turnRate * 0.18)), 'YXZ');
    const bs = W.broom.scale.x + ((P.fly ? 1 : 0) - W.broom.scale.x) * Math.min(1, dt * 10);
    W.broom.scale.setScalar(Math.max(0.001, bs)); W.broom.visible = bs > 0.02; W.broom.position.y = 0.6 + Math.sin(t * 3) * 0.03; W.tipGem.rotation.y += dt * 3;
    // face: blinking, eyebrows, mouth
    P.blink -= dt; const bl = P.blink < 0.12 ? 0.1 : 1; if (P.blink < 0) P.blink = R(2, 4.5);
    const happy = P.cheer > 0 ? 1 : 0, sad = P.dizzy > 0 ? 1 : 0;
    W.eyes.forEach(e => { e.scale.y = 1.3 * bl * (happy ? 0.55 : 1); });
    W.brows.forEach((b, i) => { b.position.y = 0.16 + happy * 0.04 + (fb > 0.5 ? 0.02 : 0); b.rotation.z = (i ? -1 : 1) * (0.12 - sad * 0.45 + happy * 0.1); });
    W.mouth.scale.set(1 + happy * 0.4, 0.3 + happy * 0.9 + sad * 0.7 + (P.swingT >= 0 ? 0.6 : 0), 0.5);
    W.dizzy.visible = P.dizzy > 0; W.dizzy.rotation.y += dt * 7;
    W.star.rotation.y += dt * 2;
    const ja = Math.min(1, S.jar / 12); W.jarGlow.material.opacity = S.jar ? 0.35 + ja * 0.65 : 0; W.jarGlow.scale.setScalar(0.6 + ja * 0.6 + Math.sin(time * 4) * 0.05);

    // footstep dust
    if (P.grounded && hs > 2.5) { P.step -= dt; if (P.step <= 0) { P.step = 0.27; emit(new V3(pos.x, pos.y + 0.08, pos.z), 0xe8dcc8, 2, { dust: true, speed: 0.8, up: 0.4, g: 0.5, size: 0.3, life: 0.6 }); hooks.sound('step'); } }
    W.updateSkin();
    uniforms.uPlayer.value.copy(pos);
  }

  /* ---------- first person: the net you hold, at the bottom right of the view ---------- */
  const viewNet = new THREE.Group(), vnArm = new THREE.Group();
  (() => {
    const top = { depthTest: false, depthWrite: false };
    const wood = new THREE.MeshStandardMaterial(Object.assign({ color: 0x8a5a2b, roughness: 0.8 }, top));
    const gold = new THREE.MeshStandardMaterial(Object.assign({ color: 0xffd36b, emissive: 0x7a4b00, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.35 }, top));
    const mesh = new THREE.MeshBasicMaterial(Object.assign({ color: 0xffffff, transparent: true, opacity: 0.22, side: THREE.DoubleSide }, top));
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.1, 8), wood); shaft.position.y = 0.55;
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.026, 8, 32), gold); hoop.position.y = 1.36;
    const bag = new THREE.Mesh(new THREE.CircleGeometry(0.25, 24), mesh); bag.position.y = 1.36;
    [shaft, hoop, bag].forEach(m => { m.renderOrder = 999; m.frustumCulled = false; vnArm.add(m); });
    viewNet.add(vnArm); viewNet.scale.setScalar(0.72); viewNet.position.set(0.62, -0.74, -1.05); viewNet.visible = false;
    camera.add(viewNet); scene.add(camera);
  })();
  let vnSway = 0, vnYaw = 0;
  function updateViewNet(dt) {
    if (!viewNet.visible) return;
    const hs = Math.hypot(P.vel.x, P.vel.z), runK = P.grounded && !P.fly ? Math.min(1, hs / 6) : 0;
    const yawV = dt > 0 ? (camYaw - vnYaw) / dt : 0; vnYaw = camYaw;
    vnSway += (Math.max(-0.35, Math.min(0.35, yawV * 0.04)) - vnSway) * (1 - Math.exp(-dt * 8));
    let rx = -1.0, rz = 0.3, ty = 0;
    if (P.swingT >= 0) {
      const s = Math.min(1, P.swingT / 0.38), e = x => 1 - Math.pow(1 - x, 3);
      if (s < 0.3) { const q = e(s / 0.3); rx = -1.0 + 0.6 * q; rz = 0.3 + 0.25 * q; ty = 0.06 * q; }
      else { const q = e(Math.min(1, (s - 0.3) / 0.55)); rx = -0.4 - 1.1 * q; rz = 0.55 - 0.6 * q; ty = 0.06 - 0.12 * q; }
    }
    vnArm.rotation.set(rx, 0, rz + vnSway);
    viewNet.position.set(0.62 + Math.sin(bobT) * 0.012 * runK, -0.74 + ty + Math.abs(Math.cos(bobT)) * 0.016 * runK - P.land * 0.12, -1.05);
  }

  function updateCamera(dt) {
    // turning eases in and out, and mouse or touch looks are smoothed a touch so the view never jerks
    turnV += (input.turn * 2.1 - turnV) * (1 - Math.exp(-dt * 9));
    camYawT += turnV * dt + input.yawDelta; input.yawDelta = 0;
    pitchT = Math.max(-1.15, Math.min(1.2, pitchT + input.pitchDelta)); input.pitchDelta = 0;
    // first person follows the mouse 1:1 so looking never feels late; behind the wizard stays softly smoothed
    if (view === 'first' && vb > 0.5) { camYaw = camYawT; pitch = pitchT; }
    else { const sm = 1 - Math.exp(-dt * 12); camYaw += (camYawT - camYaw) * sm; pitch += (pitchT - pitch) * sm; }
    vb += ((view === 'first' && S.running ? 1 : 0) - vb) * (1 - Math.exp(-dt * 7));
    if (Math.abs(vb - Math.round(vb)) < 0.002) vb = Math.round(vb);
    const p = P.pos, d = new V3();
    let dist, hgt, yaw;
    if (S.running) { dist = (9.2 + P.flyBlend * 1.4) * camNear; hgt = (6.4 - P.flyBlend * 2.2) * (0.6 + camNear * 0.4); yaw = camYaw; }
    else { idleYaw += dt * 0.1; dist = 8.5; hgt = 3.4; yaw = idleYaw; }
    // pull the camera in when something tall stands between it and the ranger
    const ex = p.x + Math.sin(yaw) * dist, ez = p.z + Math.cos(yaw) * dist;
    let tMin = 1;
    for (const oc of occluders) {
      const sx = ex - p.x, sz = ez - p.z, L2 = sx * sx + sz * sz;
      const t = Math.max(0, Math.min(1, ((oc.x - p.x) * sx + (oc.z - p.z) * sz) / L2));
      if (Math.hypot(p.x + sx * t - oc.x, p.z + sz * t - oc.z) > oc.r) continue;
      if (p.y + 1 + (hgt - 1) * t > oc.top) continue;
      const tt = Math.max(0, t - oc.r / Math.sqrt(L2));
      if (tt < tMin) tMin = tt;
    }
    const k2 = Math.max(0.6, tMin);
    if (k2 < camPull) camPull = k2; else camPull += (k2 - camPull) * Math.min(1, dt * 2);
    d.set(p.x + Math.sin(yaw) * dist * camPull, p.y + hgt + (1 - camPull) * 1.5, p.z + Math.cos(yaw) * dist * camPull);
    const k = 1 - Math.exp(-dt * (S.running ? 6 : 2));
    tpPos.lerp(d, k);
    const gy = H(tpPos.x, tpPos.z) + 1.2; if (tpPos.y < gy) tpPos.y = gy;
    look.lerp(new V3(p.x, p.y + (S.running ? 1.1 : 1.4), p.z), 1 - Math.exp(-dt * 9));
    if (vb <= 0) { camera.position.copy(tpPos); camera.lookAt(look); }
    else {
      // through the wizard's eyes: a gentle head bob while running, a dip on landing, a little lean when strafing
      const hs = Math.hypot(P.vel.x, P.vel.z), runK = P.grounded && !P.fly ? Math.min(1, hs / 6) : 0;
      bobT += dt * hs * 1.9;
      const ty = p.y + 1.72 - P.flyBlend * 0.15 + Math.sin(bobT * 2) * 0.022 * runK - P.land * 0.22;
      eyeY = eyeY ? eyeY + (ty - eyeY) * (1 - Math.exp(-dt * 30)) : ty;
      eye.set(p.x, eyeY, p.z);
      const side = P.vel.x * Math.cos(camYaw) - P.vel.z * Math.sin(camYaw);
      roll += (-side * 0.0025 - roll) * (1 - Math.exp(-dt * 6));
      const cp = Math.cos(pitch);
      fpLook.set(eye.x - Math.sin(camYaw) * cp * 10, eye.y + Math.sin(pitch) * 10, eye.z - Math.cos(camYaw) * cp * 10);
      if (vb >= 1) { camera.position.copy(eye); camera.rotation.set(pitch, camYaw, roll, 'YXZ'); }
      else {
        const e2 = vb * vb * (3 - 2 * vb);
        camera.position.lerpVectors(tpPos, eye, e2); mixLook.lerpVectors(look, fpLook, e2); camera.lookAt(mixLook);
      }
    }
    ranger.root.visible = vb < 0.55;
    viewNet.visible = vb > 0.55 && S.running;
    // no dissolving speckle in first person: close things are simply clipped by the near plane
    nearFade.value = 4.2 * (1 - vb) + 0.0001;
    const nearT = vb > 0.5 ? 0.22 : 0.1;
    if (camera.near !== nearT) { camera.near = nearT; camera.updateProjectionMatrix(); }
    if (shake > 0.001) { camera.position.x += (rand() - 0.5) * shake; camera.position.y += (rand() - 0.5) * shake; shake *= Math.exp(-dt * 9); }
    const fovT = baseFov + vb * (baseFov > 55 ? 8 : 12) + P.flyBlend * 7 * Math.min(1, Math.hypot(P.vel.x, P.vel.z) / 8);
    if (Math.abs(camera.fov - fovT) > 0.05) { camera.fov += (fovT - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
    if (vb > 0.5) seeRanger.value.set(0, 0, 1000); else seeRanger.value.set(p.x, p.y + 0.9, p.z).applyMatrix4(camera.matrixWorldInverse);
    updateViewNet(dt);
    sunLight.position.set(p.x + SUN.x * 40, p.y + 22, p.z + SUN.z * 40);
    sunLight.target.position.copy(p);
  }

  function spawnLoop(dt) {
    if (!S.running) {
      const ambient = bugs.filter(b => b.state === 'roam' || b.state === 'enter').length;
      if (ambient < 4 && rand() < dt * 2) { const s = randomSpot(3, 12); spawnBug(['bug', 'fast', 'feature', 'heisen'][bugs.length % 4], s); }
      return;
    }
    S.spawnT -= dt;
    const alive = bugs.filter(b => b.state === 'roam' || b.state === 'enter').length;
    const want = Math.min(4 + Math.floor(S.t / 12), 9);
    if (alive < want && S.spawnT <= 0) {
      let type = 'bug'; const r = rand();
      if (S.t > 18 && !S.goldSpawned) type = 'gold';
      else if (r < 0.06) type = 'gold';
      else if (r < 0.24) type = 'feature';
      else if (r < 0.36 && S.t > 12) type = 'heisen';
      else if (r < 0.58 && S.t > 5) type = 'fast';
      if (type === 'gold') S.goldSpawned++;
      spawnBug(type);
      S.spawnT = R(0.35, 0.9);
    }
  }

  function start() {
    bugs.slice().forEach(removeBug);
    Object.assign(S, { running: true, t: 0, score: 0, jar: 0, gold: 0, escaped: 0, netted: 0, heisen: 0, combo: 0, lastCatch: -9, spawnT: 1.2, goldSpawned: 0, hudT: 0 });
    seen = new Set(); deck = [];
    P.pos.set(0, H(0, 7), 7); P.vel.set(0, 0, 0); P.vy = 0; P.facing = Math.PI; P.dizzy = 0; P.swingT = -1; P.fly = false; P.mana = 1; P.flyBlend = 0;
    camYaw = camYawT = 0; pitch = pitchT = -0.04; turnV = 0; roll = 0; eyeY = 0;
    // three easy bugs right in front, so the first catch comes quickly
    [[-2.5, 2], [2.5, 0.5], [0, -2.5]].forEach(([x, z]) => spawnBug('bug', { x, z }));
    hud(); hooks.sound('start');
  }
  function end() {
    if (!S.running) return;
    S.running = false;
    bugs.forEach(b => { if (b.state === 'roam' || b.state === 'enter') { b.state = 'leave'; b.t.set(0, 0, 0); } });
    hooks.end({ score: S.score, jar: S.jar, gold: S.gold, escaped: S.escaped, netted: S.netted, heisen: S.heisen, facts: seen.size, total: FACTS.length });
  }
  // leave a round early (from the pause menu): no report, the bugs just wander off
  function quit() {
    if (!S.running) return;
    S.running = false; P.fly = false; P.swingT = -1;
    bugs.forEach(b => { if (b.state === 'roam' || b.state === 'enter') { b.state = 'leave'; b.t.set(0, 0, 0); } });
  }

  function update(dt) {
    time += dt; uniforms.uTime.value = time;
    if (S.running) { S.t += dt; S.hudT -= dt; if (S.hudT <= 0) { S.hudT = P.fly ? 0.1 : 0.25; hud(); } if (S.t >= DURATION) end(); }
    spawnLoop(dt);
    updatePlayer(dt);
    updateBugs(dt);
    updateParts(dt); updateRings(dt);
    updateCamera(dt);
    shrineCrystal.rotation.y += dt * 0.8; shrineCrystal.position.y = shrineY + Math.sin(time * 1.3) * 0.18;
    shrineLight.intensity = 24 + Math.sin(time * 2.1) * 5;
    water.material.emissiveIntensity = 0.65 + Math.sin(time * 1.7) * 0.12;
    floaters.forEach(g => {
      const u = g.userData;
      if (u.r) { u.a += u.sp * dt; g.position.x = Math.cos(u.a) * u.r; g.position.z = Math.sin(u.a) * u.r; }
      else g.position.y = u.base + Math.sin(time * 0.4 + u.ph) * 1.2;
    });
  }
  function render() { if (composer) composer.render(); else renderer.render(scene, camera); }
  function resize(w, h, pr) {
    if (pr) { renderer.setPixelRatio(pr); if (composer) composer.setPixelRatio(pr); fireflies.uniforms.uPR.value = pr; }
    renderer.setSize(w, h, false); if (composer) composer.setSize(w, h);
    camera.aspect = w / h; baseFov = camera.fov = w / h < 0.9 ? 62 : 50; camNear = w / h < 0.9 ? 0.74 : 1; camera.updateProjectionMatrix();
  }
  const tmp = new V3();
  function project(v, w, h) { tmp.copy(v).project(camera); return { x: (tmp.x + 1) / 2 * w, y: (1 - tmp.y) / 2 * h, on: tmp.z < 1 && Math.abs(tmp.x) < 1.2 && Math.abs(tmp.y) < 1.2 }; }
  function radar() {
    return { yaw: camYaw, facing: P.facing, items: bugs.filter(b => b.state === 'roam' || b.state === 'enter').map(b => ({ dx: b.p.x - P.pos.x, dz: b.p.z - P.pos.z, type: b.type })) };
  }
  resize(o.width, o.height);
  return {
    THREE, renderer, scene, camera, input, start, end, quit, update, render, resize, project, radar, tryCatch, spawnBug,
    setView(v) { view = v === 'first' ? 'first' : 'third'; }, get view() { return view; },
    frame(dt) { update(dt); render(); },
    get running() { return S.running; }, get state() { return S; }, get bugs() { return bugs; }, get player() { return P; }, get seen() { return seen; },
    bloom: !!composer, obstacles,
  };
}

/* ======================================================================
   boot: wires the game into the page. Browser only.
   ====================================================================== */
/* ---------------------------------------------------------------
   Sound: real recordings, all CC0 (public domain).
   Music: "Town Theme" by cynicmusic (OpenGameArt).
   Effects: Kenney's "RPG Audio" and "UI Audio" packs.
   Served from jsDelivr, pinned to exact commits so they never change.
---------------------------------------------------------------- */
const CDN = 'https://cdn.jsdelivr.net/gh/';
const RPG = CDN + 'Boyquotes/kenney-rpg-audio-for-godot@22eb79bb843bbcadcaa6ed119353a33265ffad11/addons/kenney%20rpg%20audio/';
const UIS = CDN + 'Calinou/kenney-ui-audio@b80d045f07d782cd9068f7071fb1e7873a0de04d/addons/kenney_ui_audio/';
export const MUSIC_URL = CDN + 'Sovereign-Immortal/Little-one@225bbc70a15bf31ac7a9f5dced8bd0ab6221b941/TownTheme.mp3';
const r = (...f) => f.map(x => RPG + x + '.ogg');
export const SOUNDS = {
  swing: { f: r('knife_slice', 'knife_slice_2', 'draw_knife_1', 'draw_knife_2'), vol: 0.55, rate: [0.95, 1.12] },
  catch: { f: r('handle_coins_2'), vol: 0.75, rate: [1, 1] },
  gold: { f: r('handle_coins'), vol: 0.9, rate: [1, 1.04], also: 'chime' },
  chime: { f: r('metal_click'), vol: 0.5, rate: [1.3, 1.4] },
  jump: { f: r('cloth_1', 'cloth_2', 'cloth_3', 'cloth_4'), vol: 0.55, rate: [1, 1.15] },
  fly: { f: r('cloth_belt', 'cloth_belt_2'), vol: 0.75, rate: [1.05, 1.15] },
  poof: { f: r('drop_leather'), vol: 0.7, rate: [0.9, 1] },
  land: { f: r('footstep_3', 'footstep_4'), vol: 0.8, rate: [0.8, 0.88] },
  step: { f: r('footstep_0', 'footstep_1', 'footstep_2', 'footstep_5', 'footstep_6', 'footstep_7', 'footstep_8', 'footstep_9'), vol: 0.22, rate: [0.95, 1.1] },
  bad: { f: r('metal_pot_2'), vol: 0.55, rate: [0.9, 0.95] },
  glitch: { f: r('creak_3'), vol: 0.35, rate: [1.6, 1.9] },
  start: { f: r('book_open'), vol: 0.7, rate: [1, 1] },
  end: { f: r('book_close'), vol: 0.8, rate: [1, 1] },
  move: { f: [UIS + 'rollover2.wav'], vol: 0.35, rate: [1, 1] },
  select: { f: [UIS + 'click1.wav'], vol: 0.55, rate: [1, 1] },
  back: { f: [UIS + 'click3.wav'], vol: 0.45, rate: [0.9, 0.9] },
  toggle: { f: [UIS + 'switch13.wav'], vol: 0.55, rate: [1, 1] },
};

function makeAudio(win) {
  const AC = win && (win.AudioContext || win.webkitAudioContext);
  let ctx = null, sfxBus = null, sfxOn = true, loading = false;
  const bufs = {};           // url -> AudioBuffer
  const lastPlay = {};       // name -> time, to keep fast repeats tidy
  function init() {
    if (ctx || !AC) return !!ctx;
    try {
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.gain.value = sfxOn ? 1 : 0; sfxBus.connect(comp);
    } catch (e) { ctx = null; }
    return !!ctx;
  }
  function loadAll() {
    if (loading || !ctx || typeof win.fetch !== 'function') return;
    loading = true;
    const urls = new Set(); Object.values(SOUNDS).forEach(s => s.f.forEach(u => urls.add(u)));
    urls.forEach(u => {
      win.fetch(u).then(res => (res.ok ? res.arrayBuffer() : Promise.reject(res.status)))
        .then(ab => new Promise((ok, no) => { const p = ctx.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); }))
        .then(b => { bufs[u] = b; })
        .catch(() => {});
    });
  }
  function play(name, arg) {
    const s = SOUNDS[name]; if (!s) return;
    const ready = s.f.filter(u => bufs[u]); if (!ready.length) return;
    const now = ctx.currentTime;
    if (name === 'step' && lastPlay.step && now - lastPlay.step < 0.2) return;
    lastPlay[name] = now;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = ready[Math.floor(Math.random() * ready.length)];
    let rate = s.rate[0] + Math.random() * (s.rate[1] - s.rate[0]);
    if (name === 'catch') rate *= 1 + Math.min(Math.max((arg || 1) - 1, 0), 4) * 0.06; // climbs with the combo
    src.playbackRate.value = rate; g.gain.value = s.vol;
    src.connect(g); g.connect(sfxBus); src.start(now + 0.005);
    if (s.also) play(s.also);
  }

  /* music: one looping track, faded in and out by hand */
  let el = null, want = false, vol = 0, target = 0, fadeT = 0, inten = 0;
  const BASE = 0.42;
  function ensureEl() {
    if (el || !win.Audio) return el;
    try { el = new win.Audio(); el.src = MUSIC_URL; el.loop = true; el.preload = 'none'; el.volume = 0; } catch (e) { el = null; }
    return el;
  }
  function fade() {
    win.clearInterval(fadeT);
    fadeT = win.setInterval(() => {
      if (!el) { win.clearInterval(fadeT); return; }
      vol += Math.sign(target - vol) * Math.min(Math.abs(target - vol), 0.04);
      try { el.volume = Math.max(0, Math.min(1, vol)); } catch (e) {}
      if (Math.abs(target - vol) < 0.001) {
        win.clearInterval(fadeT);
        if (!want) { try { el.pause(); } catch (e) {} }
      }
    }, 50);
  }
  const api = {
    unlock() { if (init()) { if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {}); loadAll(); } },
    setSfx(on) { sfxOn = on; if (sfxBus) sfxBus.gain.value = on ? 1 : 0; },
    sfx(name, arg) { if (!sfxOn || !ctx) return; try { play(name, arg); } catch (e) {} },
    wind() {},
    music: {
      play() {
        if (want || !ensureEl()) return;
        want = true; target = BASE + inten * 0.12;
        try { const p = el.play(); if (p && p.catch) p.catch(() => { want = false; }); } catch (e) { want = false; return; }
        fade();
      },
      pause() { if (!want) return; want = false; target = 0; fade(); },
      stop() { api.music.pause(); },
      intensity(v) { inten = Math.max(0, Math.min(1, v)); const t = BASE + inten * 0.12; if (want && Math.abs(t - target) > 0.01) { target = t; fade(); } },
      get playing() { return want; },
    },
    get ctx() { return ctx; },
    get loaded() { return Object.keys(bufs).length; },
  };
  return api;
}

export function boot(env = {}) {
  const doc = env.document || document, win = env.window || window;
  const $ = s => doc.querySelector(s);
  const field = $('#gField'); if (!field) return null;
  const ui = {
    score: $('#gScore'), jar: $('#gJar'), facts: $('#gFacts'), factsTotal: $('#gFactsTotal'), time: $('#gTime'), timeBox: $('.hunt__time'),
    start: $('#gStart'), end: $('#gEnd'), list: $('#gList'), play: $('#gPlay'), again: $('#gAgain'), skip: $('#gSkip'), all: $('#gAll'), back: $('#gBack'),
    best: $('#gBest'), verdict: $('#gVerdict'), endTitle: $('#gEndTitle'), notes: $('#gNotes'), quip: $('#gQuip'), cast: $('#gCast'), status: $('#gStatus'),
    fact: $('#gFact'), factTag: $('#gFactTag'), factText: $('#gFactText'), factList: $('#gFactList'), canvas: $('#gCanvas'), labels: $('#gLabels'), radar: $('#gRadar'),
    how: $('#gHow'), settings: $('#gSettings'), credits: $('#gCredits'), pause: $('#gPause'), resume: $('#gResume'), restart: $('#gRestart'), quit: $('#gQuit'),
    menuBtn: $('#gMenuBtn'), pauseBtn: $('#gPauseBtn'), optMusic: $('#gOptMusic'), optSound: $('#gOptSound'), optReset: $('#gOptReset'), game: $('#game'),
    hint: $('#gHint'), sound: $('#gSound'), music: $('#gMusic'), mana: $('#gMana'), stick: $('#gStick'), knob: $('#gKnob'), bSwing: $('#gBtnSwing'), bJump: $('#gBtnJump'), combo: $('#gCombo'), view: $('#gView'), full: $('#gFull'),
  };
  const mm = q => { try { return win.matchMedia(q).matches; } catch (e) { return false; } };
  const coarse = mm('(pointer: coarse)');
  const lowQ = coarse || (win.innerWidth || 1200) < 760 || (win.navigator && win.navigator.deviceMemory && win.navigator.deviceMemory < 4);
  if (coarse) field.classList.add('is-touch');

  ui.factsTotal.textContent = FACTS.length;
  const eye = (x1, x2, y, r = 4.2) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff" stroke="#111214" stroke-width="1.4"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff" stroke="#111214" stroke-width="1.4"/><circle cx="${x1 + .8}" cy="${y + .6}" r="${r * .45}" fill="#111214"/><circle cx="${x2 + .8}" cy="${y + .6}" r="${r * .45}" fill="#111214"/>`;
  const bugSvg = (fill, extra = '') => `<path d="M12 26l-7-3M12 32l-8 1M13 37l-6 5M36 26l7-3M36 32l8 1M35 37l6 5M19 12c-2-5-6-6-8-5M29 12c2-5 6-6 8-5" stroke="#111214" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="24" cy="31" rx="13" ry="14" fill="${fill}" stroke="#111214" stroke-width="2"/><path d="M24 18v26" stroke="#111214" stroke-width="1.6"/>${extra}<circle cx="24" cy="16" r="8.5" fill="#111214"/>${eye(20.5, 27.5, 15)}`;
  const ART = {
    bug: bugSvg('#ff4a2b'),
    fast: bugSvg('#3d63ff', '<path d="M0 28h6M-1 33h7M1 38h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'),
    heisen: bugSvg('#b26bff', '<ellipse cx="24" cy="31" rx="16" ry="17" fill="none" stroke="#7dffb0" stroke-width="2" stroke-dasharray="3 3"/>'),
    gold: bugSvg('#ffcf2e', '<path d="M24 -3l2.4 5 5.4.6-4 3.6 1.2 5.3L24 9l-5 2.5 1.2-5.3-4-3.6 5.4-.6z" fill="#fff6c2" stroke="#111214" stroke-width="1.2"/>'),
    feature: `<path d="M24 22C14 6 2 10 6 22c3 8 12 6 18 2zM24 22c10-16 22-12 18 0-3 8-12 6-18 2z" fill="#ff9ec7" stroke="#111214" stroke-width="2"/><path d="M24 24c-8 4-12 12-8 16s8-6 8-12zM24 24c8 4 12 12 8 16s-8-6-8-12z" fill="#ffd0e4" stroke="#111214" stroke-width="2"/><ellipse cx="24" cy="27" rx="3.4" ry="10" fill="#111214"/>${eye(21.5, 26.5, 18, 3)}`,
  };
  const roles = [['bug', 'bug', '+10, the classic'], ['fast', 'speedy bug', '+15, runs from you'], ['heisen', 'heisenbug', '+30, vanishes up close'], ['gold', 'golden bug', '+50, flies high, take the broom'], ['feature', 'butterfly', '−20, a feature']];
  ui.cast.innerHTML = roles.map(([k, n, d]) => `<li><svg viewBox="0 0 48 48" aria-hidden="true">${ART[k]}</svg><b>${n}</b><span class="mono">${d}</span></li>`).join('');

  let best = 0; try { best = +(win.localStorage.getItem('hunt-best') || 0); } catch (e) {}
  ui.best.textContent = best;

  /* sound: real CC0 recordings (see makeAudio) */
  const audio = makeAudio(win);
  let sfxOn = true, musicOn = true;
  try { sfxOn = win.localStorage.getItem('hunt-muted') !== '1'; musicOn = win.localStorage.getItem('hunt-music') !== '0'; } catch (e) {}
  audio.setSfx(sfxOn);
  const setSoundLabel = () => {
    if (ui.sound) { ui.sound.textContent = sfxOn ? 'sound on' : 'sound off'; ui.sound.setAttribute('aria-pressed', String(sfxOn)); }
    if (ui.music) { ui.music.textContent = musicOn ? 'music on' : 'music off'; ui.music.setAttribute('aria-pressed', String(musicOn)); }
    if (ui.optMusic) ui.optMusic.setAttribute('aria-checked', String(musicOn));
    if (ui.optSound) ui.optSound.setAttribute('aria-checked', String(sfxOn));
  };
  setSoundLabel();
  const syncMusic = () => { if (musicOn && game && game.running && !paused && inView && !doc.hidden) audio.music.play(); else audio.music.pause(); };
  const toggleSfx = () => { sfxOn = !sfxOn; audio.unlock(); audio.setSfx(sfxOn); try { win.localStorage.setItem('hunt-muted', sfxOn ? '0' : '1'); } catch (e) {} setSoundLabel(); audio.sfx('toggle'); };
  const toggleMusic = () => { musicOn = !musicOn; try { win.localStorage.setItem('hunt-music', musicOn ? '1' : '0'); } catch (e) {} setSoundLabel(); audio.unlock(); audio.sfx('toggle'); syncMusic(); };
  if (ui.sound) ui.sound.addEventListener('click', toggleSfx);
  if (ui.music) ui.music.addEventListener('click', toggleMusic);
  if (ui.optSound) ui.optSound.addEventListener('click', toggleSfx);
  if (ui.optMusic) ui.optMusic.addEventListener('click', toggleMusic);
  if (ui.optReset) ui.optReset.addEventListener('click', () => {
    best = 0; try { win.localStorage.removeItem('hunt-best'); } catch (e) {} ui.best.textContent = '0';
    ui.optReset.textContent = 'Best score cleared'; audio.sfx('toggle'); setTimeout(() => { ui.optReset.textContent = 'Reset best score'; }, 1800);
  });

  /* labels that follow things in the 3D world */
  const labels = [];
  let W = 0, Hh = 0;
  function measure() { const r = field.getBoundingClientRect(); W = r.width || field.clientWidth || 1100; Hh = r.height || field.clientHeight || 560; }
  measure();
  function syncLabels(dt) {
    for (let i = labels.length - 1; i >= 0; i--) {
      const l = labels[i]; l.age += dt;
      if (l.age > l.life || (l.alive && !l.alive())) { l.el.remove(); labels.splice(i, 1); continue; }
      const p = game.project(l.pos(), W, Hh);
      l.el.style.opacity = p.on ? String(Math.min(1, (l.life - l.age) * 3)) : '0';
      l.el.style.transform = `translate(${p.x.toFixed(1)}px, ${(p.y - (l.rise ? l.age * 60 : 0)).toFixed(1)}px) translate(-50%, -100%)`;
    }
  }

  /* radar */
  const rctx = ui.radar && ui.radar.getContext ? (() => { try { return ui.radar.getContext('2d'); } catch (e) { return null; } })() : null;
  const RC = { bug: '#ff4a2b', fast: '#6d8bff', heisen: '#c08bff', gold: '#ffd84a', feature: '#ff9ed0' };
  function drawRadar() {
    if (!rctx) return;
    const c = ui.radar, s = c.width, h = s / 2, rr = h - 6, data = game.radar();
    rctx.clearRect(0, 0, s, s);
    rctx.fillStyle = 'rgba(14,10,36,.62)'; rctx.beginPath(); rctx.arc(h, h, h - 2, 0, 7); rctx.fill();
    rctx.strokeStyle = 'rgba(255,255,255,.35)'; rctx.lineWidth = 2; rctx.stroke();
    rctx.beginPath(); rctx.arc(h, h, rr * 0.5, 0, 7); rctx.strokeStyle = 'rgba(255,255,255,.12)'; rctx.stroke();
    const cy = Math.cos(data.yaw), sy = Math.sin(data.yaw);
    data.items.forEach(it => {
      const x = it.dx * cy - it.dz * sy, z = it.dx * sy + it.dz * cy; // rotate into camera space
      let px = x / 22 * rr, pz = z / 22 * rr; const d = Math.hypot(px, pz); if (d > rr) { px *= rr / d; pz *= rr / d; }
      rctx.fillStyle = RC[it.type]; rctx.beginPath(); rctx.arc(h + px, h + pz, it.type === 'gold' ? 5 : 3.6, 0, 7); rctx.fill();
    });
    const a = data.facing - data.yaw;
    rctx.save(); rctx.translate(h, h); rctx.rotate(-a + Math.PI); rctx.fillStyle = '#fff';
    rctx.beginPath(); rctx.moveTo(0, -7); rctx.lineTo(5, 5); rctx.lineTo(-5, 5); rctx.closePath(); rctx.fill(); rctx.restore();
  }

  /* fact card */
  let factTimer = 0;
  function showFact(f) {
    ui.factTag.textContent = `fact ${f.n}/${f.total} · ${f.label}`;
    ui.factText.textContent = f.text;
    ui.fact.hidden = false;
    ui.fact.classList.toggle('gold', !!f.gold);
    ui.fact.classList.remove('in', 'dim'); void ui.fact.offsetWidth; ui.fact.classList.add('in');
    clearTimeout(factTimer); factTimer = setTimeout(() => ui.fact.classList.add('dim'), 7000);
  }

  const RANK = s => RANKS.find(r => s >= r[0]);
  const hooks = {
    hud(h) {
      ui.score.textContent = h.score; ui.jar.textContent = h.jar; ui.facts.textContent = h.facts; ui.time.textContent = h.time;
      if (ui.timeBox) ui.timeBox.classList.toggle('low', h.time <= 10);
      if (ui.mana) { ui.mana.style.setProperty('--m', String(Math.max(0, Math.min(1, h.mana)).toFixed(3))); ui.mana.classList.toggle('fly', !!h.fly); ui.mana.classList.toggle('low', h.mana < 0.2); }
      audio.music.intensity(1 - h.time / DURATION); audio.wind(!!h.fly);
      if (ui.combo) { ui.combo.textContent = h.combo > 1 ? `combo ×${Math.min(h.combo, 3)}` : ''; ui.combo.classList.toggle('on', h.combo > 1); }
    },
    fact: showFact,
    label(l) {
      const el = doc.createElement('span'); el.className = 'glabel ' + (l.cls || ''); el.textContent = l.text;
      ui.labels.appendChild(el); labels.push(Object.assign({ el, age: 0 }, l));
    },
    sound(n, arg) { audio.sfx(n, arg); },
    shake() { field.classList.remove('shake'); void field.offsetWidth; field.classList.add('shake'); },
    end(r) {
      const rank = RANK(r.score);
      ui.endTitle.textContent = rank[1] + '.';
      ui.notes.innerHTML = [
        `<b>${r.jar}</b> bug${r.jar === 1 ? '' : 's'} in the jar${r.gold ? `, including <b>${r.gold}</b> golden` : ''}.`,
        r.heisen ? `You pinned down <b>${r.heisen}</b> heisenbug${r.heisen === 1 ? '' : 's'}. They still say they weren't there.` : 'No heisenbugs caught. Classic.',
        `<b>${r.escaped}</b> got away. They're probably in production now.`,
        r.netted ? `You netted <b>${r.netted}</b> butterfl${r.netted === 1 ? 'y' : 'ies'}. Those were features.` : 'Not a single feature harmed. Very professional.',
        `Facts unlocked: <b>${r.facts}</b> of ${r.total}. Final score: <b>${r.score}</b>.`,
      ].map(n => `<li>${n}</li>`).join('');
      let q = rank[2];
      if (r.score > best) { best = r.score; try { win.localStorage.setItem('hunt-best', best); } catch (e) {} ui.best.textContent = best; q = 'New best score! ' + q; }
      ui.quip.textContent = q;
      ui.fact.hidden = true;
      field.classList.remove('is-playing');
      if (ui.pauseBtn) ui.pauseBtn.hidden = true;
      setTimeout(() => { if (!game.running) showPanel('end', true); }, 900);
      audio.wind(false); audio.music.stop(); audio.sfx('end');
    },
  };

  /* loading three.js */
  let game = null, loading = null, failed = false;
  const defaultLoad = async () => {
    const THREE = await import('three');
    let addons = null;
    if (!lowQ) {
      try {
        const [a, b, c, d] = await Promise.all([
          import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'),
          import('three/addons/postprocessing/UnrealBloomPass.js'), import('three/addons/postprocessing/OutputPass.js')]);
        addons = { EffectComposer: a.EffectComposer, RenderPass: b.RenderPass, UnrealBloomPass: c.UnrealBloomPass, OutputPass: d.OutputPass };
      } catch (e) { addons = null; }
    }
    return { THREE, addons };
  };
  const pr = () => Math.min(win.devicePixelRatio || 1, lowQ ? 1.25 : 1.75);
  function fail() {
    failed = true;
    ui.play.disabled = true; ui.play.textContent = 'Game unavailable';
    if (ui.status) ui.status.textContent = "This browser can't run the 3D glade. Try a recent Chrome, Edge, Safari or Firefox.";
    field.classList.add('no-3d');
  }
  function load() {
    if (loading) return loading;
    ui.play.disabled = true; ui.play.textContent = 'Loading…'; field.classList.add('is-loading');
    loading = (async () => {
      try {
        const { THREE, addons } = await (env.loadThree || defaultLoad)();
        measure();
        game = createGlade(THREE, { canvas: ui.canvas, context: env.context, width: W, height: Hh, pixelRatio: env.context ? 1 : pr(), quality: lowQ ? 'low' : 'high', addons, hooks });
        ui.play.disabled = false; ui.play.textContent = 'Start game';
        field.classList.remove('is-loading'); field.classList.add('ready');
        kick();
      } catch (e) { if (win.console) win.console.warn('glade:', e); field.classList.remove('is-loading'); fail(); }
    })();
    return loading;
  }

  /* loop */
  const raf = env.raf || (f => win.requestAnimationFrame(f)), caf = env.caf || (id => win.cancelAnimationFrame(id));
  let rafId = 0, last = 0, inView = false, paused = false;
  function frame(now) {
    rafId = 0;
    if (!game || !inView || doc.hidden || paused) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    game.frame(dt); syncLabels(dt); drawRadar();
    rafId = raf(frame);
  }
  function kick() { if (!rafId && game && inView && !doc.hidden && !paused) { last = 0; rafId = raf(frame); } }
  function stop() { if (rafId) caf(rafId); rafId = 0; }
  if ('IntersectionObserver' in win) {
    new win.IntersectionObserver(([e]) => { inView = e.isIntersecting; if (!inView) pause(); if (inView) kick(); else stop(); syncMusic(); }, { threshold: 0.12 }).observe(field);
    // the 3D glade (three.js, models, bloom) loads only when the visitor asks to play
  } else { inView = true; }
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) { pause(); stop(); } else kick(); syncMusic(); });
  if ('ResizeObserver' in win) new win.ResizeObserver(() => { measure(); if (game) game.resize(W, Hh, env.context ? 1 : pr()); }).observe(field);

  /* menus: one panel at a time over the glade */
  const PANELS = { main: ui.start, how: ui.how, settings: ui.settings, credits: ui.credits, pause: ui.pause, end: ui.end, };
  const items = el => el ? Array.from(el.querySelectorAll('.menu__item, .btn, .hunt__skip, a')).filter(b => !b.disabled && !b.closest('.hidden') && !b.closest('[hidden]')) : [];
  let panel = 'main';
  function showPanel(name, quiet) {
    if (name === 'main' && paused) name = 'pause';
    Object.entries(PANELS).forEach(([k, el]) => { if (el) el.classList.toggle('hidden', k !== name); });
    panel = name;
    if (!quiet) audio.sfx(name === 'main' || name === 'pause' ? 'back' : 'select');
    const first = items(PANELS[name])[0];
    if (first && ui.game && ui.game.contains(doc.activeElement)) { try { first.focus({ preventScroll: true }); } catch (e) {} }
  }
  const hideAll = () => { Object.values(PANELS).forEach(el => el && el.classList.add('hidden')); panel = null; };
  doc.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { audio.unlock(); showPanel(b.dataset.go); }));
  // a soft tick as you move through a menu
  let moveT = 0;
  doc.querySelectorAll('.game__overlay .menu__item, .game__overlay .hunt__skip').forEach(b => b.addEventListener('pointerenter', () => { const n = Date.now(); if (n - moveT > 70) { moveT = n; audio.sfx('move'); } }));

  let hintT = 0;
  async function startGame() {
    if (failed) return;
    audio.unlock();
    await load();
    if (!game) return;
    audio.sfx('select');
    hideAll(); paused = false;
    ui.fact.hidden = true; labels.forEach(l => l.el.remove()); labels.length = 0;
    field.classList.add('is-playing'); field.classList.remove('is-paused');
    if (ui.pauseBtn) ui.pauseBtn.hidden = false;
    if (ui.hint) { ui.hint.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => ui.hint.classList.remove('on'), 7000); }
    game.setView(view); game.start(); kick(); syncMusic();
    if (view === 'first') lockMouse();
    try { field.focus({ preventScroll: true }); } catch (e) {}
  }
  function pause() {
    if (!game || !game.running || paused) return;
    paused = true; stop(); keys.clear(); jumpTouch = false; axes(); unlockMouse();
    field.classList.add('is-paused'); audio.music.pause();
    showPanel('pause', !inView || doc.hidden);
  }
  function resume() {
    if (!paused) return;
    paused = false; hideAll(); field.classList.remove('is-paused');
    audio.sfx('select'); kick(); syncMusic();
    if (view === 'first') lockMouse();
    try { field.focus({ preventScroll: true }); } catch (e) {}
  }
  function quit() {
    if (!game) return;
    game.quit(); paused = false; unlockMouse();
    field.classList.remove('is-playing', 'is-paused');
    if (ui.pauseBtn) ui.pauseBtn.hidden = true;
    ui.fact.hidden = true; labels.forEach(l => l.el.remove()); labels.length = 0;
    audio.music.stop();
    showPanel('main'); kick();
  }
  ui.play.addEventListener('click', startGame);
  ui.again.addEventListener('click', startGame);
  if (ui.menuBtn) ui.menuBtn.addEventListener('click', () => showPanel('main'));
  if (ui.resume) ui.resume.addEventListener('click', resume);
  if (ui.restart) ui.restart.addEventListener('click', () => { paused = false; field.classList.remove('is-paused'); startGame(); });
  if (ui.quit) ui.quit.addEventListener('click', quit);
  if (ui.pauseBtn) ui.pauseBtn.addEventListener('click', () => { if (paused) resume(); else pause(); });

  /* view: behind the wizard or through their eyes */
  let view = 'third';
  try { if (win.localStorage && win.localStorage.getItem('glade.view') === 'first') view = 'first'; } catch (e) {}
  function setView(v, quiet) {
    view = v === 'first' ? 'first' : 'third';
    if (game) game.setView(view);
    field.classList.toggle('is-fp', view === 'first');
    if (ui.view) { ui.view.setAttribute('aria-pressed', String(view === 'first')); ui.view.querySelector('span').textContent = view === 'first' ? '1st person' : '3rd person'; }
    try { win.localStorage && win.localStorage.setItem('glade.view', view); } catch (e) {}
    if (view !== 'first') unlockMouse();
    if (!quiet) audio.sfx('select');
  }
  if (ui.view) ui.view.addEventListener('click', () => { audio.unlock(); setView(view === 'first' ? 'third' : 'first'); try { field.focus({ preventScroll: true }); } catch (e) {} });

  /* full screen: the real thing where the browser allows it, otherwise the game fills the window */
  const host = ui.game || field;
  const fsEl = () => doc.fullscreenElement || doc.webkitFullscreenElement || null;
  const isFull = () => fsEl() === host || host.classList.contains('is-full');
  function syncFull() {
    const on = isFull();
    host.classList.toggle('is-fs', on);
    if (doc.documentElement) doc.documentElement.classList.toggle('glade-full', host.classList.contains('is-full'));
    if (ui.full) { ui.full.setAttribute('aria-pressed', String(on)); ui.full.querySelector('span').textContent = on ? 'exit full screen' : 'full screen'; }
    measure(); if (game) game.resize(W, Hh, env.context ? 1 : pr());
  }
  function toggleFull() {
    audio.unlock();
    if (isFull()) {
      if (fsEl()) { (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); }
      else { host.classList.remove('is-full'); syncFull(); }
    } else {
      const req = host.requestFullscreen || host.webkitRequestFullscreen;
      if (req) { try { const r = req.call(host); if (r && r.catch) r.catch(() => { host.classList.add('is-full'); syncFull(); }); } catch (e) { host.classList.add('is-full'); syncFull(); } }
      else { host.classList.add('is-full'); syncFull(); }
    }
    try { field.focus({ preventScroll: true }); } catch (e) {}
  }
  doc.addEventListener('fullscreenchange', syncFull); doc.addEventListener('webkitfullscreenchange', syncFull);
  if (ui.full) ui.full.addEventListener('click', toggleFull);

  /* first person on a computer: click the glade to look around with the mouse */
  const canLock = !!(ui.canvas && ui.canvas.requestPointerLock) && !coarse;
  const locked = () => doc.pointerLockElement === ui.canvas;
  function lockMouse() { if (canLock && !locked()) { try { const r = ui.canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {} } }
  function unlockMouse() { if (locked() && doc.exitPointerLock) doc.exitPointerLock(); }
  doc.addEventListener('pointerlockchange', () => {
    field.classList.toggle('is-locked', locked());
    if (!locked() && game && game.running && !paused && view === 'first') pause();
  });
  doc.addEventListener('mousemove', e => {
    if (!locked() || !game || !game.running || paused) return;
    const mx = Math.max(-120, Math.min(120, e.movementX || 0)), my = Math.max(-120, Math.min(120, e.movementY || 0));
    game.input.yawDelta -= mx * 0.0021; game.input.pitchDelta -= my * 0.0021;
  });
  setView(view, true);

  /* keyboard */
  const keys = new Set(); let jumpTouch = false;
  const GAMEKEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'j', 'k', 'enter', 'q', 'e', 'shift', 'c'];
  const axes = () => {
    if (!game) return; const i = game.input, h = k => keys.has(k) ? 1 : 0;
    i.x = Math.max(h('d'), h('arrowright')) - Math.max(h('a'), h('arrowleft'));
    i.y = Math.max(h('w'), h('arrowup')) - Math.max(h('s'), h('arrowdown'));
    i.turn = h('e') - h('q');
    i.jumpHeld = keys.has(' ') || jumpTouch; i.down = keys.has('shift') || keys.has('c');
  };
  doc.addEventListener('keydown', e => {
    const t = e.target; if (t && t.closest && t.closest('input, textarea, select')) return;
    const k = (e.key || '').toLowerCase();
    // Esc pauses a round; in a menu it steps back
    if (k === 'escape' && inView) {
      if (game && game.running && !paused) { e.preventDefault(); pause(); return; }
      if (paused && panel && panel !== 'pause') { e.preventDefault(); showPanel('pause'); return; }
      if (paused) { e.preventDefault(); resume(); return; }
      if (panel && panel !== 'main' && panel !== 'end' && ui.game && ui.game.contains(doc.activeElement)) { e.preventDefault(); showPanel('main'); return; }
    }
    // arrows move through the menu that is open, when focus is inside the game
    if (panel && (k === 'arrowdown' || k === 'arrowup') && ui.game && ui.game.contains(doc.activeElement) && !(game && game.running && !paused)) {
      const list = items(PANELS[panel]); if (!list.length) return;
      e.preventDefault();
      const i = list.indexOf(doc.activeElement), n = k === 'arrowdown' ? (i + 1) % list.length : (i <= 0 ? list.length - 1 : i - 1);
      try { list[n].focus({ preventScroll: true }); } catch (er) {}
      audio.sfx('move'); return;
    }
    if (inView && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && ((game && game.running && !paused) || (ui.game && ui.game.contains(doc.activeElement)))) {
      if (k === 'v') { e.preventDefault(); setView(view === 'first' ? 'third' : 'first'); if (view === 'first' && game && game.running && !paused) lockMouse(); return; }
      if (k === 'f') { e.preventDefault(); toggleFull(); return; }
    }
    if (!game || !game.running || paused || !inView) return;
    if (!GAMEKEYS.includes(k)) return;
    e.preventDefault();
    if (k === ' ' && !e.repeat) game.input.jump = true;
    if ((k === 'j' || k === 'k' || k === 'enter') && !e.repeat) game.input.swing = true;
    keys.add(k); axes();
  });
  doc.addEventListener('keyup', e => { keys.delete((e.key || '').toLowerCase()); axes(); });
  win.addEventListener('blur', () => { keys.clear(); axes(); });

  /* mouse: click to swing, right-drag to turn the camera */
  let drag = null;
  ui.canvas.addEventListener('contextmenu', e => e.preventDefault());
  ui.canvas.addEventListener('pointerdown', e => {
    if (!game || !game.running || paused) return;
    if (e.pointerType === 'touch') { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; return; }
    if (e.button === 2) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: true }; return; }
    if (e.button === 0) { if (view === 'first' && canLock && !locked()) { lockMouse(); return; } game.input.swing = true; }
  });
  win.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || !game || locked()) return;
    const dx = e.clientX - drag.x, dy = e.clientY - (drag.y ?? e.clientY); drag.x = e.clientX; drag.y = e.clientY;
    if (dx || dy) { drag.moved = true; game.input.yawDelta -= dx * (view === 'first' ? 0.0052 : 0.007); if (view === 'first') game.input.pitchDelta -= dy * 0.0045; }
  });
  win.addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) drag = null; });

  /* touch: a joystick on the left, buttons on the right */
  if (ui.stick) {
    let sid = null, cx = 0, cy = 0;
    const setKnob = (x, y) => { if (ui.knob) ui.knob.style.transform = `translate(${x}px, ${y}px)`; };
    ui.stick.addEventListener('pointerdown', e => {
      e.preventDefault(); sid = e.pointerId; const r = ui.stick.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      try { ui.stick.setPointerCapture(sid); } catch (er) {}
      move(e);
    });
    const move = e => {
      if (e.pointerId !== sid || !game) return;
      let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy), m = 46; if (d > m) { dx *= m / d; dy *= m / d; }
      setKnob(dx, dy); const mag = Math.hypot(dx, dy) / m, c = mag < 0.12 ? 0 : Math.pow((mag - 0.12) / 0.88, 1.35) / Math.max(mag, 1e-3); game.input.x = dx / m * c; game.input.y = -dy / m * c;
    };
    ui.stick.addEventListener('pointermove', move);
    const up = e => { if (e.pointerId !== sid) return; sid = null; setKnob(0, 0); if (game) { game.input.x = 0; game.input.y = 0; } };
    ui.stick.addEventListener('pointerup', up); ui.stick.addEventListener('pointercancel', up);
  }
  if (ui.bSwing) ui.bSwing.addEventListener('pointerdown', e => { e.preventDefault(); if (game && game.running) game.input.swing = true; });
  if (ui.bJump) {
    ui.bJump.addEventListener('pointerdown', e => { e.preventDefault(); if (!game || !game.running) return; game.input.jump = true; jumpTouch = true; try { ui.bJump.setPointerCapture(e.pointerId); } catch (er) {} axes(); });
    const rel = () => { jumpTouch = false; axes(); };
    ui.bJump.addEventListener('pointerup', rel); ui.bJump.addEventListener('pointercancel', rel); ui.bJump.addEventListener('lostpointercapture', rel);
  }

  return { get game() { return game; }, load, startGame, pause, resume, quit, showPanel, get paused() { return paused; }, get panel() { return panel; }, audio, frame: t => frame(t), get inView() { return inView; }, set inView(v) { inView = v; } };
}

if (typeof window !== 'undefined' && !window.__GLADE_TEST__) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => boot());
  else boot();
}
