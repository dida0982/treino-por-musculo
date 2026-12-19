/* Ilustrações animadas dos exercícios.
   Um boneco articulado (vista lateral, frontal ou de costas) passa da posição A
   para a posição B em loop. Os músculos trabalhados aparecem em laranja/vermelho.
   Ângulos em graus: 0 = para baixo, 90 = para frente (direita), 180 = para cima, -90 = para trás. */
(function () {
const R = Math.PI / 180;
const V = (a, l = 1) => [Math.sin(a * R) * l, Math.cos(a * R) * l];
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
const ang = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1]) / R;
const nrm = a => { a = ((a + 180) % 360 + 360) % 360 - 180; return a; };
// limites do corpo: cotovelo dobra só para a frente (0..160°), joelho só para trás (-160..0°)
const elbowOK = q => { const r = nrm(q[1] - q[0]); return r >= -3 && r <= 162; };
const kneeOK = q => { const r = nrm(q[1] - q[0]); return r <= 3 && r >= -162; };
const L = { T: 42.3, UA: 25, FA: 24.2, HD: 8, TH: 42, SH: 41.9, FT: 14 }; // proporções do corpo 3D (MakeHuman)
const W = { ua: 10, fa: 8.5, hd: 6, th: 15, sh: 11, ft: 6, neck: 8, head: 9.5 };

function ik(P, T, a, b, bend) {
  let d = Math.hypot(T[0] - P[0], T[1] - P[1]);
  d = Math.min(Math.max(d, Math.abs(a - b) + .01), a + b - .01);
  const phi = ang(P, T);
  const al = Math.acos((a * a + d * d - b * b) / (2 * a * d)) / R;
  const t1 = phi + bend * al, E = add(P, V(t1, a));
  return [t1, ang(E, T)];
}

/* --- interpolação entre duas especificações --- */
function lerp(A, B, k) {
  if (typeof A === 'number') return typeof B === 'number' ? A + (B - A) * k : A;
  if (Array.isArray(A)) return A.map((v, i) => lerp(v, B ? B[i] : v, k));
  if (A && typeof A === 'object') { const o = {}; for (const key in A) o[key] = lerp(A[key], B ? B[key] : undefined, k); if (B) for (const key in B) if (!(key in A)) o[key] = B[key]; return o; }
  return A;
}

