import * as THREE from 'three';

// A self-contained dusk court set. Keep decorative repetition instanced so the
// scene stays light enough for a browser game while still feeling lived-in.
export function buildCourt(scene) {
  const mats = {
    asphalt: new THREE.MeshStandardMaterial({ color: 0x263c59, roughness: 0.96 }),
    asphaltAlt: new THREE.MeshStandardMaterial({ color: 0x304764, roughness: 0.94 }),
    ivory: new THREE.MeshStandardMaterial({ color: 0xf2e8d4, roughness: 0.7 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe79a3d, roughness: 0.82 }),
    goldDark: new THREE.MeshStandardMaterial({ color: 0xb96b32, roughness: 0.86 }),
    blacktop: new THREE.MeshStandardMaterial({ color: 0x101827, roughness: 0.95 }),
    brick: new THREE.MeshStandardMaterial({ color: 0x55414b, roughness: 0.94 }),
    brickWarm: new THREE.MeshStandardMaterial({ color: 0x79504d, roughness: 0.93 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x77717a, roughness: 0.88 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x263542, metalness: 0.68, roughness: 0.42 }),
    fence: new THREE.MeshStandardMaterial({ color: 0x80909a, metalness: 0.78, roughness: 0.45 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xc5d4df, metalness: 0.32, roughness: 0.2, transparent: true, opacity: 0.68 }),
    litWindow: new THREE.MeshStandardMaterial({ color: 0xffc878, emissive: 0xff9a48, emissiveIntensity: 1.6, roughness: 0.45 }),
    darkWindow: new THREE.MeshStandardMaterial({ color: 0x1b293a, roughness: 0.68 }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xffe5ae }),
    banner: new THREE.MeshStandardMaterial({ color: 0xe77442, roughness: 0.8, side: THREE.DoubleSide }),
    bannerBlue: new THREE.MeshStandardMaterial({ color: 0x2c8790, roughness: 0.8, side: THREE.DoubleSide }),
    whitePaint: new THREE.MeshStandardMaterial({ color: 0xf5d69b, roughness: 0.8 }),
  };
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent = scene) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true;
    parent.add(m); return m;
  };
  const box = new THREE.BoxGeometry(1, 1, 1);
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 12);
  const sphere = new THREE.SphereGeometry(1, 16, 12);

  // Ground plane and court markings, with the far hoop at z=-4.5.
  add(new THREE.PlaneGeometry(200, 200), mats.blacktop, 0, -0.19, -2, 1, 1, 1).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(12.5, 20), mats.asphalt, 0, -0.095, -2.2, 1, 1, 1).rotation.x = -Math.PI / 2;
  // Subtle painted wear patches, instanced and coplanar with the court.
  const wearGeo = new THREE.CircleGeometry(1, 10);
  const wearMat = new THREE.MeshStandardMaterial({ color: 0x40516a, roughness: 1, transparent: true, opacity: 0.22, depthWrite: false });
  const wear = new THREE.InstancedMesh(wearGeo, wearMat, 58);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 58; i++) {
    const x = ((i * 47) % 113) / 10 - 5.65, z = ((i * 31) % 181) / 10 - 11.1;
    dummy.position.set(x, -0.084, z); dummy.rotation.set(-Math.PI / 2, 0, (i * 1.7) % Math.PI);
    dummy.scale.set(0.12 + (i % 5) * 0.045, 0.045 + (i % 4) * 0.018, 1); dummy.updateMatrix(); wear.setMatrixAt(i, dummy.matrix);
  }
  scene.add(wear);

  // Painted key, free throw circle, outer boundary and center stripe.
  add(new THREE.PlaneGeometry(4.5, 5.7), mats.gold, 0, -0.078, -4.2, 1, 1, 1).rotation.x = -Math.PI / 2;
  const line = (x, z, w, h) => add(new THREE.PlaneGeometry(w, h), mats.ivory, x, -0.065, z, 1, 1, 1).rotation.x = -Math.PI / 2;
  line(0, -2.2, 12.2, 0.075); line(0, -12.1, 12.2, 0.075);
  line(-6.05, -7.15, 0.075, 9.9); line(6.05, -7.15, 0.075, 9.9);
  line(0, -9.3, 4.55, 0.065); line(-2.22, -6.45, 0.065, 5.7); line(2.22, -6.45, 0.065, 5.7);
  const arc = (radius, start, end, segments, material, y, zOffset = 0) => {
    const pts = [];
    for (let i = 0; i <= segments; i++) { const a = start + (end - start) * i / segments; pts.push(new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius + zOffset)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, segments, 0.032, 5, false), material); mesh.receiveShadow = true; scene.add(mesh); return mesh;
  };
  arc(1.05, 0, Math.PI * 2, 40, mats.ivory, -0.055, -9.3);
  arc(2.3, Math.PI, Math.PI * 2, 32, mats.ivory, -0.055, -6.45);
  arc(5.9, 0.3, Math.PI - 0.3, 48, mats.ivory, -0.054, -4.45);
  // Free-throw circle and center court logo: original abstract starburst.
  const logo = new THREE.Group(); logo.position.set(0, -0.048, -9.4); scene.add(logo);
  const logoRing = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.79, 40), mats.goldDark); logo.rotation.x = -Math.PI / 2; logo.add(logoRing);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4; const ray = add(new THREE.PlaneGeometry(0.48, 0.06), mats.ivory, Math.cos(a) * 0.36, 0.005, Math.sin(a) * 0.36, 1, 1, 1, logo);
    ray.rotation.z = -a;
  }

  // Hoop: rim centered exactly at (0, 3.05, -4.5), facing toward +Z.
  add(box, mats.metal, 0, 2.1, -5.22, 0.15, 4.35, 0.15);
  add(box, mats.glass, 0, 3.78, -5.08, 1.85, 1.05, 0.07);
  add(box, mats.ivory, 0, 3.78, -5.035, 0.9, 0.5, 0.025);
  add(box, mats.gold, 0, 3.53, -5.01, 0.46, 0.28, 0.03);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 8, 32), mats.gold); rim.rotation.x = Math.PI / 2; rim.position.set(0, 3.05, -4.5); rim.castShadow = true; scene.add(rim);
  // Net cords as tapered-looking lines from rim to a narrower base.
  const netMat = new THREE.MeshStandardMaterial({ color: 0xe8d8ba, roughness: 0.72 });
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI * 2 / 12, a2 = a + Math.PI / 12;
    const p1 = new THREE.Vector3(Math.cos(a) * 0.44, 3.03, -4.5 + Math.sin(a) * 0.44);
    const p2 = new THREE.Vector3(Math.cos(a2) * 0.3, 2.48, -4.5 + Math.sin(a2) * 0.3);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, p1.distanceTo(p2), 5), netMat);
    cord.position.copy(p1).add(p2).multiplyScalar(0.5); cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize()); scene.add(cord);
    const p3 = new THREE.Vector3(Math.cos(a2) * 0.3, 2.48, -4.5 + Math.sin(a2) * 0.3);
    const p4 = new THREE.Vector3(Math.cos(a + Math.PI / 6) * 0.3, 2.48, -4.5 + Math.sin(a + Math.PI / 6) * 0.3);
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, p3.distanceTo(p4), 5), netMat);
    cross.position.copy(p3).add(p4).multiplyScalar(0.5); cross.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p4.clone().sub(p3).normalize()); scene.add(cross);
  }

  // Chain-link perimeter fence and reinforced posts.
  const fenceZ = -12.4, fenceH = 4.4;
  for (let x = -8; x <= 8; x += 2) add(cylinder, mats.fence, x, fenceH / 2, fenceZ, 0.045, fenceH, 0.045);
  add(cylinder, mats.fence, -8, fenceH / 2, -2, 0.045, fenceH, 0.045);
  add(cylinder, mats.fence, 8, fenceH / 2, -2, 0.045, fenceH, 0.045);
  add(box, mats.metal, 0, fenceH, fenceZ, 16, 0.09, 0.09);
  add(box, mats.metal, 0, 0.08, fenceZ, 16, 0.12, 0.12);
  // Wire grid as a single instanced set of narrow rods.
  const wireGeo = new THREE.CylinderGeometry(0.008, 0.008, 1, 4);
  const wireCount = 2000;
  const wires = new THREE.InstancedMesh(wireGeo, mats.fence, wireCount); let wi = 0;
  const placeWire = (x1, y1, x2, y2) => {
    const a = new THREE.Vector3(x1, y1, fenceZ - 0.015), b = new THREE.Vector3(x2, y2, fenceZ - 0.015), d = b.clone().sub(a);
    dummy.position.copy(a).add(b).multiplyScalar(0.5); dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); dummy.scale.set(1, d.length(), 1); dummy.updateMatrix(); wires.setMatrixAt(wi++, dummy.matrix);
  };
  for (let y = 0.18; y < fenceH; y += 0.4) for (let x = -8; x < 8; x += 0.2) { placeWire(x, y, x + 0.4, y + 0.4); placeWire(x, y + 0.4, x + 0.4, y); }
  for (let x = -8; x <= 8; x += 1) placeWire(x, 0.1, x, fenceH);
  wires.count = wi; scene.add(wires);

  // Hanging, original court banners with bold geometric paint motifs.
  const makeBanner = (x, z, mat, variant) => {
    const g = new THREE.Group(); g.position.set(x, 3.25, z); scene.add(g);
    add(box, mats.metal, 0, 0.88, 0, 1.45, 0.05, 0.08, g);
    const cloth = add(new THREE.PlaneGeometry(1.38, 1.55), mat, 0, 0, 0, 1, 1, 1, g); cloth.rotation.y = 0.05;
    const motif = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 6), mats.ivory); motif.position.set(variant ? 0.23 : -0.23, -0.08, 0.018); g.add(motif);
    const stripe = add(box, mats.ivory, variant ? -0.25 : 0.25, -0.48, 0.02, 0.12, 0.66, 0.025, g);
    stripe.rotation.z = variant ? -0.35 : 0.35;
    for (const xx of [-0.57, 0.57]) { const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 6), mats.metal); tie.position.set(xx, 0.74, 0); g.add(tie); }
  };
  makeBanner(-6.95, -10.8, mats.banner, 0); makeBanner(6.95, -10.8, mats.bannerBlue, 1);

  // Floodlight poles with warm emissive heads and broad pools of light.
  const pole = (x, z) => {
    add(cylinder, mats.metal, x, 3.14, z, 0.075, 6.28, 0.11);
    add(box, mats.metal, x * 0.98, 6.28, z, 1.6, 0.18, 0.3);
    for (let i = -2; i <= 2; i++) {
      const px = x * 0.98 + i * 0.28;
      add(box, mats.lamp, px, 6.23, z + 0.18, 0.20, 0.24, 0.06);
      if(i!==0)continue;const light = new THREE.PointLight(0xffd294, 42, 17, 2); light.position.set(px, 5.95, z - 0.35); scene.add(light);
    }
  };
  pole(-7.2, -8.5); pole(7.2, -8.5);

  // Distant layered NYC apartment blocks, varied rooflines, water towers, and lit windows.
  const far = new THREE.MeshBasicMaterial({color:0x634064});
  for(let i=-24;i<=24;i++){
    const h=4+Math.abs(Math.sin(i*9.3))*6;
    add(box,far,i*2.5,h/2,-36,2.35,h,2);
    if(i%3===0)add(box,far,i*2.5,h+.65,-36,.08,1.3,.08);
  }
  const buildingColors = [mats.brick, mats.brickWarm, mats.concrete];
  const buildings = [
    [-14, 8.5, -20, 8.2, 17, 4.2], [-7.9, 6.4, -19, 5.4, 12.8, 3.8],
    [-2.9, 9.4, -20.5, 4.4, 18.5, 4.4], [2.4, 7.2, -21, 5.6, 14.2, 4.2],
    [8.7, 10.8, -20, 7.2, 21.5, 4.5], [15.2, 7.8, -21, 6.6, 15.5, 4.2],
    [-20, 11, -22, 7, 22, 4.2], [21, 10, -22, 8, 20, 4.5],
    [-26, 7.4, -24, 6, 15, 4.2], [27, 8.2, -24, 7, 16.5, 4.2],
  ];
  const windows = [];
  buildings.forEach(([x, w, z, d, h, floors], bi) => {
    h=[8.8,5.2,3.8,5.6,7.6,9.4,12,11,9,13][bi]; w*=.78;
    const base = add(box, buildingColors[bi % buildingColors.length], x, h / 2, z, w, h, d); base.castShadow = true;
    add(box, mats.blacktop, x, h + 0.09, z, w + 0.22, 0.2, d + 0.2);
    // Cornice and subtle vertical pilasters.
    add(box, mats.concrete, x, h - 0.18, z, w + 0.12, 0.16, d + 0.12);
    for (let px = x - w / 2 + 0.18; px < x + w / 2; px += 1.5) {
      add(box, buildingColors[(bi + 1) % buildingColors.length], px, h / 2, z - d / 2 - 0.025, 0.09, h * 0.92, 0.06);
      for (let fy = 1.05; fy < h - 0.8; fy += 1.35) {
        const lit = ((Math.abs(Math.floor(px * 13 + fy * 11 + bi * 7)) % 7) < 3);
        windows.push({ x: px, y: fy, z: z + d / 2 + 0.045, lit });
      }
    }
    // Roof parapets and occasional rooftop machinery.
    add(box, mats.concrete, x, h + 0.38, z - d / 2 + 0.1, w, 0.55, 0.18);
    if (bi % 2 === 0) {
      add(box, mats.brick, x + w * 0.15, h + 0.9, z, w * 0.3, 1.1, d * 0.38);
      for (const dx of [-0.35, 0.35]) add(cylinder, mats.metal, x + w * 0.15 + dx, h + 1.6, z, 0.06, 0.35, 0.06);
    }
  });
  // Batch window geometry into two instanced meshes.
  const windowGeo = new THREE.PlaneGeometry(0.43, 0.66);
  const litWindows = windows.filter(w => w.lit), darkWindows = windows.filter(w => !w.lit);
  for (const [list, mat] of [[litWindows, mats.litWindow], [darkWindows, mats.darkWindow]]) {
    const im = new THREE.InstancedMesh(windowGeo, mat, list.length);
    list.forEach((w, i) => { dummy.position.set(w.x, w.y, w.z); dummy.rotation.set(0,0,0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    scene.add(im);
  }
  // Water towers: timber drums, legs, hoops, ladders, and peaked caps.
  const tower = (x, z, y, scale = 1) => {
    const group = new THREE.Group(); group.position.set(x, y, z); group.scale.setScalar(scale); scene.add(group);
    const wood = new THREE.MeshStandardMaterial({ color: 0x58403b, roughness: 0.88 });
    const tank = add(cylinder, wood, 0, 1.35, 0, 1.25, 1.5, 1.25, group);
    tank.scale.set(.83,1.5,.83);
    for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4; add(box, mats.metal, Math.cos(ang) * 0.67, 1.35, Math.sin(ang) * 0.67, 0.045, 1.42, 0.045, group); }
    for (const yy of [0.7, 1.25, 1.85, 2.03]) { const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.035, 6, 20), mats.metal); hoop.position.set(0, yy, 0); hoop.rotation.x = Math.PI / 2; group.add(hoop); }
    for (const dx of [-0.52, 0.52]) add(box, mats.metal, dx, 0.45, 0, 0.1, 0.95, 0.1, group);
    add(new THREE.ConeGeometry(0.9, 0.42, 12), wood, 0, 2.28, 0, 1, 1, 1, group);
  };
  tower(-10.1, -19.7, 8.9, 0.8); tower(11.25, -19.8, 7.7, 0.8); tower(-22.1, -22, 12.1, 0.82);

  // A few rooftop antennae and clothesline silhouettes add city texture.
  for (const [x, y, z] of [[-4.2, 4.1, -20.5], [5.2, 5.8, -21], [19, 11.5, -22]]) {
    add(cylinder, mats.metal, x, y + 1.2, z, 0.035, 2.4, 0.035);
    add(box, mats.metal, x, y + 2.05, z, 0.75, 0.035, 0.035);
  }

  // Dusk backdrop: layered vertical gradient shader, sun halo, and soft clouds.
  const skyGeo = new THREE.SphereGeometry(120, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vWorld; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 vWorld; void main(){ float h=normalize(vWorld).y; vec3 low=vec3(0.96,0.42,0.36); vec3 mid=vec3(0.86,0.35,0.46); vec3 high=vec3(0.26,0.16,0.49); float t=smoothstep(-0.10,0.68,h); vec3 c=mix(low,mid,smoothstep(-0.12,0.20,h)); c=mix(c,high,smoothstep(0.04,0.38,h)); float glow=exp(-pow(abs(h-0.03)*8.0,2.0)); c+=vec3(0.34,0.13,0.08)*glow; gl_FragColor=vec4(c,1.0); }`,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat); sky.position.set(0, 10, -12); scene.add(sky);
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xffdf95, fog:false });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(2.0, 48), sunMat); sun.position.set(-9, 10.2, -48); sun.lookAt(0, 10, 0); scene.add(sun);
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xf48678, fog:false, transparent: true, opacity: 0.25, depthWrite: false });
  const halo = new THREE.Mesh(new THREE.CircleGeometry(3.3, 48), haloMat); halo.position.copy(sun.position); halo.scale.setScalar(1.1); halo.lookAt(0, 10, 0); scene.add(halo);
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xf49b8a, transparent: true, opacity: 0.23, depthWrite: false });
  const cloudMat2 = new THREE.MeshBasicMaterial({ color: 0xb96e80, transparent: true, opacity: 0.19, depthWrite: false });
  const cloud = (x, y, z, s, mat) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.lookAt(0, y, 0); scene.add(g);
    for (const [dx, dy, sx, sy] of [[0,0,1.7,0.22],[0.9,0.05,1.15,0.18],[-0.85,-0.03,1.1,0.16],[0.2,0.19,1.0,0.12]]) {
      const puff = new THREE.Mesh(new THREE.CircleGeometry(1, 24), mat); puff.position.set(dx*s, dy*s, 0); puff.scale.set(sx*s, sy*s, 1); g.add(puff);
    }
  };
  cloud(-17, 14, -43, 2.4, cloudMat); cloud(5, 17, -51, 2.9, cloudMat2); cloud(20, 12, -44, 2.1, cloudMat); cloud(-2, 10.2, -36, 1.8, cloudMat2);

  // Lighting and atmospheric fill.
  scene.background = new THREE.Color(0x302849);
  scene.fog = new THREE.Fog(0x974865, 12, 63);
  scene.add(new THREE.HemisphereLight(0xffe3ef, 0x887599, 1.65));
  const sunset = new THREE.DirectionalLight(0xffbd8c, 2.5); sunset.position.set(-18, 24, 8); sunset.castShadow = true; sunset.shadow.mapSize.set(1024, 1024); sunset.shadow.camera.left = -18; sunset.shadow.camera.right = 18; sunset.shadow.camera.top = 20; sunset.shadow.camera.bottom = -18; sunset.shadow.bias = -0.0004; scene.add(sunset);
  const frontFill = new THREE.DirectionalLight(0xa8ccff, 1.25); frontFill.position.set(4, 8, 12); scene.add(frontFill);

  // Camera guidance is returned as metadata for the caller's renderer setup.
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 180);
  camera.position.set(0, 3.3, 8.6); camera.lookAt(0, 1.8, -1);
  scene.userData.courtCamera = camera;
  scene.userData.playerPositions = [new THREE.Vector3(-1.65, 0, 0), new THREE.Vector3(1.65, 0, 0)];
  return { camera, playerPositions: scene.userData.playerPositions };
}
