/* Visualizador 3D: corpo humano musculoso (malha do MakeHuman, CC0) com esqueleto de 163 ossos.
   Os ossos seguem as posições de fig.js / poses.js. Os músculos trabalhados acendem na própria pele.
   Arraste para girar, toque para pausar. */
import * as THREE from './three.module.min.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { EffectComposer } from './jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './jsm/postprocessing/OutputPass.js';

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PRIM = new THREE.Color('#ff2d2d'), SEC = new THREE.Color('#ff9418');
const FIXED = { 30: new THREE.Color('#111214'), 31: new THREE.Color('#0c0c0e'), 32: new THREE.Color('#f4f4f4') }; // short, tênis, sola

let renderer = null, envTex = null, bodyData = null;
const BODY_V = 16;
function getRenderer() {
  if (renderer) return renderer;
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const pm = new THREE.PMREMGenerator(renderer);
  envTex = pm.fromScene(new RoomEnvironment(), .04).texture;
  return renderer;
}

export async function loadBody() {
  if (bodyData) return bodyData;
  const mod = await import('./bodydata.js?v=' + BODY_V);
  const meta = mod.META, raw = atob(mod.BIN), buf = new ArrayBuffer(raw.length), u8 = new Uint8Array(buf);
  for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
  const o = meta.offsets;
  bodyData = { meta,
    pos: new Float32Array(buf, o[0][0], o[0][1] / 4), idx: new Uint16Array(buf, o[1][0], o[1][1] / 2),
    si: new Uint8Array(buf, o[2][0], o[2][1]), sw: new Uint8Array(buf, o[3][0], o[3][1]),
    mid: new Uint8Array(buf, o[4][0], o[4][1]), mw: new Uint8Array(buf, o[5][0], o[5][1]),
    cav: new Uint8Array(buf, o[6][0], o[6][1]), vein: new Uint8Array(buf, o[7][0], o[7][1]) };
  return bodyData;
}

const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 28);
const unitSphere = new THREE.SphereGeometry(1, 24, 16);
const tmpM = new THREE.Matrix4();
function place(mesh, pos, X, Y, Z, sx, sy, sz) { tmpM.makeBasis(X, Y, Z); mesh.matrix.copy(tmpM).scale(v3(sx, sy, sz)).setPosition(pos); mesh.matrixWorldNeedsUpdate = true; }
function frameQ(dir, front) { // quaternion de uma base com Y = dir e Z ≈ front
  const Y = dir.clone().normalize();
  let Z = front.clone().sub(Y.clone().multiplyScalar(front.dot(Y))); if (Z.lengthSq() < 1e-8) Z = Math.abs(Y.z) < .9 ? v3(0, 0, 1) : v3(1, 0, 0);
  Z.normalize(); const X = Y.clone().cross(Z).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
}

