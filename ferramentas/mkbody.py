"""Monta o corpo 3D a partir do MakeHuman (CC0): aplica os alvos de corpo musculoso,
calcula o esqueleto e os pesos de pele e grava app/body.bin + app/body.json."""
import json, struct, math, numpy as np
D = '/home/claude/mh/makehuman/data/'

# --- malha base ---
V, F, grp = [], [], None
for ln in open(D + '3dobjs/base.obj'):
    if ln.startswith('v '): V.append([float(x) for x in ln.split()[1:4]])
    elif ln.startswith('g '): grp = ln.split()[1]
    elif ln.startswith('f ') and grp == 'body':
        F.append([int(t.split('/')[0]) - 1 for t in ln.split()[1:]])
V = np.array(V)

def target(name, w):
    for ln in open(D + 'targets/' + name):
        if ln[0] == '#' or not ln.strip(): continue
        p = ln.split(); V[int(p[0])] += w * np.array([float(x) for x in p[1:4]])

MD = 'macrodetails/'
target(MD + 'caucasian-male-young.target', 1.0)
target(MD + 'universal-male-young-maxmuscle-minweight.target', 1.0)
target(MD + 'height/male-young-maxmuscle-minweight-maxheight.target', .35)
target(MD + 'proportions/male-young-maxmuscle-minweight-idealproportions.target', 1.0)
for s in 'lr':
    for part, w in [('upperarm-muscle', 1.0), ('lowerarm-muscle', .8), ('upperleg-muscle', 1.0), ('lowerleg-muscle', .8), ('upperarm-shoulder-muscle', 1.0)]:
        target(f'armslegs/{s}-{part}-incr.target', w)
target('torso/torso-muscle-pectoral-incr.target', 1.0)
target('torso/torso-muscle-dorsi-incr.target', 1.0)
target('torso/torso-vshape-incr.target', 1.0)
target('torso/torso-scale-horiz-incr.target', .25)
target('stomach/stomach-tone-incr.target', 1.0)

# --- esqueleto ---
sk = json.load(open(D + 'rigs/default.mhskel'))
J = {k: V[v].mean(0) for k, v in sk['joints'].items()}
bones = sk['bones']
names = []
def add(n):
    if n in names: return
    p = bones[n]['parent']
    if p: add(p)
    names.append(n)
for n in bones: add(n)
bi = {n: i for i, n in enumerate(names)}
head = {n: J[bones[n]['head']] for n in names}
tail = {n: J[bones[n]['tail']] for n in names}

# --- vértices usados pelo corpo ---
used = sorted({i for f in F for i in f})
remap = {o: i for i, o in enumerate(used)}
P = V[used].copy()
quads = [[remap[i] for i in f] for f in F]
# pesos densos (vértice x osso)
W = json.load(open(D + 'rigs/default_weights.mhw'))['weights']
WD = np.zeros((len(used), len(names)), np.float32)
for bn, lst in W.items():
    if bn not in bi: continue
    for vi, w in lst:
        if vi in remap: WD[remap[vi], bi[bn]] += w
WD[WD.sum(1) == 0, bi['spine03']] = 1

