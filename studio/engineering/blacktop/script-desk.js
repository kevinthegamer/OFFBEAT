import * as T from 'three';

// Script Department fourth-wall cutaway: referee holding a ruling slip beside the SCRIPT MACHINE.
// Local frame: camera sits at (0,1.23,2.85) looking at (0,1.17,0). Everything stays inside x -1.15..1.15.

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const win = (t, a, b) => ease((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  tex.userData = { g, w, h };
  return tex;
}
const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, flatShading: true, roughness: .78, metalness: 0, ...o });
function add(parent, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const me = new T.Mesh(geo, m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz);
  me.castShadow = true; me.receiveShadow = true; parent.add(me); return me;
}
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
// tapered limb hanging along -Y from its joint, returns the joint at its end
function limb(parent, r0, r1, len, m, segs = 7) {
  const geo = new T.CylinderGeometry(r0, r1, len, segs); geo.translate(0, -len / 2, 0);
  add(parent, geo, m);
  return grp(parent, 0, -len, 0);
}
// jitter vertices for a hand-sculpted faceted look
function facet(geo, amt, seed = 1) {
  const p = geo.attributes.position; let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647 - .5;
  const seen = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = p.getX(i).toFixed(4) + p.getY(i).toFixed(4) + p.getZ(i).toFixed(4);
    if (!seen.has(k)) seen.set(k, [rnd() * amt, rnd() * amt, rnd() * amt]);
    const d = seen.get(k); p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
  }
  geo.computeVertexNormals(); return geo;
}