export function make3D(host, ex, info) {
  const R = getRenderer(), B = bodyData;
  const scene = new THREE.Scene(); scene.environment = envTex;
  const view = ex.view || 'side', side = view === 'side';
  const ex2 = window.Fig.normalize(ex);
  const res = k => window.Fig.resolve(Object.assign({ view: ex2.view, footMode: ex.floor === false ? 'relax' : 'auto' }, window.Fig.lerp(ex2.a, ex2.b, k)));
  const map = (p, lat = 0) => side ? v3(lat, -p[1], p[0]) : v3(p[0], -p[1], 0);
  const mapDir = d => side ? v3(0, -d[1], d[0]) : v3(d[0], -d[1], 0);
  const meta = B.meta, SC = 42 / meta.measure.thigh;

  // ---------- luzes ----------
  scene.add(new THREE.HemisphereLight(0xf2f2f5, 0x18181c, .5));
  const key = new THREE.DirectionalLight(0xfff4e8, 2.1); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0004; key.shadow.normalBias = .5;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x6f9bff, 2.0); scene.add(rim, rim.target);
  const rim2 = new THREE.DirectionalLight(0xffb27a, 1.0); scene.add(rim2, rim2.target);

  // ---------- corpo com pele ----------
  const geo = new THREE.BufferGeometry();
  const P = new Float32Array(B.pos.length); for (let i = 0; i < P.length; i++) P[i] = B.pos[i] * SC;
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setIndex(new THREE.BufferAttribute(B.idx, 1));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Uint16Array.from(B.si), 4));
  const swf = new Float32Array(B.sw.length); for (let i = 0; i < swf.length; i++) swf[i] = B.sw[i] / 255;
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(swf, 4));
  const [prim, sec] = info.parts;
  const parts = meta.parts;
  // cor por vértice (rgb) + força (a); a parte trabalhada pulsa com o uniforme uGlow
  const mcol = new Float32Array(B.mid.length * 4), base = new THREE.Color('#ececef');
  const roleOf = id => { const n = parts[id - 1]; return n ? (prim.includes(n) ? 1 : sec.includes(n) ? 2 : 0) : 0; };
  for (let i = 0; i < B.mid.length; i++) {
    let id = B.mid[i]; const w = B.mw[i] / 255; let c = null, a = 0, glow = 0;
    const inShorts = id >= 100; if (inShorts) id -= 100; // glúteo coberto pelo short
    if (FIXED[id]) { c = FIXED[id]; a = 1; }
    else if (id) { const r = roleOf(id); if (r) { c = r === 1 ? PRIM : SEC; a = Math.min(1, w * 1.25); glow = r === 1 ? 1 : .55; } }
    if (inShorts) { c = glow ? FIXED[30].clone().lerp(c, Math.min(1, w * 1.25)) : FIXED[30]; a = 1; }
    const cc = c || base;
    mcol.set([cc.r, cc.g, cc.b, a], i * 4);
    mcol[i * 4 + 3] = a + glow * 10; // parte inteira = glow, fração = mistura
  }
  geo.setAttribute('mcol', new THREE.BufferAttribute(mcol, 4));
  const cv = new Float32Array(B.cav.length * 2); for (let i = 0; i < B.cav.length; i++) { cv[i * 2] = B.cav[i] / 255; cv[i * 2 + 1] = B.vein[i] / 255; }
  geo.setAttribute('cavv', new THREE.BufferAttribute(cv, 2));
  geo.computeVertexNormals();

  const mat = new THREE.MeshPhysicalMaterial({ color: base, roughness: .42, metalness: 0, clearcoat: .55, clearcoatRoughness: .4, sheen: .35, sheenColor: new THREE.Color('#ffffff'), envMapIntensity: .7 });
  const uGlow = { value: .5 };
  mat.onBeforeCompile = sh => {
    sh.uniforms.uGlow = uGlow;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mcol;\nattribute vec2 cavv;\nvarying vec4 vM;\nvarying float vG;\nvarying vec2 vC;\nvarying float vFix;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = floor(mcol.a / 10.0) ; vM = vec4(mcol.rgb, mcol.a - vG * 10.0); vC = cavv; vFix = (vG < 0.5 && vM.a > 0.99) ? 1.0 : 0.0;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow;\nvarying vec4 vM;\nvarying float vG;\nvarying vec2 vC;\nvarying float vFix;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.roughness = mix(material.roughness, 0.82, vFix);\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= 1.0 - vFix;\n#endif\n#ifdef USE_SHEEN\nmaterial.sheenColor *= 1.0 - vFix;\n#endif')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vM.rgb, clamp(vM.a, 0.0, 1.0));\nfloat cavk = smoothstep(0.0, 1.0, vC.x);\ndiffuseColor.rgb *= 1.0 - 0.55 * cavk;\ndiffuseColor.rgb *= 1.0 - 0.10 * vC.y;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vM.rgb * clamp(vM.a,0.0,1.0) * vG * (0.5 + 3.6 * uGlow) * (1.0 - 0.4 * cavk);');
  };
  mat.customProgramCacheKey = () => 'musclev3';

  // esqueleto
  const bones = meta.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; return o; });
  const restHead = meta.bones.map(b => v3(...b.h).multiplyScalar(SC)), restTail = meta.bones.map(b => v3(...b.t).multiplyScalar(SC));
  meta.bones.forEach((b, i) => { if (b.p >= 0) { bones[b.p].add(bones[i]); bones[i].position.copy(restHead[i]).sub(restHead[b.p]); } else bones[i].position.copy(restHead[i]); });
  const rootBones = bones.filter((b, i) => meta.bones[i].p < 0);
  const mesh = new THREE.SkinnedMesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  rootBones.forEach(b => mesh.add(b));
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones));
  scene.add(mesh);
  const BI = {}; meta.bones.forEach((b, i) => BI[b.n] = i);
  const restDir = i => restTail[i].clone().sub(restHead[i]).normalize();
  const jointDir = (a, b) => restHead[BI[b]].clone().sub(restHead[BI[a]]).normalize();
  const hipMid0 = restHead[BI['upperleg01.L']].clone().add(restHead[BI['upperleg01.R']]).multiplyScalar(.5);
  const shMid0 = restHead[BI['upperarm01.L']].clone().add(restHead[BI['upperarm01.R']]).multiplyScalar(.5);
  const spineUp0 = shMid0.clone().sub(hipMid0).normalize();
  const fwd = v3(0, 0, 1);
  const rest = {
    torso: frameQ(spineUp0, fwd),
    ua: s => frameQ(jointDir('upperarm01.' + s, 'lowerarm01.' + s), fwd),
    fa: s => frameQ(jointDir('lowerarm01.' + s, 'wrist.' + s), fwd),
    wr: s => frameQ(restDir(BI['wrist.' + s]), fwd),
    th: s => frameQ(jointDir('upperleg01.' + s, 'lowerleg01.' + s), fwd),
    sh: s => frameQ(jointDir('lowerleg01.' + s, 'foot.' + s), fwd),
    ft: s => frameQ(restDir(BI['foot.' + s]), v3(0, 1, 0))
  };
  const restQ = {}; for (const s of ['L', 'R']) for (const k of ['ua', 'fa', 'wr', 'th', 'sh', 'ft']) restQ[k + s] = rest[k](s);
  // mão em repouso: direção (punho -> nó do dedo médio) e normal da palma (lado para onde os dedos fecham)
  const HR = {};
  for (const s of ['L', 'R']) {
    const w = restHead[BI['wrist.' + s]], k3 = restHead[BI['finger3-1.' + s]], tip = restTail[BI['finger3-3.' + s]];
    const hd = k3.clone().sub(w).normalize();
    let palm = tip.clone().sub(k3); palm.sub(hd.clone().multiplyScalar(palm.dot(hd))).normalize();
    const faD = restHead[BI['wrist.' + s]].clone().sub(restHead[BI['lowerarm01.' + s]]).normalize();
    HR[s] = { hand: frameQ(hd, palm), fa: frameQ(faD, palm), palm, hd };
  }
  const CURL = {}; // eixo de flexão de cada osso dos dedos (em coordenadas de repouso)
  meta.bones.forEach((mb, i) => { const m = /^finger(\d)-(\d)\.([LR])$/.exec(mb.n); if (!m) return;
    const s = m[3], d = restDir(i);
    let ax;
    if (m[1] === '1') { // dedão: fecha por cima do indicador e do médio (oposição)
      const tgt = restHead[BI['finger2-2.' + s]].clone().lerp(restHead[BI['finger3-2.' + s]], .4).addScaledVector(HR[s].palm, 1.2);
      ax = d.clone().cross(tgt.sub(restHead[i])).normalize();
    } else ax = d.clone().cross(HR[s].palm).normalize();
    CURL[i] = { f: +m[1], j: +m[2], s, ax }; });
  const gripOf = k => { const g = ex.grip || (holdingAny ? 'pro' : 'relax'); return Array.isArray(g) ? g : [g, g]; };
  const holdingAny = !!ex.hold || (ex.props || []).some(p => p.k === 'bar' || p.k === 'cable' || p.k === 'barAt');
  const worldQ = new Array(bones.length);
  const fingerBones = meta.bones.map((b, i) => /finger|thumb/.test(b.n) ? i : -1).filter(i => i >= 0);
  const holding = !!ex.hold || (ex.props || []).some(p => p.k === 'bar' || p.k === 'cable');

  // calcula todas as rotações a partir da pose 2D
  function limbs(b) {
    const out = {};
    for (const [s, A, Lg] of [['L', b.arm, b.leg], ['R', b.arm2, b.leg2]]) {
      const sg = s === 'L' ? 1 : -1;
      const nrm = (p, q) => { if (!side) return v3(0, 0, 1); const a = Math.atan2(q[0] - p[0], q[1] - p[1]); return mapDir([Math.cos(a), -Math.sin(a)]).normalize(); };
      const d = (p, q) => mapDir([q[0] - p[0], q[1] - p[1]]).normalize();
      out[s] = { ua: [d(A.S, A.E), nrm(A.S, A.E)], fa: [d(A.E, A.W), nrm(A.E, A.W)], wr: [d(A.W, A.H), nrm(A.E, A.W)],
        th: [d(Lg.P, Lg.K), nrm(Lg.P, Lg.K)], sh: [d(Lg.K, Lg.A), nrm(Lg.K, Lg.A)], ft: [d(Lg.A, Lg.Toe), nrm(Lg.A, Lg.Toe)], sg };
      if (side && (ex.narrow || ex.narrowB)) { // pegada fechada (+) ou cotovelos abertos para fora (−), pode mudar ao longo do movimento
        const nA = ex.narrow || [0, 0], nB = ex.narrowB || nA, ku = nA[0] + (nB[0] - nA[0]) * curK, kf = nA[1] + (nB[1] - nA[1]) * curK;
        out[s].ua[0] = out[s].ua[0].clone().add(v3(-sg * ku, 0, 0)).normalize();
        out[s].fa[0] = out[s].fa[0].clone().add(v3(-sg * kf, 0, 0)).normalize();
        out[s].wr[0] = out[s].fa[0].clone(); }
      if (!side) { // vista frontal: a "frente" do membro é +Z, mas o pé aponta para a frente
        out[s].ft = [v3(0, -.35, 1).normalize(), v3(0, 1, .35).normalize()];
        if ((ex2.a.legScale ?? 1) < 1) { // sentado: coxas para a frente, canelas para baixo
          out[s].th = [v3(sg * .14, -.05, 1).normalize(), v3(0, 1, 0)];
          out[s].sh = [v3(sg * .06, -1, .15).normalize(), v3(0, 0, 1)];
        }
      }
    }
    return out;
  }
  const qI = new THREE.Quaternion();
  let curGrip = 'relax', tNow = 0;
  function fingerAmt(cu) { // quanto cada osso dos dedos fecha
    const g = curGrip, thumb = cu.f === 1;
    const S = g === 'flat' ? .04 : g === 'relax' ? .32 : g === 'fist' ? 1.15 : 1;
    const A = thumb ? [.55, .8, .7] : [1.15, 1.45, .95];
    return A[cu.j - 1] * S * (thumb && g !== 'flat' ? 1 : 1);
  }
  // palma conforme a pegada: supinada (palma para o lado que o antebraço dobra), pronada (oposto), neutra (palmas uma para a outra)
  function palmFor(g, a, T) {
    const X = v3(1, 0, 0);
    if (g === 'sup') return a.nF.clone();
    if (g === 'pro') return a.nF.clone().negate();
    if (g === 'neu') return side ? X.clone().multiplyScalar(-a.sg) : X.clone().multiplyScalar(-a.sg);
    if (g === 'lat') return a.hand.clone().cross(v3(0, 0, 1)).multiplyScalar(a.sg);
    if (g === 'flat') return v3(0, -1, 0);
    return X.clone().multiplyScalar(-a.sg).lerp(a.nF, .35); // relaxada: quase neutra
  }
  function handSet(s, a, k, T, F, set) {
    const [gA, gB] = gripOf(k);
    curGrip = k < .5 ? gA : gB;
    let hand = a.hand.clone();
    if (curGrip === 'flat' || gA === 'flat') { // mão espalmada: dedos para a frente (ou para a cabeça), palma no apoio
      const fd = ex.flatDir === 'head' ? T.clone().setY(0) : ex.flatDir === 'back' ? v3(0, 0, -1) : v3(0, 0, 1);
      if (fd.lengthSq() < .01) fd.set(0, 0, 1); hand = fd.normalize().add(v3(0, -.08, 0)).normalize();
    }
    let p;
    if (gA !== gB) { const pa = palmFor(gA, a, T), pb = palmFor(gB, a, T), pn = palmFor('neu', a, T);
      p = k < .5 ? pa.clone().lerp(pn, k * 2) : pn.clone().lerp(pb, (k - .5) * 2); }
    else p = palmFor(gA, a, T);
    p.sub(hand.clone().multiplyScalar(p.dot(hand))); if (p.lengthSq() < 1e-4) p = a.nF.clone(); p.normalize();
    const pf = p.clone().sub(a.fa.clone().multiplyScalar(p.dot(a.fa))).normalize();
    const twistQ = frameQ(a.fa, pf).multiply(HR[s].fa.clone().invert());
    const base = set[BI['lowerarm01.' + s]] || twistQ;
    set[BI['lowerarm01.' + s]] = base.clone().slerp(twistQ, .35);
    set[BI['lowerarm02.' + s]] = base.clone().slerp(twistQ, .85);
    set[BI['wrist.' + s]] = frameQ(hand, p).multiply(HR[s].hand.clone().invert());
  }
  let curK = 0;
  function pose(k) {
    curK = k;
    const b = res(k);
    let T, F;
    if (side) { T = mapDir([Math.sin(b.t * Math.PI / 180), Math.cos(b.t * Math.PI / 180)]).normalize(); F = mapDir(b.front).normalize(); }
    else { T = map(b.S).sub(map(b.hip)).normalize(); F = v3(0, 0, 1); }
    // rotação do tronco (giro do abdômen, ex.: Russian twist): gira o tronco e leva os braços junto
    const twq = ex.twist ? new THREE.Quaternion().setFromAxisAngle(T, (ex.twist[0] + (ex.twist[1] - ex.twist[0]) * k) * Math.PI / 180) : null;
    if (twq) F = F.clone().applyQuaternion(twq);
    const Dt = frameQ(T, F).multiply(rest.torso.clone().invert());
    const LB = limbs(b);
    if (twq) for (const s2 of ['L', 'R']) for (const key of ['ua', 'fa', 'wr']) LB[s2][key] = LB[s2][key].map(v => v.clone().applyQuaternion(twq));
    const set = {}, armV = {};
    set[BI.root] = qI.clone().slerp(Dt, .88);
    [['spine05', .92], ['spine04', .96], ['spine03', 1], ['spine02', 1], ['spine01', 1]].forEach(([n, f]) => set[BI[n]] = qI.clone().slerp(Dt, f));
    for (const s of ['L', 'R']) {
      const l = LB[s], Q = (key, n) => frameQ(l[key][0], l[key][1]).multiply(restQ[key + s].clone().invert());
      set[BI['upperarm01.' + s]] = Q('ua'); set[BI['lowerarm01.' + s]] = Q('fa');
      armV[s] = { fa: l.fa[0].clone(), nF: l.fa[1].clone(), hand: l.wr[0].clone(), sg: l.sg };
      set[BI['upperleg01.' + s]] = Q('th'); set[BI['lowerleg01.' + s]] = Q('sh'); set[BI['foot.' + s]] = Q('ft');
    }
    // mãos segurando uma barra apoiada no corpo (agachamento, good morning, elevação pélvica): IK em 3D
    const barP = (ex.props || []).find(p => p.k === 'barAt');
    if (barP) set.__bar = { b, barP, T, F };
    // percorre a hierarquia: rotação local = inv(pai) * mundo
    const walk = () => meta.bones.forEach((mb, i) => {
      const pw = mb.p >= 0 ? worldQ[mb.p] : qI;
      let w = set[i] ?? pw.clone();
      const cu = CURL[i];
      if (cu) { const amt = fingerAmt(cu); if (amt) w = pw.clone().multiply(new THREE.Quaternion().setFromAxisAngle(cu.ax, amt)); }
      worldQ[i] = w;
      bones[i].quaternion.copy(pw.clone().invert().multiply(w));
    });
    function solveHands() { for (const s of ['L', 'R']) if (armV[s]) handSet(s, armV[s], k, T, F, set); }
    solveHands();
    walk();
    if (set.__bar) { // segunda passada: mira os braços na barra
      const { barP } = set.__bar; placeRoot(b); 
      const c = pt2(b, barP.at), o = barP.off || [0, 0]; const bar = map([c[0] + o[0], c[1] + o[1]], 0);
      for (const s of ['L', 'R']) {
        const sg = s === 'L' ? 1 : -1;
        const S = bonePos('upperarm01.' + s), tgt = bar.clone().add(v3(sg * 27, 0, 0));
        const l1 = restHead[BI['lowerarm01.' + s]].distanceTo(restHead[BI['upperarm01.' + s]]), l2 = restHead[BI['wrist.' + s]].distanceTo(restHead[BI['lowerarm01.' + s]]) + 4;
        let d = tgt.clone().sub(S); const dl = Math.min(d.length(), l1 + l2 - .01); d.normalize();
        const pole = (barP.pole === 'up' ? T.clone() : T.clone().multiplyScalar(-1)).add(v3(sg * .8, 0, 0)).add(F.clone().multiplyScalar(barP.pole === 'up' ? 0 : -.6)).normalize();
        const a = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + dl * dl - l2 * l2) / (2 * l1 * dl))));
        const pp = pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize();
        const E = S.clone().add(d.clone().multiplyScalar(Math.cos(a) * l1)).add(pp.multiplyScalar(Math.sin(a) * l1));
        const uaD = E.clone().sub(S).normalize(), faD = tgt.clone().sub(E).normalize();
        const nU = faD.clone().sub(uaD.clone().multiplyScalar(faD.dot(uaD))).normalize();
        set[BI['upperarm01.' + s]] = frameQ(uaD, nU).multiply(restQ['ua' + s].clone().invert());
        set[BI['lowerarm01.' + s]] = frameQ(faD, nU.clone().negate().lerp(F, .2)).multiply(restQ['fa' + s].clone().invert());
        armV[s] = { fa: faD.clone(), nF: nU.clone(), hand: faD.clone(), sg };
      }
      solveHands(); walk();
    }
    placeRoot(b);
    return b;
  }
  function placeRoot(b) { // centro dos quadris no ponto do quadril 2D
    const rootI = BI.root;
    bones[rootI].position.set(0, 0, 0); mesh.updateMatrixWorld(true);
    const hL = new THREE.Vector3().setFromMatrixPosition(bones[BI['upperleg01.L']].matrixWorld), hR = new THREE.Vector3().setFromMatrixPosition(bones[BI['upperleg01.R']].matrixWorld);
    const cur = hL.add(hR).multiplyScalar(.5);
    bones[rootI].position.copy(map(b.hip, 0).sub(cur));
    mesh.updateMatrixWorld(true);
  }
  const bonePos = n => new THREE.Vector3().setFromMatrixPosition(bones[BI[n]].matrixWorld);
  const tipOff = {}; // ponta de cada falange distal (em coordenadas locais do osso)
  const fingerTip = (n) => { const i = BI[n]; if (!tipOff[n]) tipOff[n] = restTail[i].clone().sub(restHead[i]); return bones[i].localToWorld(tipOff[n].clone()); };
  const grip = s => { // centro do punho fechado: média das juntas e pontas dos dedos indicador..mínimo
    const c = new THREE.Vector3(); let n = 0;
    for (const f of [2, 3, 4, 5]) {
      for (const j of [1, 2, 3]) { const b0 = `finger${f}-${j}.${s}`; if (BI[b0] == null) continue; c.add(bonePos(b0)); n++; }
      const tip = `finger${f}-3.${s}`; if (BI[tip] != null) { c.add(fingerTip(tip)); n++; }
    }
    return n ? c.divideScalar(n) : bonePos('wrist.' + s); };
  const handleAxis = s => bonePos('finger5-1.' + s).sub(bonePos('finger2-1.' + s)).normalize();
  const anklePos = s => bonePos('foot.' + s);

  // ---------- tênis ----------
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x111215, roughness: .62, metalness: .05 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xcfd0d2, roughness: .85 });
  const lineMat = new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: .5 });
  const shoes = ['L', 'R'].map(s => {
    const g = new THREE.Group(); g.matrixAutoUpdate = false;
    const up = new THREE.Mesh(unitSphere, shoeMat); up.scale.set(4.5, 13.2, 4.6); up.position.set(0, 0, 1.2); up.castShadow = true; g.add(up);
    const toe = new THREE.Mesh(unitSphere, shoeMat); toe.scale.set(4.4, 5.2, 3.2); toe.position.set(0, 8.2, -.3); toe.castShadow = true; g.add(toe);
    const col = new THREE.Mesh(unitCyl, shoeMat); col.scale.set(3.9, 5, 3.9); col.rotation.x = Math.PI / 2; col.position.set(0, -4.5, 4.6); g.add(col);
    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(1, 1, 6, 16), soleMat); sole.scale.set(4.35, 10.2, 1.25); sole.position.set(0, .8, -2.75); sole.castShadow = true; g.add(sole);
    scene.add(g); return { s, g }; });
  const tmpQ = new THREE.Quaternion();
  function placeShoes() {
    for (const { s, g } of shoes) {
      const A = bonePos('foot.' + s), B = bonePos('toe3-1.' + s);
      const fd = B.clone().sub(A); const len = fd.length(); fd.normalize();
      tmpQ.setFromRotationMatrix(new THREE.Matrix4().extractRotation(bones[BI['foot.' + s]].matrixWorld));
      let upv = v3(0, 1, 0).applyQuaternion(tmpQ); upv.sub(fd.clone().multiplyScalar(upv.dot(fd))).normalize();
      const X = fd.clone().cross(upv).normalize();
      const c = A.clone().addScaledVector(fd, len * .38).addScaledVector(upv, -2.2);
      g.matrix.makeBasis(X, fd, upv).setPosition(c); g.matrixWorldNeedsUpdate = true;
    }
  }

  // ---------- equipamentos ----------
  const M = {
    iron: new THREE.MeshStandardMaterial({ color: 0x1d1f23, roughness: .3, metalness: .7 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: .32, metalness: 1 }),
    pad: new THREE.MeshStandardMaterial({ color: 0x1c1d21, roughness: .6, envMapIntensity: .3 }),
    frame: new THREE.MeshStandardMaterial({ color: 0x3c4048, roughness: .35, metalness: .8 }),
    trail: new THREE.MeshBasicMaterial({ color: 0x45b0ff }),
    rope: new THREE.MeshStandardMaterial({ color: 0x24262b, roughness: .85 }),
    glow: new THREE.MeshBasicMaterial({ color: 0x2f7dff, transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false })
  };
  const root = new THREE.Group(); scene.add(root);
  const mk = (g, m, cast = true) => { const o = new THREE.Mesh(g, m); o.matrixAutoUpdate = false; o.castShadow = cast; o.receiveShadow = true; root.add(o); return o; };
  const group = () => { const g = new THREE.Group(); g.matrixAutoUpdate = false; root.add(g); return g; };
  const add = (g, geo, m, s, r, p) => { const o = new THREE.Mesh(geo, m); o.scale.set(...s); if (r) o.rotation.set(...r); if (p) o.position.set(...p); o.castShadow = true; g.add(o); return o; };
  const dumbbell = () => { const g = group(); add(g, unitCyl, M.steel, [1.15, 16, 1.15], [0, 0, Math.PI / 2]);
    for (const sx of [-1, 1]) { add(g, unitCyl, M.iron, [5.6, 3.6, 5.6], [0, 0, Math.PI / 2], [sx * 7.6, 0, 0]); add(g, unitCyl, M.steel, [2.2, 1, 2.2], [0, 0, Math.PI / 2], [sx * 9.8, 0, 0]); } return g; };
  const barbell = (len = 124, pr = 15) => { const g = group(); add(g, unitCyl, M.steel, [1.05, len, 1.05], [0, 0, Math.PI / 2]);
    for (const sx of [-1, 1]) { add(g, unitCyl, M.iron, [pr, 3.4, pr], [0, 0, Math.PI / 2], [sx * (len / 2 - 12), 0, 0]);
      add(g, unitCyl, M.iron, [pr * .78, 2.6, pr * .78], [0, 0, Math.PI / 2], [sx * (len / 2 - 15.5), 0, 0]);
      add(g, unitCyl, M.steel, [2.2, 2, 2.2], [0, 0, Math.PI / 2], [sx * (len / 2 - 8.5), 0, 0]); } return g; };
  const setAt = (g, p, q) => { g.matrix.compose(p, q || qI, v3(1, 1, 1)); g.matrixWorldNeedsUpdate = true; };
  const hold = ex.hold, holds = [];
  if (hold === 'db') { holds.push(dumbbell()); if (!ex.oneArm) holds.push(dumbbell()); }
  if (hold === 'bb') holds.push(barbell(side ? 124 : 134));
  if (hold === 'handle') { const g = group(); add(g, unitCyl, M.steel, [.9, 34, .9], [0, 0, Math.PI / 2]); holds.push(g); }
  if (hold === 'plate') { const g = group(); add(g, unitCyl, M.iron, [11, 3, 11], [Math.PI / 2, 0, 0]); holds.push(g); }

  const bb0 = window.Fig.bounds(ex2), floorY = bb0.floorY;
  const dyn = [];
  const segPts = (b, seg) => {
    if (seg === 'torso') { const hp = map(b.hip, 0), S = map(b.S, 0); const F = side ? mapDir(b.front).normalize() : v3(0, 0, 1); return [hp, S, F, 11]; }
    const nrm = (p, q) => { const a = Math.atan2(q[0] - p[0], q[1] - p[1]); return mapDir([Math.cos(a), -Math.sin(a)]).normalize(); };
    if (seg === 'thigh') return [map(b.leg.P, 0), map(b.leg.K, 0), nrm(b.leg.P, b.leg.K), 8];
    if (seg === 'shin') return [map(b.leg.K, 0), map(b.leg.A, 0), nrm(b.leg.K, b.leg.A), 6];
  };
  const pt2 = (b, r) => Array.isArray(r) ? r : ({ hand: b.arm.G, foot: b.leg.A, ankle: b.leg.A, toe: b.leg.Toe, knee: b.leg.K, hip: b.hip, shoulder: b.S })[r];
  for (const p of ex.props || []) {
    if (p.k === 'box') { const w = 30, h = p.h || 8, L2 = p.x2 - p.x1;
      const top = mk(new THREE.BoxGeometry(1, 1, 1), M.pad); place(top, map([(p.x1 + p.x2) / 2, p.y + h / 2 - 4]), v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), side ? w : L2, h, side ? L2 : w);
      if (floorY != null) for (const x of (p.legs ?? [p.x1 + 6, p.x2 - 6])) for (const s of [-1, 1]) { const hgt = floorY - p.y; if (hgt <= 1) continue;
        const lg = mk(unitCyl, M.frame); place(lg, map([x, p.y + hgt / 2], s * 11), v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), 1.3, hgt, 1.3); } }
    if (p.k === 'cable') { const a = map(p.to, 0);
      const pul = mk(unitCyl, M.iron); place(pul, a, v3(0, 1, 0), v3(1, 0, 0), v3(0, 0, 1), 4.5, 2.4, 4.5);
      const rope = hold === 'rope' || hold === 'vbar', vbar = hold === 'vbar';
      const two = !rope && !(ex.oneArm || (p.from && p.from !== 'hand'));
      const lines = (two ? [1, -1] : [1]).map(() => mk(unitCyl, M.steel, false));
      // corda: duas pontas (uma em cada mão, com bolinha de borracha) presas num nó ligado ao cabo
      const rp = rope ? [0, 1].map(() => ({ seg: mk(unitCyl, vbar ? M.steel : M.rope), knob: mk(new THREE.SphereGeometry(1, 16, 12), vbar ? M.iron : M.rope) })) : null;
      const knot = () => { const m = grip('L').add(grip('R')).multiplyScalar(.5); return m.addScaledVector(a.clone().sub(m).normalize(), vbar ? 6 : 8); };
      dyn.push(b => {
        const K = rope ? knot() : null;
        lines.forEach((ln, i) => { const f = p.from === 'ankle' ? anklePos('L') : rope ? K : two ? grip(i ? 'R' : 'L') : grip('L');
          const d = a.clone().sub(f), L3 = d.length(); place(ln, f.clone().add(a).multiplyScalar(.5), ...basisY(d), .35, L3, .35); });
        if (rope) rp.forEach((r, i) => { const g = grip(i ? 'R' : 'L'), d = g.clone().sub(K), L3 = d.length(), dn = d.clone().normalize();
          const end = g.clone().addScaledVector(dn, vbar ? 2.2 : 3.2); const dd = end.clone().sub(K);
          place(r.seg, K.clone().add(end).multiplyScalar(.5), ...basisY(dd), vbar ? .8 : 1.05, dd.length(), vbar ? .8 : 1.05);
          if (vbar) place(r.knob, end, v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), 1.3, 1.3, 1.3); else place(r.knob, end.clone().addScaledVector(dn, 1.4), v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), 1.9, 1.9, 1.9); });
      }); }
    if (p.k === 'pad') { const m = mk(new THREE.BoxGeometry(1, 1, 1), M.pad);
      dyn.push(b => { const s2 = segPts(b, p.seg); if (!s2) return; const [A0, B0, nrm, w] = s2;
        const Y = B0.clone().sub(A0), len = Y.length(); Y.normalize(); const Z = nrm.clone().sub(Y.clone().multiplyScalar(nrm.dot(Y))).normalize(); const X = Y.clone().cross(Z);
        const off = (p.side ?? -1) * (w + 4);
        const c0 = A0.clone().addScaledVector(Y, len * p.a).addScaledVector(Z, off), c1 = A0.clone().addScaledVector(Y, len * p.b).addScaledVector(Z, off);
        place(m, c0.clone().add(c1).multiplyScalar(.5), X, Y, Z, 28, c1.distanceTo(c0), 7); }); }
    if (p.k === 'roll') { const m = mk(unitCyl, M.pad);
      dyn.push(b => { const c = map(pt2(b, p.at), 0).add(side ? v3(0, -(p.off?.[1] || 0), p.off?.[0] || 0) : v3(0, 0, 0)); place(m, c, v3(0, -1, 0), v3(1, 0, 0), v3(0, 0, 1), p.r || 5.5, 34, p.r || 5.5); }); }
    if (p.k === 'bar') { const m = mk(unitCyl, M.steel); place(m, map(p.at, 0), v3(0, -1, 0), v3(1, 0, 0), v3(0, 0, 1), 1.4, 96, 1.4);
      if (!p.post) dyn.push(b => { const c = grip('L').add(grip('R')).multiplyScalar(.5); c.x = 0; place(m, c, v3(0, -1, 0), v3(1, 0, 0), v3(0, 0, 1), 1.4, 96, 1.4); });
      if (p.post != null && p.down && floorY != null) for (const s of [-1, 1]) { const h = floorY - p.at[1]; const lg = mk(unitCyl, M.frame); place(lg, map([p.at[0] + p.post, p.at[1] + h / 2], s * 26), v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), 1.5, h, 1.5); } }
    if (p.k === 'platform') { const m = mk(new THREE.BoxGeometry(1, 1, 1), M.pad);
      dyn.push(b => { const c = map(pt2(b, p.at), 0); const d = mapDir([Math.sin(p.ang * Math.PI / 180), Math.cos(p.ang * Math.PI / 180)]).normalize();
        const up = v3(1, 0, 0).cross(d).normalize(); place(m, c.addScaledVector(d, 4), v3(1, 0, 0), up, d, p.w || 30, p.h || 22, 3); }); }
    if (p.k === 'legpress') { // máquina: trilhos a 45°, base, carrinho com anilhas
      const r0 = map(p.r0, 0), r1 = map(p.r1, 0), d = r1.clone().sub(r0), L3 = d.length(); d.normalize();
      for (const s of [-1, 1]) { const rl = mk(unitCyl, M.steel); place(rl, r0.clone().add(r1).multiplyScalar(.5).add(v3(s * 17, 0, 0)), ...basisY(d), 1.6, L3, 1.6);
        if (floorY != null) for (const e of [r0]) { const h = e.y + floorY; if (h > 2) { const sp = mk(unitCyl, M.frame); place(sp, v3(e.x + s * 17, e.y - h / 2, e.z), v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), 1.8, h, 1.8); } }
        if (floorY != null) { const bm = mk(new THREE.BoxGeometry(1, 1, 1), M.frame); const zs = Math.min(r0.z, r1.z) - 20, ze = Math.max(r0.z, r1.z) + 10; place(bm, v3(s * 17, -floorY + 1.5, (zs + ze) / 2), v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), 4, 3, ze - zs); } }
      const sled = group(); add(sled, new THREE.BoxGeometry(1, 1, 1), M.frame, [40, 4, 26]);
      for (const s of [-1, 1]) { add(sled, unitCyl, M.steel, [1.4, 16, 1.4], [0, 0, Math.PI / 2], [s * 30, 0, -4]);
        add(sled, unitCyl, M.iron, [9.5, 2.4, 9.5], [0, 0, Math.PI / 2], [s * 31, 0, -4]); add(sled, unitCyl, M.iron, [9.5, 2.4, 9.5], [0, 0, Math.PI / 2], [s * 34.5, 0, -4]); }
      const up = v3(1, 0, 0).cross(d).normalize(), qS = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3(1, 0, 0), d.clone().negate().cross(v3(1, 0, 0)).negate(), d.clone().negate()));
      dyn.push(b => { const c = map(pt2(b, p.at || 'ankle'), 0).addScaledVector(d.clone().cross(v3(1, 0, 0)).normalize(), 0); setAt(sled, c.addScaledVector(d, 7)); });
    }
    if (p.k === 'hack') { // hack: trilhos inclinados atrás das costas, plataforma dos pés, ombreiras que descem junto
      const r0 = map(p.r0, 0), r1 = map(p.r1, 0), d = r1.clone().sub(r0), L3 = d.length(); d.normalize();
      for (const s of [-1, 1]) {
        const rl = mk(unitCyl, M.steel); place(rl, r0.clone().add(r1).multiplyScalar(.5).add(v3(s * 21, 0, 0)), ...basisY(d), 1.7, L3, 1.7);
        if (floorY != null) { const bm = mk(new THREE.BoxGeometry(1, 1, 1), M.frame); const zA = Math.min(r0.z, map(p.plat, 0).z) - 8, zB = Math.max(r0.z, map(p.plat, 0).z) + 16; place(bm, v3(s * 21, -floorY + 1.5, (zA + zB) / 2), v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), 4, 3, zB - zA);
          const hTop = r1.y + floorY; const pst = mk(unitCyl, M.frame); place(pst, v3(s * 21, r1.y - hTop / 2, r1.z - 4), v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), 1.8, hTop, 1.8); } }
      const pl = map(p.plat, 0); const plate = mk(new THREE.BoxGeometry(1, 1, 1), M.pad); place(plate, pl, v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), 46, 2.5, 30);
      const sled = mk(new THREE.BoxGeometry(1, 1, 1), M.frame); const pads = [-1, 1].map(() => mk(new THREE.BoxGeometry(1, 1, 1), M.pad)); const hnd = [-1, 1].map(() => mk(unitCyl, M.steel));
      dyn.push(b => { const shL = bonePos('upperarm01.L'), shR = bonePos('upperarm01.R'); const mid = shL.clone().add(shR).multiplyScalar(.5);
        // trenó: no trilho, na altura dos ombros
        const t = mid.clone().sub(r0).dot(d); const onR = r0.clone().addScaledVector(d, t);
        place(sled, onR, v3(1, 0, 0), d, v3(1, 0, 0).cross(d).normalize(), 46, 10, 3);
        [shL, shR].forEach((sp, i) => { const c = sp.clone().add(v3(0, 4.2, -1)); place(pads[i], c, v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), 9, 4.5, 13);
          const hc = c.clone().add(v3((i ? -1 : 1) * 4, -2, 8)); place(hnd[i], hc, v3(1, 0, 0), v3(0, 0, 1), v3(0, -1, 0), 1, 9, 1); }); });
    }
    if (p.k === 'barAt') { const g = barbell(124); dyn.push(b => { const c = pt2(b, p.at), o = p.off || [0, 0]; setAt(g, map([c[0] + o[0], c[1] + o[1]], 0)); }); }
  }
  function basisY(d) { const Y = d.clone().normalize(); const t = Math.abs(Y.y) < .9 ? v3(0, 1, 0) : v3(1, 0, 0); const X = t.clone().cross(Y).normalize(); const Z = X.clone().cross(Y).normalize(); return [X, Y, Z]; }
  if (floorY != null) {
    const fl = new THREE.Mesh(new THREE.CircleGeometry(170, 64), new THREE.MeshStandardMaterial({ color: 0x0e0f12, roughness: .9, metalness: 0, envMapIntensity: .15 }));
    fl.rotation.x = -Math.PI / 2; fl.position.y = -floorY - .6; fl.receiveShadow = true; scene.add(fl);
  }

  // movimento secundário: respiração e cabeça acompanhando o esforço
  function secondary(k, t) {
    const br = Math.sin(t / 1000 * 2 * Math.PI / 3.4) * .5 + .5;
    const sp = bones[BI.spine02], nk = bones[BI.neck01], hd = bones[BI.head];
    if (sp) sp.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -.025 * br));
    if (nk) nk.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), .05 * k - .02));
    if (hd) hd.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), .04 * k));
    mesh.updateMatrixWorld(true);
  }
  function frame(k) {
    const b = pose(k);
    secondary(k, tNow);
    placeShoes();
    const gL = grip('L'), gR = grip('R');
    const handQ = s => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(bones[BI['wrist.' + s]].matrixWorld));
    if (hold === 'db') holds.forEach((g, i) => { const s = i ? 'R' : 'L'; setAt(g, i ? gR : gL, new THREE.Quaternion().setFromUnitVectors(v3(1, 0, 0), handleAxis(s))); });
    if (hold === 'handle' && (ex.grip === 'neu')) setAt(holds[0], gL.clone().add(gR).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(v3(1, 0, 0), handleAxis('L')));
    if (hold === 'bb' || (hold === 'handle' && ex.grip !== 'neu') || hold === 'plate') setAt(holds[0], gL.clone().add(gR).multiplyScalar(.5));
    for (const f of dyn) f(b);
    return b;
  }

  // ---------- trajetória ----------
  const trailG = new THREE.Group(); scene.add(trailG);
  const samples = []; for (let s = 0; s <= 36; s++) { frame(s / 36); samples.push({ gL: grip('L'), gR: grip('R'), aL: anklePos('L'), hip: bonePos('upperleg01.L').add(bonePos('upperleg01.R')).multiplyScalar(.5), sh: bonePos('upperarm01.L') }); }
  const span = key => samples[0][key].distanceTo(samples[36][key]);
  const cands = ['gL', 'aL', 'hip', 'sh'].map(k => [k, span(k)]).sort((a, b) => b[1] - a[1]);
  let tk = cands[0][0]; const gs = cands.find(c => c[0] === 'gL')[1]; if (gs > 10 && gs > cands[0][1] * .7) tk = 'gL';
  if (cands[0][1] > 6 && !info.clean) {
    const keys = tk === 'gL' && !ex.oneArm ? ['gL', 'gR'] : [tk];
    for (const kk of keys) {
      const off = kk === 'gL' ? v3(8, 0, 0) : kk === 'gR' ? v3(-8, 0, 0) : side ? v3(14, 0, 0) : v3(0, 0, 10);
      const pts = samples.map(s => s[kk].clone().add(off));
      const curve = new THREE.CatmullRomCurve3(pts); const N = 26;
      for (let j = 0; j < N; j += 2) { const t0 = j / N, t1 = (j + 1) / N;
        const c = new THREE.CatmullRomCurve3([curve.getPoint(t0), curve.getPoint((t0 + t1) / 2), curve.getPoint(t1)]);
        trailG.add(new THREE.Mesh(new THREE.TubeGeometry(c, 6, .8, 8, false), M.trail), new THREE.Mesh(new THREE.TubeGeometry(c, 6, 2.2, 8, false), M.glow)); }
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.4, 5.5, 16), M.trail); cone.position.copy(curve.getPoint(1)); cone.quaternion.setFromUnitVectors(v3(0, 1, 0), curve.getTangent(1).normalize()); trailG.add(cone);
    }
  }

  // ---------- câmera ----------
  const box = new THREE.Box3();
  for (const k of [0, .5, 1]) { frame(k); box.expandByObject(root); const sk = new THREE.Box3(); for (const n of ['head', 'foot.L', 'foot.R', 'wrist.L', 'wrist.R', 'upperleg01.L', 'toe1-1.L']) if (BI[n] != null) sk.expandByPoint(bonePos(n)); sk.expandByScalar(9); box.union(sk); }
  const center = box.getCenter(v3(0, 0, 0)), size = box.getSize(v3(0, 0, 0));
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 4000);
  let yaw = info.yaw ?? ex.yaw ?? (view === 'back' ? Math.PI + .5 : side ? .7 : .38), pitch = .14;
  function fit() { const asp = (camera.aspect || 1) * (shiftX ? .68 : 1); const rad = Math.max(size.y * .56, size.x * .5 / asp, size.z * .5 / asp, info.focus ? 12 : 40);
    return rad / Math.tan(15 * Math.PI / 180) * (info.pad || 1); }
  let dist = 300, shiftX = 0;
  if (info.focus === 'hand') { frame(info.k ?? 1); const g = grip('L'); center.copy(g); size.set(26, 26, 26); }
  if (info.focus === 'chest') { frame(info.k ?? 0); center.copy(bonePos('upperarm01.L').add(bonePos('upperarm01.R')).multiplyScalar(.5)).add(v3(0, -10, 0)); size.set(52, 52, 52); }
  if (info.focus === 'foot') { frame(info.k ?? 1); center.copy(bonePos('foot.L')).add(bonePos('toe1-1.L')).multiplyScalar(.5); size.set(34, 34, 34); }
  function setCam() { camera.position.set(center.x + Math.sin(yaw) * Math.cos(pitch) * dist, center.y + Math.sin(pitch) * dist, center.z + Math.cos(yaw) * Math.cos(pitch) * dist); camera.lookAt(center); }
  const R0 = Math.max(size.x, size.y, size.z);
  key.target.position.copy(center);
  Object.assign(key.shadow.camera, { left: -R0, right: R0, top: R0, bottom: -R0, near: 10, far: 900 }); key.shadow.camera.updateProjectionMatrix();
  { // luzes de contorno sempre atrás do boneco em relação à câmera inicial
    const d = v3(Math.sin(yaw), 0, Math.cos(yaw)), pr = v3(d.z, 0, -d.x);
    rim.target.position.copy(center); rim.position.copy(center).addScaledVector(d, -170).addScaledVector(pr, -90).add(v3(0, 30, 0));
    rim2.target.position.copy(center); rim2.position.copy(center).addScaledVector(d, -150).addScaledVector(pr, 120).add(v3(0, 45, 0));
    key.position.copy(center).addScaledVector(d, 120).addScaledVector(pr, 80).add(v3(0, 190, 0)); }

  // ---------- canvas, rótulos ----------
  // fundo de estúdio e brilho (bloom) só no que passa do limiar: os músculos acesos
  { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 170, 10, 128, 220, 330); gr.addColorStop(0, '#454b57'); gr.addColorStop(.55, '#22252c'); gr.addColorStop(1, '#0d0e11');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
  const composer = new EffectComposer(R);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .62, .42, 1.75);
  composer.addPass(bloom); composer.addPass(new OutputPass());
  const canvas = R.domElement; canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  host.appendChild(canvas);
  const labels = document.createElement('div'); labels.className = 'lbls'; host.appendChild(labels);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'lbl-lines'); host.appendChild(svg);
  const NAMES = window.MUSCLE_PARTS;
  // vértice representativo de cada parte (o de maior peso), nos dois lados
  const repr = {};
  for (let i = 0; i < B.mid.length; i++) { const id = B.mid[i] % 100; const n = parts[id - 1]; if (!n) continue; const sgn = B.pos[i * 3] >= 0 ? 'L' : 'R'; const k = n + sgn;
    if (!repr[k] || B.mw[i] > repr[k][1]) repr[k] = [i, B.mw[i]]; }
  const list = info.clean ? [] : [...prim.map(k => [k, 1]), ...sec.map(k => [k, 2])].slice(0, 4);
  const lab = list.map(([k, r]) => { const el = document.createElement('span'); el.className = 'lbl ' + (r === 1 ? 'p' : 's'); el.textContent = NAMES[k]?.n || k; labels.appendChild(el);
    const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', r === 1 ? '#ff6161' : '#ffb04f'); ln.setAttribute('stroke-width', '1.4'); svg.appendChild(ln);
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', '3'); dot.setAttribute('fill', r === 1 ? '#ff6161' : '#ffb04f'); svg.appendChild(dot); return { k, el, ln, dot }; });
  const vtmp = new THREE.Vector3();
  function skinned(i) { vtmp.fromBufferAttribute(geo.attributes.position, i); mesh.applyBoneTransform(i, vtmp); return vtmp.clone().applyMatrix4(mesh.matrixWorld); }
  function updateLabels() { // nomes numa coluna à direita, fora do corpo, com linha até o músculo
    const w = host.clientWidth, h = host.clientHeight;
    const pts = lab.map(L3 => {
      const c = ['L', 'R'].map(s => repr[L3.k + s]).filter(Boolean).map(r => skinned(r[0]));
      if (!c.length) return null;
      const p = c.reduce((a, b) => b.distanceTo(camera.position) < a.distanceTo(camera.position) ? b : a);
      const s = p.clone().project(camera); return { L3, x: (s.x + 1) / 2 * w, y: (1 - s.y) / 2 * h };
    }).filter(Boolean).sort((a, b) => a.y - b.y);
    const gap = 30, top0 = Math.max(10, Math.min(h - 14 - pts.length * gap, pts.length ? pts[0].y - 12 : 10));
    let yy = top0;
    for (const q of pts) {
      const el = q.L3.el; const ly = Math.max(yy, Math.min(q.y - 12, h - 36)); yy = ly + gap;
      const lx = w - el.offsetWidth - 8;
      el.style.display = ''; el.style.transform = `translate(${lx}px,${ly}px)`;
      q.L3.ln.setAttribute('x1', lx); q.L3.ln.setAttribute('y1', ly + 11); q.L3.ln.setAttribute('x2', q.x); q.L3.ln.setAttribute('y2', q.y);
      q.L3.dot.setAttribute('cx', q.x); q.L3.dot.setAttribute('cy', q.y);
    }
  }
  function resize() { const w = host.clientWidth, h = host.clientHeight; if (!w) return; R.setSize(w, h, false); composer.setPixelRatio(R.getPixelRatio()); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2); camera.aspect = w / h; shiftX = lab.length ? Math.round(w * .17) : 0; camera.setViewOffset(w, h, shiftX, 0, w, h); camera.updateProjectionMatrix(); dist = fit(); setCam(); svg.setAttribute('viewBox', `0 0 ${w} ${h}`); if (paused) render(frozen); }

  let drag = null, moved = 0;
  const down = e => { drag = { x: e.clientX, y: e.clientY, yaw, pitch }; moved = 0; };
  const move = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
    yaw = drag.yaw - dx * .011; pitch = Math.min(1.1, Math.max(-.2, drag.pitch + dy * .006)); setCam(); if (paused) render(frozen); };
  const up = () => { drag = null; };
  canvas.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = reduce, t0 = performance.now(), off = 0, raf = 0, frozen = 1;
  // ritmo de academia: sobe em ~1 s, segura, desce devagar em ~1,6 s, pausa
  const CYC = 3400, A1 = 1000 / CYC, A2 = 1300 / CYC, A3 = 2900 / CYC;
  const ease = x => 1 - Math.pow(1 - x, 2.2), easeIO = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
  const phase = ms => { const p = (ms / CYC) % 1;
    if (p < A1) return ease(p / A1); if (p < A2) return 1; if (p < A3) return 1 - easeIO((p - A2) / (A3 - A2)); return 0; };
  function render(k) { frame(k); uGlow.value = .15 + .85 * k; composer.render(); updateLabels(); }
  function loop(now) { tNow = now; render(phase(now - t0 + off)); raf = requestAnimationFrame(loop); }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();
  if (paused) render(1); else raf = requestAnimationFrame(loop);

  return {
    probe(k) { frame(k); const g = grip('L').add(grip('R')).multiplyScalar(.5); return { bar: g.toArray().map(v => +v.toFixed(1)), head: bonePos('head').toArray().map(v => +v.toFixed(1)), neck: bonePos('neck01').toArray().map(v => +v.toFixed(1)) }; },
    get moved() { return moved; },
    toggle() { if (reduce) return true; paused = !paused;
      if (paused) { cancelAnimationFrame(raf); frozen = phase(performance.now() - t0 + off); off += performance.now() - t0; }
      else { t0 = performance.now(); raf = requestAnimationFrame(loop); }
      return paused; },
    renderAt(k) { cancelAnimationFrame(raf); paused = true; frozen = k; render(k); },
    setYaw(a) { yaw = a; setCam(); if (paused) render(frozen); },
    stop() { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', move); removeEventListener('pointerup', up);
      canvas.removeEventListener('pointerdown', down); canvas.remove(); labels.remove(); svg.remove();
      geo.dispose(); mat.dispose(); composer.dispose?.(); bloom.dispose(); scene.traverse(o => { if (o.geometry && o.geometry !== unitCyl && o.geometry !== unitSphere && o.geometry !== geo) o.geometry.dispose(); }); }
  };
}

export function supported() { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch (e) { return false; } }