def catmull(P, quads, WD):
    nV = len(P); Q = np.array([q if len(q) == 4 else q + [q[2]] for q in quads])
    fp = P[Q].mean(1); fw = WD[Q].mean(1)
    edges = {}
    for fi, q in enumerate(Q):
        for k in range(4):
            a, b = int(q[k]), int(q[(k + 1) % 4])
            if a == b: continue
            key = (a, b) if a < b else (b, a)
            edges.setdefault(key, []).append(fi)
    ekeys = list(edges); eidx = {k: i for i, k in enumerate(ekeys)}
    E = np.array(ekeys)
    mid = (P[E[:, 0]] + P[E[:, 1]]) / 2
    ep = mid.copy(); ew = (WD[E[:, 0]] + WD[E[:, 1]]) / 2
    bnd = np.zeros(len(E), bool)
    for i, k in enumerate(ekeys):
        fs = edges[k]
        if len(fs) == 2: ep[i] = (P[k[0]] + P[k[1]] + fp[fs[0]] + fp[fs[1]]) / 4
        else: bnd[i] = True
    # vértices originais
    vf = [[] for _ in range(nV)]; ve = [[] for _ in range(nV)]
    for fi, q in enumerate(Q):
        for v in set(int(x) for x in q): vf[v].append(fi)
    for i, (a, b) in enumerate(ekeys): ve[a].append(i); ve[b].append(i)
    NP = P.copy()
    for v in range(nV):
        es = ve[v]
        if any(bnd[e] for e in es) or not es: continue
        n = len(vf[v]); Fm = fp[vf[v]].mean(0); Rm = mid[es].mean(0)
        NP[v] = (Fm + 2 * Rm + (n - 3) * P[v]) / n
    allP = np.vstack([NP, ep, fp]); allW = np.vstack([WD, ew, fw])
    oE, oF = nV, nV + len(E)
    nq = []
    for fi, q in enumerate(Q):
        q = [int(x) for x in q]
        if q[3] == q[2]:  # triângulo
            a, b, c = q[:3]
            eab, ebc, eca = [oE + eidx[(x, y) if x < y else (y, x)] for x, y in ((a, b), (b, c), (c, a))]
            f = oF + fi
            nq += [[a, eab, f, eca], [b, ebc, f, eab], [c, eca, f, ebc]]
            continue
        for k in range(4):
            a, b, d = q[k], q[(k + 1) % 4], q[(k - 1) % 4]
            e1 = oE + eidx[(a, b) if a < b else (b, a)]; e0 = oE + eidx[(d, a) if d < a else (a, d)]
            nq.append([a, e1, oF + fi, e0])
    return allP, nq, allW

P, quads, WD = catmull(P, quads, WD)
print('subdividido:', len(P), 'vértices', len(quads), 'quads')
tris = []
for f in quads: tris += [f[0], f[1], f[2], f[0], f[2], f[3]]
TRI = np.array(tris).reshape(-1, 3)
top = np.argsort(-WD, 1)[:, :4]
SI = top.astype(np.uint8)
tw = np.take_along_axis(WD, top, 1); tw /= tw.sum(1, keepdims=True)
SW = np.round(tw * 255).astype(np.int32); SW[:, 0] += 255 - SW.sum(1); SW = np.clip(SW, 0, 255).astype(np.uint8)

def vnormals(P):
    n = np.zeros_like(P); a, b, c = P[TRI[:, 0]], P[TRI[:, 1]], P[TRI[:, 2]]
    fn = np.cross(b - a, c - a)
    for k in range(3): np.add.at(n, TRI[:, k], fn)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)

# --- medidas para o 2D ---
mid = lambda a, b: (head[a] + head[b]) / 2
M = {
  'thigh': np.linalg.norm(head['upperleg01.L'] - head['lowerleg01.L']),
  'shin': np.linalg.norm(head['lowerleg01.L'] - head['foot.L']),
  'ua': np.linalg.norm(head['upperarm01.L'] - head['lowerarm01.L']),
  'fa': np.linalg.norm(head['lowerarm01.L'] - head['wrist.L']),
  'torso': np.linalg.norm(mid('upperarm01.L', 'upperarm01.R') - mid('upperleg01.L', 'upperleg01.R')),
  'shoulderX': head['upperarm01.L'][0], 'hipX': head['upperleg01.L'][0],
  'foot': np.linalg.norm(head['foot.L'] - head['toe3-1.L']) if 'toe3-1.L' in head else 0,
  'headC': (J['head____tail'] if 'head____tail' in J else tail['head']).tolist(),
}
for k in ['upperarm01.L', 'lowerarm01.L', 'wrist.L', 'upperleg01.L', 'lowerleg01.L', 'foot.L', 'spine05', 'spine01', 'neck01', 'head']:
    print(k, np.round(head[k], 2), '->', np.round(tail[k], 2))
print({k: (round(v, 3) if isinstance(v, float) else v) for k, v in M.items() if k != 'headC'})