export function scriptDesk(scene) {
  const root = new T.Group(); root.name = 'scriptDesk'; scene.add(root);

  // ---------- palette & textures ----------
  const SKIN = mat(0x7d4c2f), SKIN_D = mat(0x5a3521), HAIR = mat(0x17110d, { roughness: .95 });
  const BLACK = mat(0x151517), WHITE = mat(0xeeeae2), STEEL = mat(0xc9ccd2, { metalness: .8, roughness: .3, flatShading: true });
  const stripes = canvasTex(256, 32, (g, w, h) => {
    const n = 22; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#f1eee6' : '#141416'; g.fillRect(i * w / n, 0, w / n + 1, h); }
  });
  stripes.wrapS = T.RepeatWrapping;
  const JERSEY = mat(0xffffff, { map: stripes, roughness: .85 });
  const sleeveTex = stripes.clone(); sleeveTex.needsUpdate = true; sleeveTex.repeat.set(.55, 1); sleeveTex.wrapS = T.RepeatWrapping;
  const SLEEVE = mat(0xffffff, { map: sleeveTex, roughness: .85 });
  const BEIGE = mat(0xd9c9a2, { roughness: .7 }), BEIGE_D = mat(0xb9a67e, { roughness: .75 }), BEIGE_L = mat(0xe6d8b4, { roughness: .7 });
  const DARK = mat(0x2a2724), VENT = mat(0x4a4234);

  // ---------- referee ----------
  const ref = grp(root, -.335, 0, .04);
  ref.scale.set(1.28,1,1.12);
  const hips = grp(ref, 0, 1.0, 0);
  // trousers & legs (mostly hidden behind frame bottom)
  add(hips, new T.CylinderGeometry(.165, .16, .14, 9), BLACK, 0, -.05, 0).scale.z = .62;
  add(hips, new T.CylinderGeometry(.168, .168, .035, 9), mat(0x0c0c0c), 0, .0, 0).scale.z = .64; // belt
  add(hips, new T.BoxGeometry(.05, .03, .01), STEEL, 0, 0, .107);
  for (const s of [-1, 1]) {
    const leg = grp(hips, s * .085, -.1, 0);
    const knee = limb(leg, .075, .06, .45, BLACK, 8);
    const ankle = limb(knee, .058, .045, .42, BLACK, 8);
    add(ankle, new T.BoxGeometry(.1, .06, .25), BLACK, 0, -.02, .05);
  }
  const spine = grp(hips, 0, .0, 0);
  // torso lathe (waist → shoulders), flattened front-to-back
  const prof = [[.158, 0], [.165, .12], [.182, .3], [.198, .42], [.2, .47], [.18, .53], [.12, .565], [.055, .575]].map(([r, y]) => new T.Vector2(r, y));
  const torsoGeo = new T.LatheGeometry(prof, 14); torsoGeo.rotateY(Math.PI / 14);
  const torso = add(spine, torsoGeo, JERSEY, 0, 0, 0); torso.scale.set(1, 1, .64);
  // collar: black open collar flaps + white undershirt triangle
  const chest = grp(spine, 0, .5, 0);
  for (const s of [-1, 1]) {
    const flap = new T.BufferGeometry();
    flap.setAttribute('position', new T.Float32BufferAttribute([s * .015, -.07, .118, s * .085, .055, .07, s * .045, .075, .06, s * .015, -.07, .118, s * .045, .075, .06, s * .012, -.02, .11].map((v, i) => i % 3 === 2 ? v + .004 : v), 3));
    flap.computeVertexNormals();
    const fm = add(chest, flap, mat(0x0d0d0f, { side: T.DoubleSide }));
  }
  const vneck = new T.BufferGeometry();
  vneck.setAttribute('position', new T.Float32BufferAttribute([-.045, .065, .07, .045, .065, .07, 0, -.06, .118], 3)); vneck.computeVertexNormals();
  add(chest, vneck, mat(0xe8e4da, { side: T.DoubleSide }));
  const collarRing = add(chest, new T.TorusGeometry(.06, .014, 5, 10), mat(0x0d0d0f), 0, .07, .0, Math.PI / 2 + .25); collarRing.scale.set(1, .8, 1);
  // lanyard + whistle
  const lan = new T.CatmullRomCurve3([new T.Vector3(-.05, .07, -.02), new T.Vector3(-.06, .05, .07), new T.Vector3(-.03, -.08, .118), new T.Vector3(0, -.15, .125), new T.Vector3(.03, -.08, .118), new T.Vector3(.06, .05, .07), new T.Vector3(.05, .07, -.02)]);
  add(chest, new T.TubeGeometry(lan, 30, .0035, 4, false), mat(0x0a0a0a));
  const whistle = grp(chest, 0, -.17, .133);
  add(whistle, new T.CylinderGeometry(.016, .016, .028, 8), STEEL, 0, -.012, 0, 0, 0, Math.PI / 2);
  add(whistle, new T.BoxGeometry(.012, .028, .02), STEEL, 0, .008, 0);
  add(whistle, new T.TorusGeometry(.006, .002, 4, 8), STEEL, 0, .025, 0);

  // neck & head
  const neck = grp(chest, 0, .05, 0);
  add(neck, new T.CylinderGeometry(.056, .066, .1, 8), SKIN, 0, .02, 0);
  const head = grp(neck, 0, .06, .0);
  const H = new T.Group(); head.add(H); H.position.set(0, .135, .01); H.scale.set(1.03, 1.12, 1.06); // head center
  H.rotation.set(.08, -.14, .065); // stern chin-down set with a slight skeptical tilt
  // sculpted skull: long angular face, squared jaw, flat cheek planes, vertex-painted shading
  const skull = new T.SphereGeometry(1, 16, 12); {
    const p = skull.attributes.position, col = [];
    const cLit = new T.Color(0xa86c44), cMid = new T.Color(0x86522f), cShd = new T.Color(0x5c3520), cDeep = new T.Color(0x45271a);
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const nx = x, ny = y, nz = z;
      const jaw = y < 0 ? 1 - .2 * (-y) ** 1.6 : 1 - .1 * y * y;   // squared jaw, slight temple taper
      x *= .086 * jaw;
      z *= .1 * (y < -.4 ? .9 : 1);
      if (z > .078) z = .078 + (z - .078) * .45;                  // flat face plane
      if (Math.abs(nx) > .55 && nz > .2) z -= .024 * (Math.abs(nx) - .55); // planar cheek turn
      y *= y < 0 ? .132 : .116;
      if (y < -.1 && Math.abs(x) < .035) y -= .005;               // squared chin
      p.setXYZ(i, x, y, z);
      // facial shading: lit forehead & cheekbones, shadowed hollows, side planes and under-jaw
      const c = cMid.clone();
      if (nz > .5 && ny > .1) c.lerp(cLit, .55);
      if (nz > .35 && ny < .1 && ny > -.3 && Math.abs(nx) > .3) c.lerp(cLit, .4);
      if (nz > .2 && ny < -.3 && ny > -.7 && Math.abs(nx) > .35) c.lerp(cShd, .7);
      if (Math.abs(nx) > .75) c.lerp(cShd, .45);
      if (ny < -.78) c.lerp(cDeep, .8);
      if (nz < -.2) c.lerp(cShd, .35);
      col.push(c.r, c.g, c.b);
    }
    skull.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    skull.computeVertexNormals();
  }
  facet(skull, .0025, 7);
  add(H, skull, mat(0xffffff, { vertexColors: true, roughness: .72 }));
  // ears tucked against the skull side (nothing floating in profile)
  for (const s of [-1, 1]) {
    add(H, new T.SphereGeometry(.021, 5, 4), SKIN_D, s * .082, .004, -.008, 0, s * .3, 0).scale.set(.42, 1, .7);
  }
  // hair: close crop with a real forehead hairline, slight peak and recessed temples
  const HAIRC = mat(0x1d1610, { roughness: .97 });
  const hairGeo = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI * .56); {
    const p = hairGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i); let y = p.getY(i);
      if (z > .25) {
        const recess = Math.abs(x) > .25 && Math.abs(x) < .7 ? .1 : 0;
        y = Math.max(y, .5 + recess - (Math.abs(x) < .15 ? .06 : 0) + (z - .25) * .25);
      }
      y = Math.min(y, .86);
      p.setXYZ(i, x * .09 * (1 - .06 * y), y * .122, z * .105);
    }
    hairGeo.computeVertexNormals();
  }
  const hair = add(H, facet(hairGeo, .0025, 3), HAIRC, 0, .012, -.004, -.06);
  for (const s of [-1, 1]) add(H, new T.BoxGeometry(.006, .034, .03), HAIRC, s * .084, .028, .02); // sideburns
  // brow ridge shelf that shadows the eyes
  add(H, new T.BoxGeometry(.12, .014, .016), SKIN, 0, .037, .076, .35, 0, 0);
  // brows: heavy, angled down toward the nose
  const brows = [];
  for (const s of [-1, 1]) {
    const b = add(H, new T.BoxGeometry(.04, .011, .012), HAIRC, s * .033, .043, .085, 0, s * -.25, s * .2); brows.push(b);
  }
  // eyes: narrow, hooded, set into shadowed sockets
  const pupils = [];
  const WHITE_E = mat(0xcdbfa6, { roughness: .6 });
  for (const s of [-1, 1]) {
    add(H, new T.BoxGeometry(.034, .02, .006), mat(0x4a2a1a), s * .033, .022, .078); // socket shadow
    add(H, new T.BoxGeometry(.024, .008, .004), WHITE_E, s * .033, .021, .081);
    pupils.push(add(H, new T.BoxGeometry(.008, .008, .004), mat(0x120c08), s * .033, .022, .083));
    add(H, new T.BoxGeometry(.03, .007, .008), SKIN_D, s * .033, .027, .083, -.3, 0, 0); // heavy upper lid
    add(H, new T.BoxGeometry(.026, .004, .006), SKIN_D, s * .033, .0145, .081);          // lower lid
  }
  // nose: long faceted wedge with bridge and nostril base
  const nose = new T.ConeGeometry(.019, .058, 4); nose.rotateY(Math.PI / 4);
  const noseM = add(H, nose, SKIN, 0, -.006, .086, -.3, 0, 0); noseM.scale.set(1, 1, .85);
  add(H, new T.BoxGeometry(.014, .04, .012), SKIN, 0, .006, .085, -.18, 0, 0);  // bridge
  add(H, new T.BoxGeometry(.034, .012, .018), SKIN_D, 0, -.033, .086);          // nostrils
  for (const s of [-1, 1]) add(H, new T.BoxGeometry(.004, .03, .006), SKIN_D, s * .026, -.045, .081, 0, 0, s * .35); // nasolabial folds
  // mustache: thick squared chevron
  const STACHE = mat(0x15100c, { roughness: .95 });
  add(H, new T.BoxGeometry(.05, .013, .012), STACHE, 0, -.049, .086);
  for (const s of [-1, 1]) add(H, new T.BoxGeometry(.016, .016, .01), STACHE, s * .027, -.054, .083, 0, s * -.3, s * -.45);
  // mouth: firm flat line, lip shadow, squared chin
  add(H, new T.BoxGeometry(.036, .004, .006), mat(0x2e1810), 0, -.064, .083);
  add(H, new T.BoxGeometry(.03, .006, .006), SKIN_D, 0, -.071, .082);
  add(H, new T.BoxGeometry(.04, .016, .01), SKIN, 0, -.104, .072);
  add(H, new T.BoxGeometry(.012, .01, .008), SKIN_D, 0, -.101, .077); // chin cleft shading
  // glasses: slim rectangular frames on the bridge, arms reaching the ears
  const glasses = grp(H, 0, .021, .092);
  const FR = mat(0x18181a, { metalness: .45, roughness: .35 });
  for (const s of [-1, 1]) {
    const cx = s * .034;
    add(glasses, new T.BoxGeometry(.044, .004, .004), FR, cx, .012, 0);
    add(glasses, new T.BoxGeometry(.04, .003, .004), FR, cx, -.012, 0);
    add(glasses, new T.BoxGeometry(.003, .024, .004), FR, cx - .021, 0, 0);
    add(glasses, new T.BoxGeometry(.003, .024, .004), FR, cx + .021, 0, 0);
    add(glasses, new T.PlaneGeometry(.04, .022), mat(0xbfd8e8, { transparent: true, opacity: .14, metalness: .5, roughness: .1 }), cx, 0, .001);
    add(glasses, new T.BoxGeometry(.003, .004, .075), FR, s * .07, .01, -.035, 0, -s * .37, 0); // temple arms, lens edge → ear
  }
  add(glasses, new T.BoxGeometry(.018, .003, .004), FR, 0, .006, 0);

  // arms
  function arm(side) {
    const sh = grp(chest, side * .185, -.02, -.005);
    add(sh, facet(new T.IcosahedronGeometry(.07, 1), .004, 5 + side), SLEEVE, side * .005, -.01, 0).scale.set(1, .9, .9);
    const elbow = limb(sh, .066, .058, .17, SLEEVE, 9); // sleeve
    add(elbow, new T.CylinderGeometry(.059, .061, .02, 9), BLACK, 0, .005, 0); // sleeve hem
    const upper = limb(elbow, .045, .042, .1, SKIN, 7);
    add(upper, new T.SphereGeometry(.043, 6, 5), SKIN);
    const wrist = limb(upper, .042, .031, .25, SKIN, 7);
    const hand = buildHand(wrist, side);
    return { sh, elbowJ: upper, wrist, hand, upperA: elbow };
  }
  function buildHand(wrist, side) {
    const hand = grp(wrist, 0, 0, 0);
    const palm = new T.BoxGeometry(.078, .09, .03, 2, 2, 1); {
      const p = palm.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (y > 0 ? .82 : 1)); p.setZ(i, p.getZ(i) * (y > 0 ? .8 : 1)); }
      palm.translate(0, -.045, 0); palm.computeVertexNormals();
    }
    add(hand, palm, SKIN);
    const fingers = [];
    const L = [.048, .055, .052, .042];
    for (let i = 0; i < 4; i++) {
      const x = side * (-.029 + i * .0195);
      const base = grp(hand, x, -.088, 0);
      base.rotation.z = side * (-.06 + i * .04);
      const j1 = limb(base, .0105, .0095, L[i] * .55, SKIN, 5);
      const j2 = limb(j1, .0095, .008, L[i] * .45, SKIN, 5);
      add(j2, new T.SphereGeometry(.008, 4, 3), SKIN);
      fingers.push([base, j1]);
    }
    const tb = grp(hand, side * -.042, -.03, -.008);
    tb.rotation.set(0, 0, side * -.75);
    const t1 = limb(tb, .013, .011, .035, SKIN, 5);
    const t2 = limb(t1, .011, .009, .03, SKIN, 5);
    return { hand, fingers, thumb: [tb, t1] };
  }
  const R = arm(-1); // ref's right (screen left) – holds slip
  const L = arm(1);  // ref's left (screen right) – stop hand

  // slip of paper
  const slipTex = canvasTex(160, 210, (g, w, h) => {
    g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2b2b'; g.fillRect(14, 14, 90, 9);
    g.fillStyle = '#7c7a75';
    for (let i = 0; i < 15; i++) { const y = 36 + i * 11; g.fillRect(14, y, w - 28 - ((i * 37) % 50), 4); }
    g.fillStyle = '#b03a2e'; g.fillRect(14, h - 24, 40, 8);
  });
  const slipGeo = new T.PlaneGeometry(.17, .225, 4, 4); {
    const p = slipGeo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, .012 * Math.sin(p.getX(i) * 18) + .01 * (p.getY(i) / .11) ** 2);
    slipGeo.computeVertexNormals();
  }
  const slip = add(root, slipGeo, mat(0xffffff, { map: slipTex, side: T.DoubleSide, flatShading: false, roughness: .9 }));

  // ---------- desk ----------
  const desk = grp(root, .48, .093, .09);
  const topTex = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#6e5446'; g.fillRect(0, 0, w, h);
    let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${40 + r() * 80},${30 + r() * 50},${30 + r() * 40},.5)`; g.fillRect(r() * w, r() * h, 3 + r() * 5, 2 + r() * 3); }
  });
  add(desk, new T.BoxGeometry(.92, .04, .52), mat(0xffffff, { map: topTex }), 0, .78, 0);
  add(desk, new T.BoxGeometry(.9, .07, .5), mat(0x3f302a), 0, .73, 0);
  for (const [x, z] of [[-.42, -.22], [.42, -.22], [-.42, .22], [.42, .22]]) add(desk, new T.CylinderGeometry(.018, .015, .72, 6), mat(0x2b2523, { metalness: .5 }), x, .36, z);
  add(desk, new T.BoxGeometry(.84, .015, .015), mat(0x2b2523), 0, .12, .22);

  // CRT monitor
  const crt = grp(desk, .1, .8, -.04); crt.rotation.y = -.28;
  add(crt, new T.BoxGeometry(.3, .03, .26), BEIGE_D, 0, .015, 0);        // foot
  add(crt, new T.CylinderGeometry(.06, .09, .04, 8), BEIGE_D, 0, .045, 0); // swivel
  const shell = new T.BoxGeometry(.43, .37, .42, 1, 1, 1); {
    const p = shell.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) { p.setX(i, p.getX(i) * .66); p.setY(i, (p.getY(i) + .185) * .72 - .185 + .02); }
    shell.computeVertexNormals();
  }
  add(crt, shell, BEIGE, 0, .25, -.13);
  const bezel = add(crt, new T.BoxGeometry(.45, .39, .05), BEIGE_L, 0, .255, .1);
  // inset screen well
  add(crt, new T.BoxGeometry(.36, .27, .02), mat(0x5d5442), 0, .275, .12);
  const SW = 512, SH = 384;
  const scrTex = canvasTex(SW, SH, () => {});
  const scrGeo = new T.PlaneGeometry(.33, .245, 8, 6); {
    const p = scrGeo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, .012 * (1 - (p.getX(i) / .165) ** 2) * (1 - (p.getY(i) / .1225) ** 2));
  }
  add(crt, scrGeo, new T.MeshBasicMaterial({ map: scrTex, toneMapped: false }), 0, .275, .131);
  // chin details: badge, power button, LED, floppy slot
  add(crt, new T.BoxGeometry(.06, .016, .004), mat(0x9c8b68), -.15, .095, .127);
  add(crt, new T.BoxGeometry(.03, .02, .012), BEIGE_D, .17, .095, .128);
  const led = add(crt, new T.BoxGeometry(.01, .006, .006), new T.MeshBasicMaterial({ color: 0x55ff66 }), .135, .095, .128);
  add(crt, new T.BoxGeometry(.12, .008, .006), DARK, .03, .095, .127);
  // vents along the side of the hood + top
  for (let i = 0; i < 7; i++) {
    for (const s of [-1, 1]) add(crt, new T.BoxGeometry(.004, .012, .05), VENT, s * (.187 - i * .004), .38 - i * .028, -.08 - i * .012, 0, 0, 0);
    add(crt, new T.BoxGeometry(.18, .004, .01), VENT, 0, .4 - i * .006, -.02 - i * .03);
  }
  const glow = new T.PointLight(0x5cff7a, .05, 1.3, 2); glow.position.set(0, .28, .35); crt.add(glow);

  // keyboard
  const kb = grp(desk, .06, .8, .17); kb.rotation.y = -.2;
  const kbGeo = new T.BoxGeometry(.38, .025, .13); { const p = kbGeo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0 && p.getY(i) > 0) p.setY(i, p.getY(i) + .012); kbGeo.computeVertexNormals(); }
  add(kb, kbGeo, BEIGE, 0, .012, 0);
  const KC = 14, KR = 4;
  const keys = new T.InstancedMesh(new T.BoxGeometry(.021, .012, .021), BEIGE_L, KC * KR + 1);
  keys.castShadow = true; kb.add(keys);
  const keyBase = [];
  const dm = new T.Object3D();
  for (let r = 0; r < KR; r++) for (let c = 0; c < KC; c++) {
    const x = -.17 + c * .0255 + (r % 2) * .006, z = -.045 + r * .028, y = .03 + (1 - r / 3) * .009;
    keyBase.push([x, y, z, 1]);
  }
  keyBase.push([0, .028, .055, 6]); // space bar
  const KEYDARK = new T.Color(0xa8987a), KEYLIGHT = new T.Color(0xe8dcbd);
  keyBase.forEach((k, i) => keys.setColorAt(i, (i % KC) > 11 || i % 7 === 3 ? KEYDARK : KEYLIGHT));

  // receipt printer
  const pr = grp(desk, -.29, .8, .1); pr.rotation.y = .15;
  const prGeo = new T.BoxGeometry(.22, .075, .17); { const p = prGeo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && p.getZ(i) > 0) p.setZ(i, p.getZ(i) - .03); prGeo.computeVertexNormals(); }
  add(pr, prGeo, BEIGE, 0, .0375, 0);
  add(pr, new T.BoxGeometry(.2, .02, .07), BEIGE_D, 0, .083, -.04);       // roll hood
  add(pr, new T.BoxGeometry(.14, .006, .02), DARK, 0, .076, .015);         // paper slot
  add(pr, new T.BoxGeometry(.16, .025, .006), DARK, 0, .03, .086);         // front panel
  for (let i = 0; i < 6; i++) add(pr, new T.BoxGeometry(.004, .03, .05), VENT, .075 - i * .01, .045, -.03, 0, 0, 0).position.y = .06;
  const prLed = add(pr, new T.BoxGeometry(.01, .006, .006), new T.MeshBasicMaterial({ color: 0xffa030 }), .085, .03, .09);
  const RMAX = .3;
  const rcTex = canvasTex(96, 384, (g, w, h) => {
    g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#333'; g.fillRect(10, 12, 60, 7);
    for (let i = 0; i < 26; i++) { g.fillStyle = i % 6 === 5 ? '#b23b2b' : '#5f5d59'; g.fillRect(10, 30 + i * 13, 30 + ((i * 29) % 44), 4); }
  });
  const rcGeo = new T.PlaneGeometry(.075, 1, 1, 8); rcGeo.translate(0, .5, 0);
  { const p = rcGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -.05 * y * y); } rcGeo.computeVertexNormals(); }
  const receipt = add(pr, rcGeo, mat(0xffffff, { map: rcTex, side: T.DoubleSide, flatShading: false, roughness: .95 }), 0, .078, .015, -.12);

  // key light so the ref reads in the cutaway
  const key = new T.DirectionalLight(0xffe2c4, .6); key.position.set(-.6, 2.6, 2.2); key.target.position.set(-.3, 1.4, 0);
  root.add(key, key.target);

  // ---------- screen painter ----------
  function paintScreen(t) {
    const { g, w, h } = scrTex.userData;
    const flick = .92 + .08 * Math.sin(t * 53) * Math.sin(t * 7.1);
    g.fillStyle = '#0a2a12'; g.fillRect(0, 0, w, h);
    const rg = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * .62);
    rg.addColorStop(0, `rgba(40,120,60,${.45 * flick})`); rg.addColorStop(1, 'rgba(0,0,0,.6)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
    g.shadowColor = '#6dff8a'; g.shadowBlur = 14;
    g.fillStyle = `rgba(150,255,150,${flick})`;
    g.font = 'bold 86px "Courier New", monospace'; g.textAlign = 'center';
    g.fillText('SCRIPT', w / 2, 150); g.fillText('MACHINE', w / 2, 248);
    g.font = 'bold 30px "Courier New", monospace'; g.textAlign = 'left';
    const line = '> RULING: STOP PLAY';
    const n = Math.floor(clamp((t - .2) / 1.6) * line.length);
    g.shadowBlur = 8; g.fillStyle = `rgba(120,240,130,${flick})`;
    g.fillText(line.slice(0, n), 52, 318);
    if (Math.floor(t * 3.2) % 2 === 0 || n < line.length) g.fillRect(52 + g.measureText(line.slice(0, n)).width + 4, 296, 16, 26);
    g.shadowBlur = 0;
    g.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 2);
    const sy = ((t * .7) % 1) * h; g.fillStyle = 'rgba(160,255,170,.08)'; g.fillRect(0, sy, w, 26);
    scrTex.needsUpdate = true;
  }

  // ---------- pose ----------
  const setHand = (H2, curl, spread, thumbCurl) => {
    H2.fingers.forEach(([b, j], i) => { b.rotation.x = curl; j.rotation.x = curl * 1.2; b.rotation.z = (H2 === L.hand ? 1 : -1) * (i - 1.5) * spread; });
    H2.thumb[0].rotation.x = thumbCurl; H2.thumb[1].rotation.x = thumbCurl * .8;
  };
  const tmpV = new T.Vector3();
  function pose(t) {
    t = clamp(t, 0, 3.35);
    const raise = mix(.6, 1, win(t, 0, .3));      // stop hand already rising at t=0, fully up by .3
    const push = Math.exp(-(((t - .95) / .16) ** 2)) + .6 * Math.exp(-(((t - 2.95) / .14) ** 2));
    const look = win(t, .79, 1.16) * (1 - win(t, 1.76, 2.15)); // look down at slip, then back
    const breathe = Math.sin(t * 2.4) * .006;

    spine.rotation.set(.02 * look - .03 * push, -.063 + .03 * look, 0);
    chest.position.y = .5 + breathe; chest.rotation.x = .04 * look;
    head.rotation.set(.62 * look + .04 * Math.sin(t * 1.7) * (1 - look) - .05 * push, -.39 * look + .09 * Math.sin(t * 1.1), .04 * look);
    pupils.forEach((p, i) => { p.position.y = .022 - .006 * look; p.position.x = (i ? 1 : -1) * .033 - .004 * look; });
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = s * (.2 + .12 * push - .1 * look); b.position.y = .043 - .004 * push; });

    // stop arm (ref's left, +x)
    L.sh.rotation.set(mix(-.05, -1.5, raise) - .2 * push + .3 * look, 0, mix(.12, .62, raise) - .08 * look);
    L.elbowJ.rotation.x = mix(-.25, -.85, raise) + .3 * push - .1 * look;
    L.wrist.rotation.x = mix(0, -.85, raise) - .15 * push + .1 * look;
    L.wrist.rotation.y = mix(0, -.35, raise);
    setHand(L.hand, .08 + .25 * look, .07 * raise * (1 - .5 * look), .25);
    // slip arm (ref's right, -x)
    R.sh.rotation.set(-.35 - .25 * look, 0, -.2 - .06 * look);
    R.elbowJ.rotation.x = -1.15 - .35 * look;
    R.wrist.rotation.set(-.25 + .2 * look, 0, .3);
    setHand(R.hand, 1.1, .02, -.9);

    // slip follows the right hand
    root.updateMatrixWorld(true);
    R.hand.hand.getWorldPosition(tmpV); root.worldToLocal(tmpV);
    slip.position.set(tmpV.x + .03, tmpV.y + .05, tmpV.z + .03);
    slip.rotation.set(-.15 - .48 * look, .35 + .25 * look, .08 + .04 * Math.sin(t * 2));

    // CRT, keyboard, printer
    paintScreen(t);
    led.material.color.setHex(Math.floor(t * 5) % 2 ? 0x3cff5a : 0x1d8a2a);
    glow.intensity = .045 + .008 * Math.sin(t * 40);
    keyBase.forEach((k, i) => {
      const hit = Math.sin(i * 12.9898 + Math.floor(t * 9) * 78.233) > .82 && t < 2.2 ? -.006 : 0;
      dm.position.set(k[0], k[1] + hit, k[2]); dm.scale.set(k[3], 1, 1); dm.updateMatrix(); keys.setMatrixAt(i, dm.matrix);
    });
    keys.instanceMatrix.needsUpdate = true; if (keys.instanceColor) keys.instanceColor.needsUpdate = true;
    const feed = clamp((t - .25) / 2.8);
    const len = .012 + RMAX * (feed - .02 * Math.sin(t * 40) * (feed < 1 ? 1 : 0) * .1);
    receipt.scale.set(1, len, 1);
    receipt.position.x = feed < 1 ? .0015 * Math.sin(t * 60) : 0;
    rcTex.repeat.set(1, len / (RMAX + .012)); rcTex.offset.set(0, 1 - len / (RMAX + .012));
    prLed.material.color.setHex(feed < 1 && Math.floor(t * 8) % 2 ? 0xffb040 : 0x6a3a10);
  }
  pose(0);
  return { root, pose };
}
