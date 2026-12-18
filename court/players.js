import * as THREE from 'three';

// Two original, toy-like streetballers built from faceted primitives. The local
// forward axis is +Z; callers can rotate the returned group to face the court.
export function createPlayer(side) {
  const left = side === 0;
  const palette = left
    ? { skin: 0x8b5038, uniform: 0x32e5cd, trim: 0x123d48, shoe: 0xf2eee5, hair: 0x171719, accent: 0xf4c95d }
    : { skin: 0x502c25, uniform: 0xff6434, trim: 0x4c1f27, shoe: 0xe9e3da, hair: 0x151316, accent: 0xffd4a7 };
  const mat = (color, roughness = 0.78, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness, flatShading: true });
  const materials = {
    skin: mat(palette.skin), cloth: mat(palette.uniform), trim: mat(palette.trim),
    shoe: mat(palette.shoe), sole: mat(0x25252a), hair: mat(palette.hair),
    accent: mat(palette.accent), white: mat(0xf4eee2), iris: mat(0x211912),
    mouth: mat(0x401d20), sock: mat(left ? 0x153c42 : 0x4f2524),
  };
  const group = new THREE.Group();
  group.name = left ? 'Teal Braids' : 'Orange Headband';
  const parts = {};
  const sphereGeo = new THREE.IcosahedronGeometry(1, 1);
  const capsule = (name, parent, material, a, b, radius, radialSegments = 7) => {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    const delta = end.clone().sub(start);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.88, radius, delta.length(), radialSegments, 1), material);
    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh);
    return mesh;
  };
  const blob = (name, parent, material, pos, scale, detail = 1) => {
    const mesh = new THREE.Mesh(detail === 2 ? new THREE.DodecahedronGeometry(1, 0) : sphereGeo, material);
    mesh.name = name; mesh.position.set(...pos); mesh.scale.set(...scale); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const pivot = (name, pos, parent = group) => { const p = new THREE.Group(); p.name = name; p.position.set(...pos); parent.add(p); return p; };

  // Feet start on the ground; segmented shorts and long legs keep the silhouette athletic.
  for (const sign of [-1, 1]) {
    const leg = pivot(sign < 0 ? 'left leg' : 'right leg', [sign * 0.19, 0.91, 0]);
    parts[sign < 0 ? 'legL' : 'legR'] = leg;
    blob('thigh', leg, materials.skin, [0, -0.15, 0], [0.145, 0.30, 0.15], 2);
    capsule('shin', leg, materials.skin, [0, -0.30, 0], [0, -0.64, 0.02], 0.105, 7);
    blob('sock', leg, materials.sock, [0, -0.68, 0.02], [0.11, 0.12, 0.12]);
    const foot = pivot('sneaker pivot', [0, -0.79, 0.08], leg);
    blob('chunky sneaker', foot, materials.shoe, [0, -0.04, 0.10], [0.145, 0.105, 0.27], 2);
    blob('rubber sole', foot, materials.sole, [0, -0.115, 0.11], [0.15, 0.035, 0.265]);
    capsule('lace stripe', foot, materials.accent, [-0.07, 0.005, 0.12], [0.07, 0.005, 0.12], 0.018, 5);
  }
  const shorts = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.27, 0.38, 8, 1), materials.trim);
  shorts.name = 'oversized shorts'; shorts.position.set(0, 0.96, 0); shorts.castShadow = true; group.add(shorts);
  const shortPanels = blob('jersey shorts', group, materials.cloth, [0, 0.84, 0], [0.30, 0.17, 0.20], 2);
  blob('waistband', group, materials.accent, [0, 1.13, 0], [0.29, 0.045, 0.19]);

  const torso = pivot('torso', [0, 1.30, 0]); parts.torso = torso;
  const jersey = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.62, 8, 1), materials.cloth);
  jersey.name = 'oversized jersey'; jersey.position.y = 0.02; jersey.castShadow = true; torso.add(jersey);
  blob('front jersey panel', torso, materials.cloth, [0, 0.02, 0.205], [0.245, 0.28, 0.091], 2);
  // Broad shoulder panels and piping read clearly at game-camera scale.
  for (const x of [-0.29, 0.29]) {
    blob('armhole piping', torso, materials.accent, [x, 0.22, 0], [0.07, 0.13, 0.11]);
  }
  blob('neck', torso, materials.skin, [0, 0.37, 0], [0.105, 0.14, 0.11]);

  // Large, high-contrast jersey digits formed from simple bars.
  const number = left ? '7' : '3';
  const digitMaterial = materials.white;
  const bar = (name, x, y, width, height) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.025), digitMaterial);
    m.name = name; m.position.set(x, y, 0.333); m.castShadow = true; torso.add(m);
  };
  if (number === '7') { bar('number 7 top', 0, 0.09, 0.14, 0.035); bar('number 7 diagonal', 0.025, -0.005, 0.035, 0.18); }
  else { bar('number 3 top', 0, 0.10, 0.12, 0.03); bar('number 3 middle', 0, 0.005, 0.12, 0.03); bar('number 3 bottom', 0, -0.09, 0.12, 0.03); bar('number 3 spine', 0.05, 0, 0.03, 0.18); }

  const head = pivot('head', [0, 1.90, 0]); parts.head = head;
  blob('face', head, materials.skin, [0, 0, 0], [0.22, 0.255, 0.19], 2);
  // Ears, cheek planes, nose, brows, eyes and a readable smile.
  for (const x of [-1, 1]) {
    blob('ear', head, materials.skin, [x * 0.22, 0.005, 0], [0.07, 0.09, 0.075]);
    blob('ear stud', head, materials.accent, [x * 0.245, -0.005, 0.045], [0.025, 0.025, 0.018]);
    blob('brow', head, materials.hair, [x * 0.087, 0.075, 0.17], [0.065, 0.025, 0.026]);
    blob('eye white', head, materials.white, [x * 0.083, 0.025, 0.171], [0.041, 0.036, 0.025]);
    blob('eye', head, materials.iris, [x * 0.083, 0.023, 0.194], [0.018, 0.025, 0.014]);
  }
  blob('nose', head, materials.skin, [0, -0.025, 0.19], [0.045, 0.065, 0.055]);
  capsule('smile', head, materials.mouth, [-0.055, -0.105, 0.166], [0.055, -0.105, 0.166], 0.014, 5);

  if (left) {
    // Braids trail behind the temples and move with the head.
    for (const x of [-0.18, -0.11, -0.035, 0.04, 0.115, 0.19]) {
      capsule('braid', head, materials.hair, [x, 0.20, -0.005], [x * 1.12, -0.12, -0.02], 0.032, 6);
      blob('braid bead', head, materials.accent, [x * 1.12, -0.13, -0.02], [0.038, 0.035, 0.038]);
    }
    blob('braided crown', head, materials.hair, [0, 0.20, -0.01], [0.22, 0.085, 0.19], 2);
  } else {
    blob('rounded afro', head, materials.hair, [0, 0.205, -0.005], [0.285, 0.18, 0.235], 2);
    // A thin band arcs across the brow as several chunky ribbon segments.
    for (const x of [-0.16, -0.08, 0, 0.08, 0.16]) {
      blob('headband', head, materials.accent, [x, 0.155, 0.13], [0.07, 0.035, 0.035]);
    }
  }

  const arms = {};
  for (const sign of [-1, 1]) {
    const name = sign < 0 ? 'armL' : 'armR';
    const shoulder = pivot(name, [sign * 0.29, 1.48, 0]); parts[name] = shoulder; arms[name] = shoulder;
    blob('shoulder sleeve', shoulder, materials.cloth, [sign * 0.035, -0.035, 0], [0.14, 0.15, 0.15], 2);
    const upper = pivot('upper arm', [sign * 0.09, -0.08, 0]); shoulder.add(upper);
    capsule('upper arm skin', upper, materials.skin, [sign * 0.02, -0.03, 0], [sign * 0.13, -0.28, 0.015], 0.09);
    const elbow = pivot('elbow', [sign * 0.13, -0.28, 0.015]); upper.add(elbow);
    blob('elbow', elbow, materials.skin, [0, 0, 0], [0.09, 0.09, 0.09]);
    capsule('forearm', elbow, materials.skin, [0, 0, 0], [sign * 0.02, -0.25, 0.045], 0.075);
    const wrist = pivot('wrist', [sign * 0.02, -0.25, 0.045]); elbow.add(wrist);
    blob('wristband', wrist, materials.accent, [0, -0.005, 0], [0.08, 0.035, 0.085]);
    const hand = new THREE.Group(); hand.name = 'ball hand'; wrist.add(hand);
    blob('palm', hand, materials.skin, [0, -0.055, 0.04], [0.09, 0.085, 0.055]);
    for (let i = 0; i < 4; i++) {
      const fx = (i - 1.5) * 0.038;
      capsule('finger', hand, materials.skin, [fx, -0.09, 0.06], [fx + sign * 0.012, -0.16, 0.085], 0.015, 5);
    }
    capsule('thumb', hand, materials.skin, [sign * 0.07, -0.04, 0.05], [sign * 0.12, -0.10, 0.10], 0.02, 5);
    parts[name + 'Elbow'] = elbow; parts[name + 'Wrist'] = wrist; parts[name + 'Hand'] = hand;
  }

  const holdSide = left ? 'armRHand' : 'armLHand';
  const hand = new THREE.Object3D();
  hand.name = 'ball center';
  parts[holdSide].add(hand);
  hand.position.set(left ? 0.035 : -0.035, -0.04, 0.19);

  const rest = {};
  for (const key of ['torso', 'head', 'armL', 'armR', 'armLElbow', 'armRElbow', 'legL', 'legR']) rest[key] = parts[key].rotation.clone();
  const lerp = (a, b, p) => a + (b - a) * THREE.MathUtils.clamp(p, 0, 1);
  function pose(t, action = 'idle', phase = 0) {
    const cycle = t * (left ? 4.4 : 4.0);
    const sway = Math.sin(cycle) * 0.035;
    for (const key of Object.keys(rest)) parts[key].rotation.copy(rest[key]);
    if (action === 'shoot') {
      const p = THREE.MathUtils.clamp(phase, 0, 1);
      const wind = p < 0.4 ? p / 0.4 : 1 - (p - 0.4) / 0.6;
      parts.torso.rotation.x = lerp(0, -0.18, wind);
      parts.torso.rotation.z = lerp(0, left ? 0.04 : -0.04, wind);
      parts.head.rotation.x = lerp(0, -0.08, wind);
      parts.armR.rotation.x = left ? lerp(0, -2.35, p < 0.4 ? p / 0.4 : 1) : 0;
      parts.armL.rotation.x = left ? 0 : lerp(0, -2.35, p < 0.4 ? p / 0.4 : 1);
      parts.armRElbow.rotation.x = left ? lerp(0, -0.35, wind) : 0;
      parts.armLElbow.rotation.x = left ? 0 : lerp(0, -0.35, wind);
      parts.armRHand.rotation.x = left ? lerp(0, -0.5, wind) : 0;
      parts.armLHand.rotation.x = left ? 0 : lerp(0, -0.5, wind);
      parts.legL.rotation.x = lerp(0, 0.18, wind);
      parts.legR.rotation.x = lerp(0, -0.12, wind);
      group.position.y = Math.sin(Math.PI * Math.min(1, p / 0.4)) * 0.08;
    } else if (action === 'guard') {
      parts.torso.rotation.x = -0.08 + sway;
      parts.armL.rotation.z = -0.62 + Math.sin(cycle * 1.3) * 0.07;
      parts.armR.rotation.z = 0.62 - Math.sin(cycle * 1.3) * 0.07;
      parts.armLElbow.rotation.x = -0.68; parts.armRElbow.rotation.x = -0.68;
      parts.legL.rotation.z = 0.08; parts.legR.rotation.z = -0.08;
      group.position.y = Math.abs(Math.sin(cycle)) * 0.025;
    } else {
      parts.torso.rotation.z = sway;
      parts.head.rotation.z = -sway * 0.65;
      parts.armL.rotation.x = Math.sin(cycle * 0.8) * 0.035;
      parts.armR.rotation.x = -Math.sin(cycle * 0.8) * 0.035;
      group.position.y = Math.sin(cycle * 2) * 0.008;
    }
  }
  group.position.y = 0;
  return { group, pose, hand };
}