# --- regiões musculares (pose de repouso) ---
# cada parte: segmento entre duas juntas, faixa ao longo (u0,u1) e faixa de ângulo em volta do eixo
# ângulo 0 = frente (+Z), 90 = para fora do corpo, 180 = trás, -90 = para dentro
def seg_region(a, b, u0, u1, ac, ah, side):
    A, B = head[a], head[b] if b in head else tail[a]
    ax = B - A; L = np.linalg.norm(ax); ax /= L
    rel = P - A; u = rel @ ax / L
    rad = rel - np.outer(u * L, ax)
    fwd = np.array([0, 0, 1.0]); fwd = fwd - ax * (fwd @ ax); fwd /= np.linalg.norm(fwd)
    out = np.cross(ax, fwd); out = out if (out[0] * side) > 0 else -out
    ang = np.degrees(np.arctan2(rad @ out, rad @ fwd))
    du = np.minimum(u - u0, u1 - u) / max(u1 - u0, 1e-6)
    d = (ang - ac + 180) % 360 - 180
    da = (ah - np.abs(d)) / ah
    return np.clip(np.minimum(du * 6, da * 5), 0, 1)

LIMB = {  # nome: (a, b, u0, u1, centro do ângulo, meia-largura)
  'delt_ant': ('upperarm01', 'lowerarm01', -.15, .42, 25, 45),
  'delt_med': ('upperarm01', 'lowerarm01', -.18, .45, 90, 38),
  'delt_post': ('upperarm01', 'lowerarm01', -.15, .42, 155, 45),
  'biceps_long': ('upperarm01', 'lowerarm01', .35, .92, 35, 38),
  'biceps_short': ('upperarm01', 'lowerarm01', .35, .92, -35, 38),
  'brachialis': ('upperarm01', 'lowerarm01', .62, .97, 90, 25),
  'tri_long': ('upperarm01', 'lowerarm01', .3, .92, -140, 45),
  'tri_lat': ('upperarm01', 'lowerarm01', .3, .85, 140, 40),
  'forearm_flex': ('lowerarm01', 'wrist', .05, .72, -70, 60),
  'brachiorad': ('lowerarm01', 'wrist', -.02, .6, 30, 40),
  'forearm_ext': ('lowerarm01', 'wrist', .05, .72, 125, 55),
  'quads': ('upperleg01', 'lowerleg01', .2, .93, 5, 75),
  'hams': ('upperleg01', 'lowerleg01', .28, .9, 180, 60),
  'gastro': ('lowerleg01', 'foot', .04, .52, 180, 65),
  'soleus': ('lowerleg01', 'foot', .5, .82, 180, 75),
}
PART_IDS = ['pec_sup', 'pec_med', 'abs', 'obliques', 'lats', 'traps', 'rhomb', 'lowback', 'glutes',
            'delt_ant', 'delt_med', 'delt_post', 'biceps_long', 'biceps_short', 'brachialis', 'tri_long', 'tri_lat',
            'forearm_flex', 'forearm_ext', 'brachiorad', 'quads', 'hams', 'gastro', 'soleus']
mask = {}
ARMK = ['clavicle', 'shoulder01', 'upperarm', 'lowerarm', 'wrist']
LEGK = ['upperleg', 'lowerleg', 'foot', 'pelvis']
def dom(keys, sn):
    ids = {bi[n] for n in names if n.endswith('.' + sn) and any(k in n for k in keys)}
    # peso somado desses ossos no vértice
    w = np.zeros(len(P))
    for k in range(4):
        w += np.isin(SI[:, k], list(ids)) * SW[:, k] / 255
    return np.clip((w - .35) / .3, 0, 1)
DOM = {(g, sn): dom(ARMK if g == 'arm' else LEGK, sn) for g in ('arm', 'leg') for sn in 'LR'}
for name, (a, b, u0, u1, ac, ah) in LIMB.items():
    m = np.zeros(len(P)); g = 'arm' if ('arm' in a) else 'leg'
    for s, sn in [(1, 'L'), (-1, 'R')]:
        side = P[:, 0] * s > 0
        m = np.maximum(m, seg_region(f'{a}.{sn}', f'{b}.{sn}', u0, u1, ac, ah, s) * side * DOM[(g, sn)])
    mask[name] = m

# tronco em coordenadas: altura relativa entre quadril (0) e ombro (1)
hipY = (head['upperleg01.L'][1] + head['upperleg01.R'][1]) / 2
shY = (head['upperarm01.L'][1] + head['upperarm01.R'][1]) / 2
sx = head['upperarm01.L'][0]
y = (P[:, 1] - hipY) / (shY - hipY); x = np.abs(P[:, 0]) / sx; z = P[:, 2]
# profundidade do tronco: z relativo à coluna
spZ = np.interp(P[:, 1], sorted([head[n][1] for n in ['spine05', 'spine03', 'spine01', 'neck01']]),
                [h for _, h in sorted([(head[n][1], head[n][2]) for n in ['spine05', 'spine03', 'spine01', 'neck01']])])