/* --- resolve uma especificação em pontos do corpo --- */
function resolve(s) {
  const view = s.view || 'side';
  const hip = s.hip || [0, 0];
  const b = { view };
  if (view === 'side') {
    const t = s.t ?? 180, T = V(t), F = V(t + 90).map(v => -v).map((v, i) => i ? v : v);
    // frente do tronco = -(cos t, -sin t)
    const front = [-Math.cos(t * R), Math.sin(t * R)];
    const S = add(hip, T, L.T);
    b.t = t; b.front = front; b.hip = hip; b.S = S;
    b.head = add(add(S, T, 15), front, 2.5);
    b.neck = add(S, T, 5);
    const arm = a => {
      let ua = a.ua ?? 0, fa = a.fa ?? 0;
      const tgt = a.hand ? a.hand : a.handT ? add(add(S, T, a.handT[0]), front, a.handT[1]) : null;
      if (tgt) {
        const eb = a.eb ?? -1;
        const c1 = ik(S, tgt, L.UA, L.FA, 1), c2 = ik(S, tgt, L.UA, L.FA, -1);
        if (elbowOK(c1) !== elbowOK(c2)) [ua, fa] = elbowOK(c1) ? c1 : c2;
        else if (typeof eb === 'string') { // escolhe o lado do cotovelo por critério
          const s1 = ik(S, tgt, L.UA, L.FA, 1), s2 = ik(S, tgt, L.UA, L.FA, -1);
          const score = q => { const E = add(S, V(q[0], L.UA)), d = [E[0] - S[0], E[1] - S[1]];
            return eb === 'tb' ? -(d[0] * front[0] + d[1] * front[1]) : eb === 'dn' ? d[1] : -d[1]; };
          [ua, fa] = score(s1) >= score(s2) ? s1 : s2;
        } else [ua, fa] = ik(S, tgt, L.UA, L.FA, eb);
      }
      const hd = a.hd ?? fa;
      const E = add(S, V(ua, L.UA)), Wr = add(E, V(fa, L.FA)), H = add(Wr, V(hd, L.HD));
      return { S, E, W: Wr, H, G: add(Wr, V(hd, 6.5)), ua, fa, hd };
    };
    const leg = l => {
      let th = l.th ?? 0, sh = l.sh ?? 0;
      if (l.foot) { const c1 = ik(hip, l.foot, L.TH, L.SH, 1), c2 = ik(hip, l.foot, L.TH, L.SH, -1);
        [th, sh] = kneeOK(c1) !== kneeOK(c2) ? (kneeOK(c1) ? c1 : c2) : ((l.kb ?? 1) > 0 ? c1 : c2); }
      let ft = l.ft;
      if (ft == null) {
        if (s.footMode === 'relax') ft = sh + 40;               // no ar: pé relaxado, ponta para baixo
        else { const a = Math.abs(nrm(sh)); const w = Math.min(1, Math.max(0, (a - 55) / 45));
          ft = 90 * (1 - w) + (sh + 55) * w; }                    // apoiado: reto no chão; deitado: acompanha a canela
      }
      const K = add(hip, V(th, L.TH)), A = add(K, V(sh, L.SH)), Toe = add(A, V(ft, L.FT));
      return { P: hip, K, A, Toe, th, sh, ft };
    };
    const near = { ua: s.ua, fa: s.fa, hd: s.hd, hand: s.hand, handT: s.handT, eb: s.eb };
    b.arm = arm(near);
    b.arm2 = arm(Object.assign({}, near, s.a2 || {}));
    const nl = { th: s.th, sh: s.sh, ft: s.ft, foot: s.foot, kb: s.kb };
    b.leg = leg(nl);
    b.leg2 = leg(Object.assign({}, nl, s.l2 || {}));
  } else {
    const ts = s.tScale ?? 1, lean = s.lean ?? 0;
    const T = V(180 + lean);
    const S = add(hip, T, L.T * ts);
    const sr = s.shr ?? 0;
    b.hip = hip; b.S = S; b.ts = ts; b.lean = lean;
    b.head = add(S, T, 15 + sr * .3); b.shr = sr;
    const sideArm = (sg) => {
      const sp = [S[0] + 19.9 * sg, S[1] + sr];
      const o = sg < 0 && s.a2 ? s.a2 : null; // a2 = braço esquerdo sem espelhar (giros)
      const ua = o ? o.ua + lean : (s.ua ?? 0) * sg + lean, fa = o ? o.fa + lean : (s.fa ?? 0) * sg + lean;
      const E = add(sp, V(ua, L.UA)), Wr = add(E, V(fa, L.FA)), H = add(Wr, V(fa, L.HD));
      return { S: sp, E, W: Wr, H, G: add(Wr, V(fa, 4.5)), ua, fa };
    };
    const sideLeg = (sg) => {
      const ls = s.legScale ?? 1;
      const P = [hip[0] + 9.6 * sg, hip[1]];
      const th = (s.th ?? 4) * sg, sh = (s.sh ?? 2) * sg;
      const K = add(P, V(th, L.TH * ls)), A = add(K, V(sh, L.SH * ls)), Toe = add(A, [5 * sg, 3]);
      return { P, K, A, Toe, th, sh };
    };
    b.arm = sideArm(1); b.arm2 = sideArm(-1);
    b.leg = sideLeg(1); b.leg2 = sideLeg(-1);
  }
  return b;
}


