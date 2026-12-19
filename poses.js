/* Posições A (início) e B (contração) de cada exercício. Ver fig.js para as convenções. */
(function () {
const ST = o => Object.assign({ hip: [0, 0], t: 180, th: 0, sh: 0 }, o);           // em pé
const SEAT = o => Object.assign({ hip: [0, 0], t: 180, th: 90, sh: 0 }, o);        // sentado
const seat = (x1 = -16, x2 = 24) => ({ k: 'box', x1, x2, y: 13 });
const backPad = (a = -.1, b = 1.15, legs) => ({ k: 'pad', seg: 'torso', a, b, side: -1, legs });
const LIE = o => Object.assign({ hip: [0, 0], t: -90, foot: [40, 36], kb: 1 }, o); // deitado no banco
const floorPlank = (sY, footX) => { // corpo reto, de barriga para baixo: cabeça à direita, pé fixo à esquerda
  const tot = window.Fig.L.T + window.Fig.L.TH + window.Fig.L.SH, S = [footX + Math.sqrt(tot * tot - sY * sY), sY], Ft = [footX, -4];
  const dx = Ft[0] - S[0], dy = Ft[1] - S[1];
  const hip = [S[0] + dx * window.Fig.L.T / tot, S[1] + dy * window.Fig.L.T / tot];
  const t = Math.atan2(S[0] - hip[0], S[1] - hip[1]) * 180 / Math.PI;
  const lg = Math.atan2(Ft[0] - hip[0], Ft[1] - hip[1]) * 180 / Math.PI;
  return { hip, t, th: lg, sh: lg, ft: lg + 92 }; // dedos apoiados no chão, calcanhar para cima
};
const P = {
/* PEITO */
Barbell_Bench_Press_medium: null,
'Barbell_Bench_Press_-_Medium_Grip': { hold: 'bb', a: LIE({ handT: [-3, 15], eb: 'tb' }), b: LIE({ handT: [0, 52], eb: 'tb' }), props: [backPad()], hl2: ['triceps', 'frontdelt'] },
Incline_Dumbbell_Press: { hold: 'db', a: SEAT({ t: -130, foot: [48, 44], handT: [-2, 12], eb: 'tb' }), b: SEAT({ t: -130, foot: [48, 44], handT: [4, 52], eb: 'tb' }), props: [backPad(.1, 1.15), seat(-12, 18)], hl2: ['frontdelt', 'triceps'] },
Decline_Dumbbell_Bench_Press: { hold: 'db', a: { hip: [0, 0], t: -72, th: 125, sh: 20, handT: [-3, 13], eb: 'tb' }, b: { hip: [0, 0], t: -72, th: 125, sh: 20, handT: [0, 52], eb: 'tb' }, props: [backPad(-.2, 1.1), { k: 'roll', at: 'ankle', off: [-6, -4] }], hl2: ['triceps'] },
Dumbbell_Flyes: { hold: 'db', a: LIE({ ua: 52, fa: 66 }), b: LIE({ ua: 180, fa: 192 }), props: [backPad()], hl2: ['frontdelt'] },
Low_Cable_Crossover: { hold: 'handle', a: ST({ t: 172, ua: -14, fa: -6 }), b: ST({ t: 172, ua: 105, fa: 135 }), props: [{ k: 'cable', from: 'hand', to: [-30, 84] }], hl2: ['frontdelt'] },
'Dips_-_Chest_Version': { floor: false, a: { hip: [-6, 22], t: 150, hand: [9, 4], eb: 1, th: 12, sh: -60 }, b: { hip: [0, 0], t: 170, hand: [9, 4], eb: 1, th: 12, sh: -60 }, props: [{ k: 'bar', at: [9, 6], w: 12, post: 0, down: true }], hl2: ['triceps', 'frontdelt'] },
Pushups: { a: Object.assign(floorPlank(-50, -122), { hand: [-2, -2] }), b: Object.assign(floorPlank(-17, -122), { hand: [-2, -2] }), floorY: 1, hl2: ['triceps', 'frontdelt'] },

/* COSTAS */
'Wide-Grip_Lat_Pulldown': { hold: 'handle', a: SEAT({ t: 190, hand: [-4, -103], eb: 'dn' }), b: SEAT({ t: 196, hand: [6, -52], eb: 'dn' }), props: [seat(-16, 22), { k: 'cable', from: 'hand', to: [-4, -128] }, { k: 'roll', at: 'knee', off: [0, -9], r: 6 }], hl2: ['biceps', 'reardelt'] },
Pullups: { floor: false, a: { hip: [0, 104], t: 180, hand: [0, 0], eb: 'dn', th: 18, sh: -55 }, b: { hip: [-12, 52], t: 196, hand: [0, 0], eb: 'dn', th: 24, sh: -55 }, props: [{ k: 'bar', at: [0, -1], w: 30 }], hl2: ['biceps'] },
Bent_Over_Barbell_Row: { hold: 'bb', a: ST({ t: 118, ua: 0, fa: 0, foot: [6, 82] }), b: ST({ t: 118, handT: [-30, 12], eb: -1, foot: [6, 82] }), hl2: ['biceps', 'reardelt'] },
Seated_Cable_Rows: { hold: 'vbar', narrow: [.22, .62], a: { hip: [0, 0], t: 162, ua: 82, fa: 86, foot: [76, 8], kb: 1 }, b: { hip: [0, 0], t: 186, handT: [-32, 13], eb: -1, foot: [76, 8], kb: 1 }, props: [{ k: 'cable', from: 'hand', to: [96, 4] }, { k: 'box', x1: -18, x2: 20, y: 13 }, { k: 'platform', at: 'toe', ang: 90 }], hl2: ['biceps', 'reardelt'] },
'One-Arm_Dumbbell_Row': { hold: 'db', oneArm: true, narrow: [-.16, -.1], a: { hip: [0, 0], t: 100, ua: 0, fa: 0, a2: { ua: undefined, fa: undefined, hand: [47, 39], eb: 1 }, foot: [4, 82], l2: { foot: [8, 82] } }, b: { hip: [0, 0], t: 100, handT: [-30, 11], eb: -1, a2: { handT: undefined, ua: undefined, fa: undefined, hand: [47, 39], eb: 1 }, foot: [4, 82], l2: { foot: [8, 82] } }, props: [{ k: 'box', x1: 36, x2: 74, y: 41.5 }], hl2: ['biceps', 'reardelt'] },
'Straight-Arm_Pulldown': { hold: 'handle', a: ST({ t: 158, ua: 145, fa: 150 }), b: ST({ t: 158, ua: 8, fa: 10 }), props: [{ k: 'cable', from: 'hand', to: [72, -108] }], hl2: ['triceps'] },

/* OMBROS */
Standing_Military_Press: { hold: 'bb', a: ST({ handT: [-1, 20], eb: -1 }), b: ST({ handT: [52, 11], eb: -1 }), hl2: ['triceps', 'traps'] },
Arnold_Dumbbell_Press: { hold: 'db', a: SEAT({ handT: [7, 12], eb: -1 }), b: SEAT({ handT: [52, 3], eb: -1 }), props: [seat(), backPad(.05, .85)], hl2: ['triceps'] },
Side_Lateral_Raise: { view: 'front', hold: 'db', a: { hip: [0, 0], ua: 12, fa: 8 }, b: { hip: [0, 0], ua: 88, fa: 84 }, hl2: ['traps'] },
Front_Dumbbell_Raise: { hold: 'db', a: ST({ ua: 4, fa: 8 }), b: ST({ ua: 96, fa: 100 }), hl: ['frontdelt'], hl2: ['chest'] },
'Seated_Bent-Over_Rear_Delt_Raise': { view: 'back', hold: 'db', a: { hip: [0, 0], tScale: .7, ua: 8, fa: 4, th: 70, sh: 6, legScale: .45 }, b: { hip: [0, 0], tScale: .7, ua: 85, fa: 80, th: 70, sh: 6, legScale: .45 }, hl: ['reardelt'], hl2: ['traps', 'rhomboids'] },
Face_Pull: { hold: 'rope', narrow: [.12, .15], narrowB: [-1.1, .3], a: ST({ ua: 86, fa: 88 }), b: ST({ ua: 90, fa: 138 }), props: [{ k: 'cable', from: 'hand', to: [92, -48] }], hl: ['reardelt'], hl2: ['traps'] },

/* BÍCEPS */
Barbell_Curl: { hold: 'bb', a: ST({ ua: 4, fa: 6 }), b: ST({ ua: 14, fa: 152 }), hl2: ['forearm'] },
Incline_Dumbbell_Curl: { hold: 'db', a: SEAT({ t: -148, foot: [50, 46], ua: -14, fa: -12 }), b: SEAT({ t: -148, foot: [50, 46], ua: -14, fa: 118 }), props: [backPad(.05, 1.15), seat(-12, 18)], hl2: ['forearm'] },
Preacher_Curl: { hold: 'bb', a: SEAT({ ua: 48, fa: 66 }), b: SEAT({ ua: 48, fa: 172 }), props: [seat(), { k: 'pad', seg: 'torso', a: .5, b: .9, side: 1, legs: false }], hl2: ['forearm'] },
Concentration_Curls: { hold: 'db', oneArm: true, a: SEAT({ t: 135, foot: [40, 42], ua: 4, fa: 4, a2: { ua: 40, fa: 40 } }), b: SEAT({ t: 135, foot: [40, 42], ua: 4, fa: 150, a2: { ua: 40, fa: 40 } }), props: [seat()], hl2: ['forearm'] },
Hammer_Curls: { hold: 'db', a: ST({ ua: 4, fa: 6 }), b: ST({ ua: 12, fa: 150 }), hl2: ['forearm'] },
'Wide-Grip_Standing_Barbell_Curl': { hold: 'bb', a: ST({ ua: 6, fa: 8 }), b: ST({ ua: 16, fa: 150 }), hl2: ['forearm'] },
'Cable_Hammer_Curls_-_Rope_Attachment': { hold: 'rope', a: ST({ ua: 4, fa: 10 }), b: ST({ ua: 12, fa: 150 }), props: [{ k: 'cable', from: 'hand', to: [26, 84] }], hl2: ['forearm'] },

/* TRÍCEPS */
'Close-Grip_Barbell_Bench_Press': { hold: 'bb', a: LIE({ handT: [-8, 15], eb: 'tb' }), b: LIE({ handT: [-4, 52], eb: 'tb' }), props: [backPad()], hl2: ['chest'] },
Lying_Triceps_Press: { hold: 'bb', a: LIE({ ua: 196, fa: -62 }), b: LIE({ ua: 192, fa: -170 }), props: [backPad()] },
Cable_Rope_Overhead_Triceps_Extension: { hold: 'rope', a: ST({ t: 165, ua: 168, fa: -42 }), b: ST({ t: 165, ua: 168, fa: -190 }), props: [{ k: 'cable', from: 'hand', to: [-50, 70] }] },
Triceps_Pushdown: { hold: 'handle', a: ST({ t: 172, ua: 6, fa: 128 }), b: ST({ t: 172, ua: 6, fa: 6 }), props: [{ k: 'cable', from: 'hand', to: [26, -88] }] },
'Triceps_Pushdown_-_Rope_Attachment': { hold: 'rope', narrow: [.08, .3], a: ST({ t: 172, ua: 4, fa: 125 }), b: ST({ t: 172, ua: 4, fa: 2 }), props: [{ k: 'cable', from: 'hand', to: [26, -88] }] },
Tricep_Dumbbell_Kickback: { hold: 'db', oneArm: true, a: ST({ t: 108, ua: -80, fa: 0, foot: [6, 82], a2: { ua: 30, fa: 40 } }), b: ST({ t: 108, ua: -80, fa: -78, foot: [6, 82], a2: { ua: 30, fa: 40 } }) },
Bench_Dips: { a: { hip: [0, 13], t: 180, hand: [-15, 3], eb: 1, foot: [82, 14], kb: 1 }, b: { hip: [0, 0], t: 180, hand: [-15, 3], eb: 1, foot: [82, 14], kb: 1 }, props: [{ k: 'box', x1: -42, x2: -6, y: 7 }], floorY: 18, hl2: ['chest'] },

/* ANTEBRAÇO */
'Seated_Palm-Up_Barbell_Wrist_Curl': { hold: 'db', a: SEAT({ t: 150, ua: 30, fa: 90, hd: 15, foot: [42, 42] }), b: SEAT({ t: 150, ua: 30, fa: 90, hd: 165, foot: [42, 42] }), props: [seat()] },
'Palms-Down_Wrist_Curl_Over_A_Bench': { hold: 'db', a: SEAT({ t: 150, ua: 30, fa: 90, hd: 15, foot: [42, 42] }), b: SEAT({ t: 150, ua: 30, fa: 90, hd: 165, foot: [42, 42] }), props: [seat()] },
Reverse_Barbell_Curl: { hold: 'bb', a: ST({ ua: 4, fa: 6 }), b: ST({ ua: 14, fa: 150 }), hl2: ['biceps'] },
Farmers_Walk: { hold: 'db', a: ST({ hip: [0, 0], ua: -6, fa: -4, a2: { ua: 6, fa: 4 }, th: 22, sh: -4, l2: { th: -18, sh: -30 } }), b: ST({ hip: [0, -2], ua: 6, fa: 4, a2: { ua: -6, fa: -4 }, th: -18, sh: -30, l2: { th: 22, sh: -4 } }), floorY: 86, hl2: ['traps'] },

/* ABDÔMEN */
Crunches: { a: { hip: [0, 0], t: -90, foot: [40, 7], kb: 1, handT: [13, -2], eb: 1 }, b: { hip: [0, 0], t: -116, foot: [40, 7], kb: 1, handT: [13, -2], eb: 1 } },
Hanging_Leg_Raise: { floor: false, a: { hip: [0, 103], t: 180, hand: [0, 0], eb: -1, th: 0, sh: 0 }, b: { hip: [-4, 103], t: 182, hand: [0, 0], eb: -1, th: 92, sh: 92 }, props: [{ k: 'bar', at: [0, -1], w: 30 }], hl2: ['obliques'] },
Flat_Bench_Lying_Leg_Raise: { a: { hip: [0, 0], t: -90, th: 82, sh: 84, hand: [-62, 8], eb: 1 }, b: { hip: [0, 0], t: -90, th: 172, sh: 174, hand: [-62, 8], eb: 1 }, props: [backPad(-.25, 1.3)], floorY: 40 },
Russian_Twist: { hold: 'plate', yaw: .35, twist: [-40, 40], narrow: [.35, .9], a: { hip: [0, 0], t: 216, th: 134, sh: 42, ua: 62, fa: 92, kb: 1 }, b: { hip: [0, 0], t: 216, th: 134, sh: 42, ua: 62, fa: 92, kb: 1 }, floorY: 9, hl: ['obliques', 'abs'] },
Air_Bike: { a: { hip: [0, 0], t: -112, handT: [13, -2], eb: 1, th: 150, sh: 80, l2: { th: 98, sh: 96 } }, b: { hip: [0, 0], t: -112, handT: [13, -2], eb: 1, th: 98, sh: 96, l2: { th: 150, sh: 80 } }, floorY: 12, hl: ['abs', 'obliques'] },
Cable_Crunch: { hold: 'rope', a: { hip: [0, 0], t: 152, th: 0, sh: -90, handT: [12, 3], eb: 1 }, b: { hip: [-4, 0], t: 92, th: 4, sh: -90, handT: [12, 3], eb: 1 }, props: [{ k: 'cable', from: 'hand', to: [44, -86] }] },
Plank: { a: Object.assign(floorPlank(-30, -129), { ua: 0, fa: 90 }), b: Object.assign(floorPlank(-33, -129), { ua: 0, fa: 90 }), floorY: 1, hl2: ['obliques', 'frontdelt'] },

/* QUADRÍCEPS */
Barbell_Full_Squat: { a: ST({ foot: [0, 82], ua: -55, fa: 98 }), b: ST({ hip: [-24, 44], t: 142, foot: [0, 82], ua: -93, fa: 60 }), props: [{ k: 'barAt', at: 'shoulder', off: [-3, -6], layer: 'front' }], hl2: ['glutes'] },
Front_Barbell_Squat: { hold: 'bb', a: ST({ foot: [0, 82], handT: [-2, 11], eb: 1 }), b: ST({ hip: [-20, 44], t: 158, foot: [0, 82], handT: [-2, 11], eb: 1 }), hl2: ['glutes'] },
Leg_Press: { a: { hip: [0, 0], t: -128, foot: [25, -19], kb: 1, ft: -135, hand: [6, 8], eb: 1 }, b: { hip: [0, 0], t: -124, foot: [54, -52], kb: 1, ft: -135, hand: [6, 8], eb: 1 }, props: [backPad(-.05, 1.1), { k: 'box', x1: -16, x2: 14, y: 12 }, { k: 'legpress', r0: [10, 12], r1: [80, -60] }, { k: 'platform', at: 'ankle', ang: 135, w: 44, h: 34 }], floorY: 26, yaw: 1.25, hl2: ['glutes'] },
Hack_Squat: { a: ST({ t: 168, foot: [8, 82], handT: [-4, 14] }), b: ST({ hip: [-16, 44], t: 160, foot: [8, 82], handT: [-4, 14] }), props: [backPad(.0, 1.1, false), { k: 'hack', r0: [-42, 86], r1: [-6, -62], plat: [10, 86.5] }], floorY: 88, hl2: ['glutes'] },
Dumbbell_Lunges: { hold: 'db', a: { hip: [-4, 7], t: 180, ua: 2, fa: 2, foot: [28, 82], kb: 1, l2: { foot: [-38, 82], kb: 1 } }, b: { hip: [-5, 33], t: 180, ua: 2, fa: 2, foot: [28, 82], kb: 1, l2: { foot: [-38, 82], kb: 1 } }, hl2: ['glutes'] },
Leg_Extensions: { a: SEAT({ t: 186, sh: -6, ft: 80, ua: -14, fa: 30 }), b: SEAT({ t: 190, sh: 88, ft: 160, ua: -16, fa: 26 }), props: [seat(-14, 40), backPad(.05, .8), { k: 'roll', at: 'ankle', off: [3, -2] }] },

/* POSTERIOR */
Romanian_Deadlift: { hold: 'bb', a: ST({ foot: [2, 82], ua: 11, fa: 13 }), b: ST({ hip: [-20, -3], t: 98, foot: [2, 82], ua: 4, fa: 6 }), hl2: ['glutes', 'lowback'] },
Lying_Leg_Curls: { a: { hip: [0, 0], t: 90, th: -90, sh: -92, hand: [50, 22], eb: -1 }, b: { hip: [0, 0], t: 90, th: -90, sh: -198, hand: [50, 22], eb: -1 }, props: [{ k: 'box', x1: -40, x2: 46, y: 8.5, legs: [-30, 36] }, { k: 'roll', at: 'ankle', off: [0, -8.5], r: 4.2 }], floorY: 44, hl2: ['calves'] },
Seated_Leg_Curl: { a: SEAT({ t: 186, sh: 86, ft: 166, ua: -14, fa: 30 }), b: SEAT({ t: 182, sh: -14, ft: 70, ua: -14, fa: 30 }), props: [seat(-14, 40), backPad(.05, .8), { k: 'roll', at: 'ankle', off: [0, 6] }, { k: 'roll', at: 'knee', off: [-8, -10], r: 6 }] },
'Stiff-Legged_Dumbbell_Deadlift': { hold: 'db', a: ST({ foot: [2, 82] }), b: ST({ hip: [-18, -3], t: 95, foot: [2, 82], kb: .3 }), hl2: ['glutes', 'lowback'] },
Glute_Ham_Raise: { a: { hip: [0, 0], t: 180, th: 0, sh: -90, handT: [-12, 12], eb: -1 }, b: { hip: [32, 15], t: 130, th: -50, sh: -90, handT: [-12, 12], eb: -1 }, props: [{ k: 'box', x1: -46, x2: 7, y: 46.5, legs: [-38, 0] }, { k: 'roll', at: 'ankle', off: [0, -8.5], r: 4.2 }], floorY: 66, hl2: ['glutes'] },

/* GLÚTEOS */
Barbell_Hip_Thrust: { a: { hip: [-7, 32], t: -130, foot: [34, 42], kb: 1, hand: [-6, 20], eb: 1 }, b: { hip: [5, 0], t: -90, foot: [34, 42], kb: 1, hand: [6, -12], eb: 1 }, props: [{ k: 'box', x1: -80, x2: -42, y: 10, h: 10 }, { k: 'barAt', at: 'hip', off: [0, -13], pole: 'up' }], floorY: 46, hl2: ['hams'] },
Barbell_Glute_Bridge: { a: { hip: [5, 0], t: -90, foot: [36, 7], kb: 1, hand: [6, -12], eb: 1 }, b: { hip: [2, -17], t: -70, foot: [36, 7], kb: 1, hand: [3, -29], eb: 1 }, props: [{ k: 'barAt', at: 'hip', off: [0, -13], pole: 'up' }], floorY: 11, hl2: ['hams'] },
Split_Squat_with_Dumbbells: { hold: 'db', a: { hip: [-6, 8], t: 176, ua: 2, fa: 2, foot: [22, 82], kb: 1, l2: { foot: [-46, 52], kb: 1, ft: 0 } }, b: { hip: [-8, 34], t: 168, ua: 2, fa: 2, foot: [22, 82], kb: 1, l2: { foot: [-46, 52], kb: 1, ft: 0 } }, props: [{ k: 'box', x1: -64, x2: -38, y: 58 }], hl2: ['quads'] },
'One-Legged_Cable_Kickback': { a: ST({ t: 165, ua: 60, fa: 75, th: 8, sh: 0, l2: { th: 0, sh: 0 } }), b: ST({ t: 165, ua: 60, fa: 75, th: -48, sh: -54, l2: { th: 0, sh: 0 } }), props: [{ k: 'cable', from: 'ankle', to: [40, 82] }], hl2: ['hams'] },
Glute_Kickback: { a: { hip: [0, 0], t: 102.7, ua: 0, fa: 0, th: 0, sh: -90, ft: -96, l2: { th: 0, sh: -90, ft: -96 } }, b: { hip: [0, 0], t: 102.7, ua: 0, fa: 0, th: -100, sh: -182, ft: -92, l2: { th: 0, sh: -90, ft: -96 } }, floorY: 47, hl2: ['hams'] },

/* PANTURRILHA */
Standing_Calf_Raises: { a: ST({ hip: [0, 0], ft: 102, handT: [-2, 14] }), b: ST({ hip: [2.8, -10.6], ft: 52, handT: [-2, 14] }), props: [{ k: 'box', x1: 4, x2: 22, y: 85, h: 6, legs: [] }, { k: 'roll', at: 'shoulder', off: [0, -6] }], floorY: 92 },
Seated_Calf_Raise: { a: SEAT({ ft: 102 }), b: SEAT({ th: 80, sh: -4, ft: 52 }), props: [seat(), { k: 'roll', at: 'knee', off: [-4, -9], r: 6 }], hl: ['calves'] },
Calf_Press_On_The_Leg_Press_Machine: { a: { hip: [0, 0], t: -125, foot: [56, -54], kb: 1, ft: -118, hand: [6, 8], eb: 1 }, b: { hip: [0, 0], t: -125, foot: [56, -54], kb: 1, ft: -162, hand: [6, 8], eb: 1 }, props: [backPad(-.05, 1.1), { k: 'box', x1: -16, x2: 14, y: 12 }, { k: 'legpress', r0: [10, 12], r1: [80, -60], at: 'toe' }, { k: 'platform', at: 'toe', ang: 135, w: 44, h: 34 }], floorY: 26, yaw: 1.25 },
Donkey_Calf_Raises: { a: ST({ t: 96, hip: [0, 0], ft: 102, foot: [0, 82], kb: -.2, ua: 40, fa: 50 }), b: ST({ t: 96, hip: [2.8, -10.6], ft: 52, foot: [2.8, 71.4], kb: -.2, ua: 40, fa: 50 }), props: [{ k: 'box', x1: 70, x2: 92, y: 30 }], floorY: 86 },

/* TRAPÉZIO */
Barbell_Shrug: { view: 'back', hold: 'bb', a: { hip: [0, 0], ua: 4, fa: 2, shr: 0 }, b: { hip: [0, 0], ua: 4, fa: 2, shr: -8 }, hl: ['traps'] },
Dumbbell_Shrug: { view: 'back', hold: 'db', a: { hip: [0, 0], ua: 2, fa: 0, shr: 0 }, b: { hip: [0, 0], ua: 2, fa: 0, shr: -8 }, hl: ['traps'] },
Upright_Barbell_Row: { hold: 'bb', a: ST({ ua: 4, fa: 6 }), b: ST({ handT: [-8, 13], eb: -1 }), hl2: ['delt'] },
Reverse_Flyes: { view: 'back', hold: 'db', a: { hip: [0, 0], tScale: .72, ua: 6, fa: 4 }, b: { hip: [0, 0], tScale: .72, ua: 86, fa: 82 }, hl: ['rhomboids', 'traps'], hl2: ['reardelt'] },

/* LOMBAR */
Hyperextensions_Back_Extensions: { a: { hip: [0, 0], t: 28, th: -45, sh: -45, handT: [-14, 9], eb: -1 }, b: { hip: [0, 0], t: 132, th: -45, sh: -45, handT: [-14, 9], eb: -1 }, props: [{ k: 'box', x1: -6, x2: 12, y: 13, legs: [4] }, { k: 'roll', at: 'ankle', off: [-3, -8] }], hl2: ['glutes', 'hams'] },
Good_Morning: { a: ST({ foot: [2, 82], ua: -55, fa: 98 }), b: ST({ hip: [-18, -3], t: 100, foot: [2, 82], ua: -135, fa: 18 }), props: [{ k: 'barAt', at: 'shoulder', off: [-3, -6], layer: 'front' }], hl2: ['hams', 'glutes'] },
Barbell_Deadlift: { hold: 'bb', a: ST({ hip: [-20, 30], t: 120, foot: [2, 82] }), b: ST({ foot: [2, 82] }), floorY: 86, hl2: ['glutes', 'hams', 'traps'] },
Superman: { a: { hip: [0, 0], t: 90, th: -90, sh: -90, ft: -100, ua: 90, fa: 90 }, b: { hip: [0, 0], t: 104, th: -100, sh: -100, ft: -108, ua: 108, fa: 108 }, hl2: ['glutes'] },
};
delete P.Barbell_Bench_Press_medium;
// pegada de cada exercício (orientação da palma): sup = supinada, pro = pronada, neu = neutra, lat = elevação lateral, flat = mão espalmada no apoio
const GRIP = {"Barbell_Bench_Press_-_Medium_Grip": "pro", "Incline_Dumbbell_Press": "pro", "Decline_Dumbbell_Bench_Press": "pro", "Dumbbell_Flyes": "neu", "Low_Cable_Crossover": "neu", "Dips_-_Chest_Version": "neu", "Pushups": "flat", "Wide-Grip_Lat_Pulldown": "pro", "Pullups": "pro", "Bent_Over_Barbell_Row": "pro", "Seated_Cable_Rows": "neu", "One-Arm_Dumbbell_Row": "neu", "Straight-Arm_Pulldown": "pro", "Standing_Military_Press": "pro", "Arnold_Dumbbell_Press": ["sup", "pro"], "Side_Lateral_Raise": "lat", "Front_Dumbbell_Raise": "pro", "Seated_Bent-Over_Rear_Delt_Raise": "lat", "Face_Pull": "neu", "Barbell_Curl": "sup", "Incline_Dumbbell_Curl": "sup", "Preacher_Curl": "sup", "Concentration_Curls": "sup", "Hammer_Curls": "neu", "Wide-Grip_Standing_Barbell_Curl": "sup", "Cable_Hammer_Curls_-_Rope_Attachment": "neu", "Close-Grip_Barbell_Bench_Press": "pro", "Lying_Triceps_Press": "pro", "Cable_Rope_Overhead_Triceps_Extension": "neu", "Triceps_Pushdown": "pro", "Triceps_Pushdown_-_Rope_Attachment": "neu", "Tricep_Dumbbell_Kickback": "neu", "Bench_Dips": "flat", "Seated_Palm-Up_Barbell_Wrist_Curl": "sup", "Palms-Down_Wrist_Curl_Over_A_Bench": "pro", "Reverse_Barbell_Curl": "pro", "Farmers_Walk": "neu", "Crunches": "relax", "Hanging_Leg_Raise": "pro", "Flat_Bench_Lying_Leg_Raise": "pro", "Russian_Twist": "neu", "Air_Bike": "relax", "Cable_Crunch": "neu", "Plank": "fist", "Barbell_Full_Squat": "pro", "Front_Barbell_Squat": "sup", "Leg_Press": "neu", "Hack_Squat": "pro", "Dumbbell_Lunges": "neu", "Leg_Extensions": "neu", "Romanian_Deadlift": "pro", "Lying_Leg_Curls": "neu", "Seated_Leg_Curl": "neu", "Stiff-Legged_Dumbbell_Deadlift": "pro", "Glute_Ham_Raise": "relax", "Barbell_Hip_Thrust": "pro", "Barbell_Glute_Bridge": "pro", "Split_Squat_with_Dumbbells": "neu", "One-Legged_Cable_Kickback": "pro", "Glute_Kickback": "flat", "Standing_Calf_Raises": "pro", "Seated_Calf_Raise": "neu", "Calf_Press_On_The_Leg_Press_Machine": "neu", "Donkey_Calf_Raises": "flat", "Barbell_Shrug": "pro", "Dumbbell_Shrug": "neu", "Upright_Barbell_Row": "pro", "Reverse_Flyes": "lat", "Hyperextensions_Back_Extensions": "relax", "Good_Morning": "pro", "Barbell_Deadlift": "pro", "Superman": "flat"};
const FLATDIR = {"Pushups": "head", "Glute_Kickback": "head", "Donkey_Calf_Raises": "head", "Superman": "head", "Bench_Dips": "fwd"};
for (const k in GRIP) if (P[k]) { P[k].grip = GRIP[k]; if (FLATDIR[k]) P[k].flatDir = FLATDIR[k]; }
window.POSES = P;
})();