dz = z - spZ
def box(v, a, b, soft): return np.clip(np.minimum(v - a, b - v) / soft, 0, 1)
onT = (x < 1.05)  # não pegar braço
armW = np.zeros(len(P))
for i in range(len(P)):
    pass
front, backs = dz > 0, dz < 0
# exclui vértices dominados por ossos do braço
armb = {bi[n] for n in names if any(k in n for k in ['upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal', 'shoulder01'])}
notArm = np.array([SI[i, 0] not in armb for i in range(len(P))])
sm = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
armWt = (np.isin(SI, list(armb)) * SW).sum(1) / np.maximum(SW.sum(1), 1)
notArmS = sm(1 - armWt * 1.7)
backsS = sm(.5 - dz / 2.0)
# peitoral com forma anatômica: borda de baixo curva (sobe em direção à axila), borda de cima na clavícula
xs = np.clip((x - .06) / .84, 0, 1)
pecLo = .56 + .30 * xs ** 1.8
pecHi = 1.0 - .06 * xs
pecMid = pecLo + .40 * (pecHi - pecLo)
pecAll = sm((y - pecLo) / .11) * sm((pecHi - y) / .09) * sm((x - .04) / .09) * sm((.95 - x) / .16) * front * notArmS * sm(dz / .8)
mask['pec_sup'] = pecAll * sm((y - pecMid) / .07 + .5)
mask['pec_med'] = pecAll * (1 - sm((y - pecMid) / .07 + .5))
mask['abs'] = box(y, .05, .58, .06) * box(x, 0, .3, .06) * front * notArmS * box(dz, .3, 9, .3)
mask['obliques'] = box(y, .02, .55, .07) * box(x, .3, .75, .08) * notArmS * box(dz, -.3, 9, .4)
mask['lats'] = box(y, .35, .85, .07) * box(x, .3, .95, .1) * backsS * notArmS
mask['traps'] = box(y, .92, 1.35, .06) * box(x, .02, .7, .08) * backsS * notArmS
mask['rhomb'] = box(y, .6, .93, .06) * box(x, 0, .42, .08) * backsS * notArmS
mask['lowback'] = box(y, .02, .42, .06) * box(x, 0, .28, .06) * backsS * notArmS
legb = {bi[n] for n in names if 'upperleg' in n or 'pelvis' in n}
gl = np.array([SI[i, 0] in legb or SI[i, 0] == bi.get('root', -1) for i in range(len(P))])
mask['glutes'] = box(y, -.42, .02, .07) * box(x, .05, .75, .1) * backsS * box(-dz, .3, 20, .5)

import scipy.sparse as _sp
_r = np.concatenate([TRI[:, 0], TRI[:, 1], TRI[:, 2], TRI[:, 1], TRI[:, 2], TRI[:, 0]])
_c = np.concatenate([TRI[:, 1], TRI[:, 2], TRI[:, 0], TRI[:, 0], TRI[:, 1], TRI[:, 2]])
_A = _sp.csr_matrix((np.ones(len(_r)), (_r, _c)), shape=(len(P), len(P))); _A.data[:] = 1
_A = _sp.diags(1 / np.asarray(_A.sum(1)).ravel()) @ _A
def smooth(f, it, lam=.6):
    for _ in range(it): f = (1 - lam) * f + lam * (_A @ f)
    return f
for _n in ('delt_ant', 'delt_med', 'delt_post'): mask[_n] = mask[_n] * sm((x - .74) / .16)  # deltoide não invade a clavícula/peito
for _n in list(mask): mask[_n] = np.clip(smooth(mask[_n].astype(float), 8 if _n.startswith('delt') or _n.startswith('tri') or _n.startswith('bic') else 3), 0, 1)
MID = np.zeros(len(P), np.uint8); MW = np.zeros(len(P), np.uint8)
for pid, name in enumerate(PART_IDS, 1):
    m = mask[name]; better = m * 255 > MW
    MID[better] = pid; MW[better] = (m[better] * 255).astype(np.uint8)