/* se só uma das posições usa alvo (mão/pé), converte esse alvo em ângulos para interpolar sem saltos */
function normalize(ex) {
  if (ex._n) return ex;
  const A = JSON.parse(JSON.stringify(ex.a)), B = JSON.parse(JSON.stringify(ex.b));
  const view = { view: ex.view };
  view.footMode = ex.floor === false ? 'relax' : 'auto';
  const rA = resolve(Object.assign({}, view, A)), rB = resolve(Object.assign({}, view, B));
  const hasH = o => o && (o.hand || o.handT), hasF = o => o && o.foot;
  const fixArm = (o, r, near) => { const a = near ? r.arm : r.arm2;
    if (near) { o.ua = a.ua; o.fa = a.fa; delete o.hand; delete o.handT; }
    else { o.a2 = Object.assign(o.a2 || {}, { ua: a.ua, fa: a.fa }); } };
  const fixLeg = (o, r, near) => { const l = near ? r.leg : r.leg2;
    if (near) { o.th = l.th; o.sh = l.sh; delete o.foot; } else { o.l2 = Object.assign(o.l2 || {}, { th: l.th, sh: l.sh }); delete o.l2.foot; } };
  if (!!hasH(A) !== !!hasH(B)) { const [o, r] = hasH(A) ? [A, rA] : [B, rB];
    // o braço de trás herda do da frente: fixa os dois
    for (const [P, rr] of [[A, rA], [B, rB]]) { if (!(P.a2 && (P.a2.ua != null))) P.a2 = Object.assign(P.a2 || {}, { ua: rr.arm2.ua, fa: rr.arm2.fa, hand: undefined, handT: undefined }); }
    fixArm(o, r, true); }
  if (!!hasF(A) !== !!hasF(B)) { const [o, r] = hasF(A) ? [A, rA] : [B, rB];
    for (const [P, rr] of [[A, rA], [B, rB]]) { if (!(P.l2 && P.l2.th != null)) P.l2 = Object.assign(P.l2 || {}, { th: rr.leg2.th, sh: rr.leg2.sh, foot: undefined }); }
    fixLeg(o, r, true); }
  return Object.assign({}, ex, { a: A, b: B, _n: 1 });
}

/* --- desenho --- */
const C = {
  skin: '#d4d7db', skinD: '#a9adb3', edge: '#6f737a', far: '#9da1a7', farEdge: '#5d6168',
  shorts: '#2b2d32', iron: '#2a2c30', ironHi: '#5b5f66', pad: '#3b3f47', steel: '#7c8189', cable: '#6b7078'
};

function seg(ctx, p, q, w, far) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = far ? C.farEdge : C.edge; ctx.lineWidth = w + 2;
  ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  ctx.strokeStyle = far ? C.far : C.skin; ctx.lineWidth = w;
  ctx.stroke();
  if (!far) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = w * .3;
    const n = [-(q[1] - p[1]), q[0] - p[0]], d = Math.hypot(n[0], n[1]) || 1, o = w * .18;
    ctx.beginPath(); ctx.moveTo(p[0] + n[0] / d * o, p[1] + n[1] / d * o); ctx.lineTo(q[0] + n[0] / d * o, q[1] + n[1] / d * o); ctx.stroke(); }
}