# short e tênis (cores fixas): 30 = short, 31 = tênis, 32 = sola
kneeY = head['lowerleg01.L'][1]
legTop = (head['upperleg01.L'][1] - kneeY)
handIds = {bi[n] for n in names if any(k in n for k in ['finger', 'metacarpal', 'wrist', 'lowerarm', 'upperarm'])}
armAny = (np.isin(SI, list(handIds)) * (SW > 40)).any(1)
shorts = (P[:, 1] > kneeY + legTop * .48) & (P[:, 1] < hipY + (shY - hipY) * .12) & ~armAny
keep = (MID == PART_IDS.index('glutes') + 1) & (MW > 70)
MID[shorts & ~keep] = 30; MW[shorts & ~keep] = 255
MID[shorts & keep] = PART_IDS.index('glutes') + 101
ankY = head['foot.L'][1]
shoe = P[:, 1] < ankY + .55
MID[shoe] = 31; MW[shoe] = 255
sole = P[:, 1] < (P[:, 1].min() + .3)
MID[sole] = 31; MW[sole] = 255
MIDc = MID.copy()
print('pixels por parte', {n: int((MID == i + 1).sum()) for i, n in enumerate(PART_IDS)})


# --- escultura: volume dos músculos, sulcos entre eles, gomos do abdômen e veias ---
N0 = vnormals(P)
BULGE = {'pec_sup': .10, 'pec_med': .13, 'abs': .07, 'obliques': .05, 'lats': .08, 'traps': .09, 'rhomb': .04, 'lowback': .05,
         'glutes': .07, 'delt_ant': .10, 'delt_med': .12, 'delt_post': .09, 'biceps_long': .10, 'biceps_short': .09, 'brachialis': .05,
         'tri_long': .09, 'tri_lat': .08, 'forearm_flex': .06, 'forearm_ext': .05, 'brachiorad': .07, 'quads': .12, 'hams': .08, 'gastro': .11, 'soleus': .05}
disp = np.zeros(len(P))
for name, amt in BULGE.items():
    m = mask[name]
    if name.startswith('pec'):  # peitoral: volume arredondado, mais cheio embaixo, sem degrau na borda
        disp += amt * 1.15 * np.clip(m * 1.1, 0, 1) ** 2.2
        disp -= amt * .18 * (4 * m * (1 - m))
        continue
    disp += amt * np.clip(m * 1.3, 0, 1) ** 1.5          # volume dentro do músculo
    disp -= amt * .55 * (4 * m * (1 - m))                  # sulco na borda do músculo
# abdômen: linha alba e três inscrições tendíneas
absF = box(y, .02, .6, .04) * box(x, 0, .34, .05) * (dz > 0)
g = lambda v, c, w: np.exp(-((v - c) / w) ** 2)

# linha entre peitoral e abdômen, e entre os peitorais
disp -= .045 * box(x, 0, .9, .1) * (dz > 0) * notArm * g(y, pecLo - .01, .022)
disp -= .04 * box(y, .62, 1.0, .05) * (dz > 0) * g(P[:, 0] / sx, 0, .04)
# veias (antebraço e bíceps): curvas suaves em volta do eixo do membro
def limb_coords(a, b, sn, s_):
    A, Bp = head[f'{a}.{sn}'], head[f'{b}.{sn}']
    ax = Bp - A; Lh = np.linalg.norm(ax); ax /= Lh
    rel = P - A; u = rel @ ax / Lh; rad = rel - np.outer(u * Lh, ax)
    fwd = np.array([0, 0, 1.0]); fwd = fwd - ax * (fwd @ ax); fwd /= np.linalg.norm(fwd)
    out = np.cross(ax, fwd); out = out if out[0] * s_ > 0 else -out
    return u, np.degrees(np.arctan2(rad @ out, rad @ fwd))
vein = np.zeros(len(P))
for s_, sn in [(1, 'L'), (-1, 'R')]:
    side_ = P[:, 0] * s_ > 0
    u, ang = limb_coords('lowerarm01', 'wrist', sn, s_)
    for a0, amp, fr, ph in [(-35, 14, 9, 0), (20, 10, 7, 1.3), (-75, 12, 6, 2.1)]:
        d = np.abs(((ang - (a0 + amp * np.sin(u * fr + ph))) + 180) % 360 - 180)
        vein = np.maximum(vein, np.exp(-(d / 5.5) ** 2) * box(u, .05, .9, .08) * side_ * DOM[('arm', sn)])
    u, ang = limb_coords('upperarm01', 'lowerarm01', sn, s_)
    d = np.abs(((ang - (-8 + 9 * np.sin(u * 8 + .5))) + 180) % 360 - 180)
    vein = np.maximum(vein, np.exp(-(d / 5) ** 2) * box(u, .35, .95, .06) * side_ * DOM[('arm', sn)])
disp += .022 * vein
disp = smooth(disp, 9, .5) * 1.25  # relevo suave: sem degraus nem bordas quadradas
# gomos do abdômen (depois de suavizar, para continuarem nítidos): linha alba e três inscrições
absD = -.075 * absF * g(P[:, 0] / sx, 0, .05)
for yc in (.19, .32, .45): absD -= .06 * absF * g(y, yc, .028)
disp += smooth(absD, 2, .5)
P = P + N0 * disp[:, None]
# tênis: alisa os dedos (vira um calçado fechado), engrossa o cabedal e o solado
nb_acc = lambda Q: None
adjA = np.zeros_like(P); adjC = np.zeros(len(P))
for k in range(3):
    for j in range(3):
        if k != j: np.add.at(adjC, TRI[:, k], 1)
shoeM = (MID == 31) | (MID == 32)
for it in range(10):
    acc = np.zeros_like(P)
    for k in range(3):
        for j in range(3):
            if k != j: np.add.at(acc, TRI[:, k], P[TRI[:, j]])
    avgN = acc / adjC[:, None]
    P[shoeM] = .45 * P[shoeM] + .55 * avgN[shoeM]
# encolhe o pé para dentro do tênis 3D (que é desenhado no app), sem dedos aparecendo
for sn, sgn in (('L', 1), ('R', -1)):
    A = head[f'foot.{sn}']; Bt = head[f'toe3-1.{sn}']
    side_ = (P[:, 0] * sgn > 0) & shoeM
    ax = Bt - A; L2 = np.linalg.norm(ax); ax /= L2
    rel = P[side_] - A; u = np.clip(rel @ ax, -L2 * .6, L2 * 1.0)
    base = A + np.outer(u, ax)
    P[side_] = base + (P[side_] - base) * .55
# cavidade (sombra nas reentrâncias) a partir da curvatura
N1 = vnormals(P)
acc = np.zeros_like(P); cnt = np.zeros(len(P))
for k in range(3):
    for j in range(3):
        if k == j: continue
        np.add.at(acc, TRI[:, k], P[TRI[:, j]]); np.add.at(cnt, TRI[:, k], 1)
avg = acc / cnt[:, None]
conc = np.einsum('ij,ij->i', N1, avg - P)
conc = smooth(conc, 5, .5)
ref = np.percentile(conc[conc > 0], 97)
CAV = np.clip(conc / ref * 255, 0, 255).astype(np.uint8)   # >0 = reentrância
VEIN = np.clip(vein * 255, 0, 255).astype(np.uint8)
print('escultura ok; cavidade média', CAV.mean())

# --- grava ---
out = open('/home/claude/build/app/body.bin', 'wb')
pos = P.astype(np.float32).tobytes(); idx = np.array(tris, np.uint16).tobytes()
blobs = [pos, idx, SI.tobytes(), SW.tobytes(), MID.tobytes(), MW.tobytes(), CAV.tobytes(), VEIN.tobytes()]
offs = []; o = 0
for b in blobs:
    offs.append([o, len(b)]); out.write(b); o += len(b)
    pad = (-o) % 4; out.write(b'\0' * pad); o += pad
out.close()
eyes = [J['eye.L____head'].tolist() if 'eye.L____head' in J else None, J['eye.R____head'].tolist() if 'eye.R____head' in J else None]
json.dump({'verts': len(P), 'tris': len(tris) // 3, 'offsets': offs, 'parts': PART_IDS,
           'bones': [{'n': n, 'p': bi[bones[n]['parent']] if bones[n]['parent'] else -1, 'h': head[n].tolist(), 't': tail[n].tolist()} for n in names],
           'eyes': eyes, 'measure': {k: float(v) if not isinstance(v, list) else v for k, v in M.items()}},
          open('/home/claude/build/app/body.json', 'w'))
print('ok', len(P), len(tris) // 3, o)