function muscle(ctx, c, angDeg, lx, ly, glow, alpha) {
  ctx.save();
  ctx.translate(c[0], c[1]); ctx.rotate(-angDeg * R);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(lx, ly));
  g.addColorStop(0, `rgba(255,${150 + glow * 40 | 0},60,${alpha})`);
  g.addColorStop(.55, `rgba(250,${70 + glow * 30 | 0},35,${alpha})`);
  g.addColorStop(1, `rgba(220,30,50,${alpha * .9})`);
  ctx.fillStyle = g;
  ctx.shadowColor = `rgba(255,80,30,${.35 + glow * .45})`; ctx.shadowBlur = 4 + glow * 8;
  ctx.beginPath(); ctx.ellipse(0, 0, ly, lx, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// tabela de músculos na vista lateral: [segmento, fração, lado(+1 frente/-1 trás/0 centro), comprimento, largura]
const MS = {
  chest: ['torso', .78, 1, 9, 5], abs: ['torso', .38, 1, 13, 4], obliques: ['torso', .36, 0, 10, 6],
  lats: ['torso', .6, -1, 13, 5.5], traps: ['torso', .95, -1, 8, 5], lowback: ['torso', .2, -1, 9, 4.5],
  glutes: ['thigh', .1, -1, 9, 7], delt: ['ua', .1, 0, 7, 6.5], frontdelt: ['ua', .1, 1, 7, 5], reardelt: ['ua', .1, -1, 7, 5],
  biceps: ['ua', .55, 1, 8, 3.6], triceps: ['ua', .5, -1, 9, 3.6], forearm: ['fa', .32, 0, 7, 3.6],
  quads: ['thigh', .5, 1, 15, 5], hams: ['thigh', .55, -1, 14, 4.5], calves: ['shin', .28, -1, 9, 4], adductors: ['thigh', .45, 0, 10, 5]
};

function sideMuscles(ctx, b, list, glow, alpha, farPass) {
  for (const m of list) {
    const d = MS[m]; if (!d) continue;
    const [sg, fr, sd, lx, ly] = d;
    const parts = [];
    if (sg === 'torso') { if (!farPass) parts.push([b.hip, b.S, 24, true]); }
    else {
      const L2 = farPass ? [b.arm2, b.leg2] : [b.arm, b.leg];
      const arm = L2[0], leg = L2[1];
      if (sg === 'ua') parts.push([arm.S, arm.E, W.ua, false]);
      if (sg === 'fa') parts.push([arm.E, arm.W, W.fa, false]);
      if (sg === 'thigh') parts.push([leg.P, leg.K, W.th, false]);
      if (sg === 'shin') parts.push([leg.K, leg.A, W.sh, false]);
    }
    for (const [p, q, w, isT] of parts) {
      const a = ang(p, q), dir = V(a);
      let n = [Math.cos(a * R), -Math.sin(a * R)];
      if (isT) n = [-n[0], -n[1]];
      const c = add(add(p, dir, Math.hypot(q[0] - p[0], q[1] - p[1]) * fr), n, sd * (w / 2 - ly * .55));
      muscle(ctx, c, a, lx, ly, glow, alpha * (farPass ? .7 : 1));
    }
  }
}

function drawSide(ctx, b, ex, glow) {
  const hl = ex.hl, hl2 = ex.hl2 || [];
  // membros do lado de trás
  const L2 = b.leg2, A2 = b.arm2;
  drawHeld(ctx, ex, b, 'far');
  seg(ctx, L2.P, L2.K, W.th, 1); seg(ctx, L2.K, L2.A, W.sh, 1); seg(ctx, L2.A, L2.Toe, W.ft, 1);
  seg(ctx, A2.S, A2.E, W.ua, 1); seg(ctx, A2.E, A2.W, W.fa, 1); seg(ctx, A2.W, A2.H, W.hd, 1);
  sideMuscles(ctx, b, hl2, glow * .5, .45, true); sideMuscles(ctx, b, hl, glow, .85, true);
  // tronco
  const n = b.front, T = V(b.t);
  const hb = add(b.hip, n, -10), hf = add(b.hip, n, 9), cf = add(add(b.S, n, 11), T, -10), sb = add(b.S, n, -10), sf = add(b.S, n, 6);
  ctx.fillStyle = C.skin; ctx.strokeStyle = C.edge; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(hb[0], hb[1]); ctx.lineTo(hf[0], hf[1]);
  ctx.quadraticCurveTo(cf[0], cf[1], sf[0], sf[1]); ctx.lineTo(sb[0], sb[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
  seg(ctx, b.neck, b.S, W.neck, 0);
  ctx.fillStyle = C.skin; ctx.beginPath(); ctx.arc(b.head[0], b.head[1], W.head, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // cabelo
  ctx.fillStyle = '#3a3c41'; ctx.beginPath(); ctx.arc(b.head[0], b.head[1], W.head, (-b.t - 90 - 70) * R, (-b.t - 90 + 70) * R); ctx.fill();
  // perna da frente + short
  const L1 = b.leg;
  seg(ctx, L1.P, L1.K, W.th, 0); seg(ctx, L1.K, L1.A, W.sh, 0); seg(ctx, L1.A, L1.Toe, W.ft, 0);
  ctx.strokeStyle = C.shorts; ctx.lineCap = 'round'; ctx.lineWidth = W.th + 3.5;
  const sk = add(L1.P, V(L1.th), L.TH * .38);
  ctx.beginPath(); ctx.moveTo(L1.P[0], L1.P[1]); ctx.lineTo(sk[0], sk[1]); ctx.stroke();
  ctx.fillStyle = C.shorts; const hs = add(b.hip, T, 9);
  ctx.beginPath(); ctx.moveTo(...add(hs, n, -10.5)); ctx.lineTo(...add(hs, n, 9.5)); ctx.lineTo(...add(b.hip, n, 9.5)); ctx.lineTo(...add(b.hip, n, -11)); ctx.fill();
  sideMuscles(ctx, b, hl2, glow * .5, .5, false); sideMuscles(ctx, b, hl, glow, .92, false);
  // braço da frente
  const A1 = b.arm;
  seg(ctx, A1.S, A1.E, W.ua, 0); seg(ctx, A1.E, A1.W, W.fa, 0); seg(ctx, A1.W, A1.H, W.hd, 0);
  const armM = l => l.filter(m => ['delt', 'frontdelt', 'reardelt', 'biceps', 'triceps', 'forearm'].includes(m));
  sideMuscles(ctx, b, armM(hl2), glow * .5, .5, false); sideMuscles(ctx, b, armM(hl), glow, .95, false);
  drawHeld(ctx, ex, b, 'near');
}

function drawFront(ctx, b, ex, glow) {
  const back = b.view === 'back', hl = ex.hl, hl2 = ex.hl2 || [];
  const S = b.S, H = b.hip, ts = b.ts;
  for (const l of [b.leg, b.leg2]) { seg(ctx, l.P, l.K, W.th, 0); seg(ctx, l.K, l.A, W.sh, 0); seg(ctx, l.A, l.Toe, W.ft, 0); }
  // short
  ctx.fillStyle = C.shorts;
  ctx.beginPath(); ctx.moveTo(H[0] - 14, H[1] - 6); ctx.lineTo(H[0] + 14, H[1] - 6); ctx.lineTo(H[0] + 17, H[1] + 16 * (b.leg.K[1] > H[1] ? 1 : .4)); ctx.lineTo(H[0] + 1, H[1] + 10); ctx.lineTo(H[0] - 1, H[1] + 10); ctx.lineTo(H[0] - 17, H[1] + 16 * (b.leg.K[1] > H[1] ? 1 : .4)); ctx.closePath(); ctx.fill();
  // tronco
  const sr = b.shr;
  ctx.fillStyle = C.skin; ctx.strokeStyle = C.edge; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(H[0] - 13, H[1] - 6); ctx.lineTo(S[0] - 20, S[1] + 6 + sr); ctx.quadraticCurveTo(S[0], S[1] - 4 + sr * .6, S[0] + 20, S[1] + 6 + sr); ctx.lineTo(H[0] + 13, H[1] - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(S[0], S[1] + 6); ctx.lineTo(H[0], H[1] - 8); ctx.stroke();
  seg(ctx, [S[0], S[1] + 2], add(S, V(180), 7 + sr * .3), W.neck, 0);
  ctx.fillStyle = C.skin; ctx.strokeStyle = C.edge; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(b.head[0], b.head[1], W.head, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a3c41'; ctx.beginPath();
  if (back) ctx.arc(b.head[0], b.head[1], W.head, 0, Math.PI * 2); else ctx.arc(b.head[0], b.head[1], W.head, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  // músculos do tronco
  const tm = (list, a, g) => {
    for (const m of list) {
      const y = f => S[1] + (H[1] - S[1]) * f;
      if (m === 'chest' && !back) for (const sg of [-1, 1]) muscle(ctx, [S[0] + 8 * sg, y(.22)], 90, 7, 5.5, g, a);
      if (m === 'abs' && !back) muscle(ctx, [S[0], y(.6)], 0, 15, 6, g, a);
      if (m === 'obliques') for (const sg of [-1, 1]) muscle(ctx, [H[0] + 11 * sg, y(.62)], 8 * sg, 10, 3.5, g, a);
      if (m === 'traps') { if (back) muscle(ctx, [S[0], y(.18)], 0, 14, 9, g, a);
        for (const sg of [-1, 1]) muscle(ctx, [S[0] + 9 * sg, S[1] + sr + 1], 90 - 25 * sg, 7, 3.5, g, a); }
      if (m === 'lats' && back) for (const sg of [-1, 1]) muscle(ctx, [S[0] + 11 * sg, y(.45)], 10 * sg, 12, 5, g, a);
      if (m === 'rhomboids' && back) muscle(ctx, [S[0], y(.3)], 0, 9, 7, g, a);
      if (m === 'lowback' && back) for (const sg of [-1, 1]) muscle(ctx, [S[0] + 4 * sg, y(.8)], 0, 8, 3, g, a);
    }
  };
  tm(hl2, .5, glow * .5); tm(hl, .92, glow);
  for (const arm of [b.arm, b.arm2]) {
    seg(ctx, arm.S, arm.E, W.ua, 0); seg(ctx, arm.E, arm.W, W.fa, 0); seg(ctx, arm.W, arm.H, W.hd, 0);
    const am = (list, a, g) => { for (const m of list) {
      if (['delt', 'frontdelt', 'reardelt'].includes(m)) muscle(ctx, add(arm.S, V(arm.ua), 3), arm.ua, 7, 6.5, g, a);
      if (m === 'biceps' && !back) muscle(ctx, add(arm.S, V(arm.ua), L.UA * .55), arm.ua, 8, 3.6, g, a);
      if (m === 'triceps' && back) muscle(ctx, add(arm.S, V(arm.ua), L.UA * .5), arm.ua, 9, 3.6, g, a);
    } };
    am(hl2, .5, glow * .5); am(hl, .92, glow);
  }
  drawHeld(ctx, ex, b, 'near');
}

/* --- equipamentos --- */
function plate(ctx, c, r) {
  ctx.fillStyle = C.iron; ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.ironHi; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(c[0], c[1], r * .72, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = C.steel; ctx.beginPath(); ctx.arc(c[0], c[1], Math.max(1.8, r * .18), 0, Math.PI * 2); ctx.fill();
}
function hexDb(ctx, c, r, far) {
  ctx.fillStyle = far ? '#1f2124' : C.iron; ctx.beginPath();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; ctx[i ? 'lineTo' : 'moveTo'](c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.steel; ctx.beginPath(); ctx.arc(c[0], c[1], 1.8, 0, Math.PI * 2); ctx.fill();
}
function drawHeld(ctx, ex, b, layer) {
  const hold = ex.hold, front = b.view !== 'side';
  if (!hold) return;
  if (front) {
    if (layer !== 'near') return;
    if (hold === 'bb') { const y = (b.arm.G[1] + b.arm2.G[1]) / 2;
      ctx.strokeStyle = C.steel; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(b.S[0] - 60, y); ctx.lineTo(b.S[0] + 60, y); ctx.stroke();
      ctx.fillStyle = C.iron; for (const sg of [-1, 1]) ctx.fillRect(b.S[0] + 46 * sg - 3, y - 14, 6, 28); }
    if (hold === 'db') for (const a of [b.arm, b.arm2]) {
      ctx.strokeStyle = C.steel; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a.G[0] - 7, a.G[1]); ctx.lineTo(a.G[0] + 7, a.G[1]); ctx.stroke();
      ctx.fillStyle = C.iron; ctx.fillRect(a.G[0] - 11, a.G[1] - 6, 5, 12); ctx.fillRect(a.G[0] + 6, a.G[1] - 6, 5, 12); }
    if (hold === 'plate') { const c = [(b.arm.G[0] + b.arm2.G[0]) / 2, (b.arm.G[1] + b.arm2.G[1]) / 2]; plate(ctx, c, 11); }
    return;
  }
  const one = ex.oneArm;
  if (layer === 'far' && one) return;
  const a = layer === 'far' ? b.arm2 : b.arm;
  if (hold === 'db') hexDb(ctx, a.G, 7.5, layer === 'far');
  if (hold === 'bb' && layer === 'near') plate(ctx, a.G, 16);
  if (hold === 'handle' && layer === 'near') { ctx.fillStyle = C.iron; ctx.beginPath(); ctx.arc(a.G[0], a.G[1], 3.6, 0, Math.PI * 2); ctx.fill(); }
  if (hold === 'plate' && layer === 'near') plate(ctx, a.G, 11);
}

function point(b, ref) {
  if (Array.isArray(ref)) return ref;
  return ({ hand: b.arm.G, hand2: b.arm2.G, foot: b.leg.A, toe: b.leg.Toe, knee: b.leg.K, hip: b.hip, shoulder: b.S, ankle: b.leg.A })[ref];
}

function drawProps(ctx, ex, b, floorY, layer) {
  for (const p of ex.props || []) {
    if ((p.layer || 'back') !== layer) continue;
    ctx.lineCap = 'round';
    if (p.k === 'cable') { const f = point(b, p.from || 'hand'), t = p.to;
      ctx.strokeStyle = C.cable; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(t[0], t[1]); ctx.stroke();
      ctx.fillStyle = C.pad; ctx.beginPath(); ctx.arc(t[0], t[1], 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.steel; ctx.beginPath(); ctx.arc(t[0], t[1], 2, 0, Math.PI * 2); ctx.fill(); }
    if (p.k === 'box') { // banco/apoio fixo
      ctx.strokeStyle = '#5a5e66'; ctx.lineWidth = 4;
      const lg = p.legs ?? [p.x1 + 6, p.x2 - 6];
      for (const x of lg) { ctx.beginPath(); ctx.moveTo(x, p.y); ctx.lineTo(x, floorY); ctx.stroke(); }
      ctx.strokeStyle = C.pad; ctx.lineWidth = p.h || 8; ctx.beginPath(); ctx.moveTo(p.x1, p.y); ctx.lineTo(p.x2, p.y); ctx.stroke(); }
    if (p.k === 'pad') { // estofado preso a um segmento do corpo
      let P, Q, w;
      if (p.seg === 'torso') { P = b.hip; Q = b.S; w = 12; }
      if (p.seg === 'thigh') { P = b.leg.P; Q = b.leg.K; w = 8; }
      if (p.seg === 'shin') { P = b.leg.K; Q = b.leg.A; w = 6; }
      const a = ang(P, Q), len = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      let n = [Math.cos(a * R), -Math.sin(a * R)]; if (p.seg === 'torso') n = [-n[0], -n[1]];
      const off = (p.side ?? -1) * (w + 4);
      const p1 = add(add(P, V(a), len * p.a), n, off), p2 = add(add(P, V(a), len * p.b), n, off);
      if (p.legs !== false) { ctx.strokeStyle = '#5a5e66'; ctx.lineWidth = 4;
        for (const q of [p1, p2]) { if (q[1] < floorY - 2) { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0], floorY); ctx.stroke(); } } }
      ctx.strokeStyle = C.pad; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); }
    if (p.k === 'roll') { const c = point(b, p.at), o = p.off || [0, 0];
      ctx.fillStyle = C.pad; ctx.beginPath(); ctx.arc(c[0] + o[0], c[1] + o[1], p.r || 5.5, 0, Math.PI * 2); ctx.fill(); }
    if (p.k === 'bar') { const c = p.at; ctx.strokeStyle = C.steel; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(c[0] - (p.w || 16), c[1]); ctx.lineTo(c[0] + (p.w || 16), c[1]); ctx.stroke();
      if (p.post) { ctx.strokeStyle = '#5a5e66'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(c[0] + (p.post), c[1]); ctx.lineTo(c[0] + p.post, p.down ? floorY : c[1] - 60); ctx.stroke(); } }
    if (p.k === 'platform') { const c = point(b, p.at), a = p.ang;
      const d = V(a + 90, 18); ctx.strokeStyle = C.pad; ctx.lineWidth = 6;
      const o = V(a, 4); ctx.beginPath(); ctx.moveTo(c[0] + d[0] + o[0], c[1] + d[1] + o[1]); ctx.lineTo(c[0] - d[0] + o[0], c[1] - d[1] + o[1]); ctx.stroke(); }
    if (p.k === 'barAt') { const c = point(b, p.at); plate(ctx, add(c, p.off || [0, 0]), 15); }
  }
}

function bounds(ex) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const inc = (p, r = 0) => { x0 = Math.min(x0, p[0] - r); x1 = Math.max(x1, p[0] + r); y0 = Math.min(y0, p[1] - r); y1 = Math.max(y1, p[1] + r); };
  const bodyLow = [];
  for (const k of [0, .5, 1]) {
    const b = resolve(Object.assign({ view: ex.view, footMode: ex.floor === false ? 'relax' : 'auto' }, lerp(ex.a, ex.b, k)));
    for (const l of [b.leg, b.leg2]) { inc(l.P, 8); inc(l.K, 8); inc(l.A, 6); inc(l.Toe, 4); bodyLow.push(l.A[1] + 4, l.Toe[1] + 3, l.K[1] + 6); }
    for (const a of [b.arm, b.arm2]) { inc(a.E, 6); inc(a.H, 5); }
    inc(b.head, 11); inc(b.S, 12); inc(b.hip, 12);
    bodyLow.push(b.hip[1] + 11, b.S[1] + 11, b.head[1] + 10);
    if (ex.hold === 'bb' && b.view === 'side') inc(b.arm.G, 16);
    if (ex.hold === 'bb' && b.view !== 'side') { inc([b.S[0] - 62, b.arm.G[1]]); inc([b.S[0] + 62, b.arm.G[1]]); }
    if (ex.hold === 'db') inc(b.arm.G, 9);
    for (const p of ex.props || []) {
      if (p.k === 'cable') inc(p.to, 6);
      if (p.k === 'box') { inc([p.x1, p.y]); inc([p.x2, p.y]); }
      if (p.k === 'bar') { inc([p.at[0] - (p.w || 16), p.at[1] - 4]); inc([p.at[0] + (p.w || 16), p.at[1] + 4]); }
    }
  }
  let floorY = ex.floor === false ? null : (ex.floorY ?? Math.max(...bodyLow));
  if (floorY != null) inc([x0, floorY + 4]);
  return { x0, y0, x1, y1, floorY };
}

function make(canvas, ex) {
  ex = normalize(ex);
  const ctx = canvas.getContext('2d');
  const bb = bounds(ex);
  let paused = false, t0 = performance.now(), off = 0, raf = 0, frozen = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function phase(ms) {
    const p = (ms / 2600) % 1, e = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
    if (p < .4) return e(p / .4); if (p < .5) return 1; if (p < .9) return 1 - e((p - .5) / .4); return 0;
  }
  function draw(k) {
    const dpr = Math.min(devicePixelRatio || 1, 2), cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw) return;
    if (canvas.width !== cw * dpr) { canvas.width = cw * dpr; canvas.height = ch * dpr; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    const w = bb.x1 - bb.x0, h = bb.y1 - bb.y0, pad = Math.min(14, cw * .05);
    const s = Math.min((cw - pad * 2) / w, (ch - pad * 2) / h);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (cw / 2 - (bb.x0 + w / 2) * s), dpr * (ch / 2 - (bb.y0 + h / 2) * s));
    const b = resolve(Object.assign({ view: ex.view, footMode: ex.floor === false ? 'relax' : 'auto' }, lerp(ex.a, ex.b, k)));
    if (bb.floorY != null) {
      ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.beginPath(); ctx.ellipse((bb.x0 + bb.x1) / 2, bb.floorY + 1, w * .42, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9ccd1'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bb.x0 - 40, bb.floorY + 1); ctx.lineTo(bb.x1 + 40, bb.floorY + 1); ctx.stroke();
    }
    drawProps(ctx, ex, b, bb.floorY ?? bb.y1, 'back');
    if (b.view === 'side') drawSide(ctx, b, ex, k); else drawFront(ctx, b, ex, k);
    drawProps(ctx, ex, b, bb.floorY ?? bb.y1, 'front');
  }
  function loop(now) { draw(phase(now - t0 + off)); raf = requestAnimationFrame(loop); }
  const ro = new ResizeObserver(() => draw(paused || reduce ? (frozen ?? 1) : phase(performance.now() - t0 + off)));
  ro.observe(canvas);
  if (reduce) draw(1); else raf = requestAnimationFrame(loop);
  return {
    draw, toggle() {
      if (reduce) return true;
      paused = !paused;
      if (paused) { cancelAnimationFrame(raf); frozen = phase(performance.now() - t0 + off); off += performance.now() - t0; }
      else { t0 = performance.now(); raf = requestAnimationFrame(loop); }
      return paused;
    },
    stop() { cancelAnimationFrame(raf); ro.disconnect(); }
  };
}

window.Fig = { make, resolve, lerp, bounds, normalize, nrm, L };
})();
