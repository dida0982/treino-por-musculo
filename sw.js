/* Treino por músculo: funciona sem internet.
   Na primeira visita baixa todos os arquivos do app (uma vez só) e depois abre direto do aparelho. */
const VERSION = '8ae7d2af1e';
const CACHE = 'treino-' + VERSION;
const FILES = ["./", "./fig.js", "./fonts/archivo-latin-400-normal.woff2", "./fonts/archivo-latin-500-normal.woff2", "./fonts/archivo-latin-600-normal.woff2", "./fonts/archivo-latin-700-normal.woff2", "./fonts/barlow-condensed-latin-600-normal.woff2", "./fonts/barlow-condensed-latin-700-normal.woff2", "./fonts/barlow-condensed-latin-800-normal.woff2", "./icons/icon-180.png", "./icons/icon-192.png", "./icons/icon-512.png", "./img/Air_Bike_0.jpg", "./img/Air_Bike_1.jpg", "./img/Arnold_Dumbbell_Press_0.jpg", "./img/Arnold_Dumbbell_Press_1.jpg", "./img/Barbell_Bench_Press_-_Medium_Grip_0.jpg", "./img/Barbell_Bench_Press_-_Medium_Grip_1.jpg", "./img/Barbell_Curl_0.jpg", "./img/Barbell_Curl_1.jpg", "./img/Barbell_Deadlift_0.jpg", "./img/Barbell_Deadlift_1.jpg", "./img/Barbell_Full_Squat_0.jpg", "./img/Barbell_Full_Squat_1.jpg", "./img/Barbell_Glute_Bridge_0.jpg", "./img/Barbell_Glute_Bridge_1.jpg", "./img/Barbell_Hip_Thrust_0.jpg", "./img/Barbell_Hip_Thrust_1.jpg", "./img/Barbell_Shrug_0.jpg", "./img/Barbell_Shrug_1.jpg", "./img/Bench_Dips_0.jpg", "./img/Bench_Dips_1.jpg", "./img/Bent_Over_Barbell_Row_0.jpg", "./img/Bent_Over_Barbell_Row_1.jpg", "./img/Cable_Crunch_0.jpg", "./img/Cable_Crunch_1.jpg", "./img/Cable_Hammer_Curls_-_Rope_Attachment_0.jpg", "./img/Cable_Hammer_Curls_-_Rope_Attachment_1.jpg", "./img/Cable_Rope_Overhead_Triceps_Extension_0.jpg", "./img/Cable_Rope_Overhead_Triceps_Extension_1.jpg", "./img/Calf_Press_On_The_Leg_Press_Machine_0.jpg", "./img/Calf_Press_On_The_Leg_Press_Machine_1.jpg", "./img/Close-Grip_Barbell_Bench_Press_0.jpg", "./img/Close-Grip_Barbell_Bench_Press_1.jpg", "./img/Concentration_Curls_0.jpg", "./img/Concentration_Curls_1.jpg", "./img/Crunches_0.jpg", "./img/Crunches_1.jpg", "./img/Decline_Dumbbell_Bench_Press_0.jpg", "./img/Decline_Dumbbell_Bench_Press_1.jpg", "./img/Dips_-_Chest_Version_0.jpg", "./img/Dips_-_Chest_Version_1.jpg", "./img/Donkey_Calf_Raises_0.jpg", "./img/Donkey_Calf_Raises_1.jpg", "./img/Dumbbell_Flyes_0.jpg", "./img/Dumbbell_Flyes_1.jpg", "./img/Dumbbell_Lunges_0.jpg", "./img/Dumbbell_Lunges_1.jpg", "./img/Dumbbell_Shrug_0.jpg", "./img/Dumbbell_Shrug_1.jpg", "./img/Face_Pull_0.jpg", "./img/Face_Pull_1.jpg", "./img/Farmers_Walk_0.jpg", "./img/Farmers_Walk_1.jpg", "./img/Flat_Bench_Lying_Leg_Raise_0.jpg", "./img/Flat_Bench_Lying_Leg_Raise_1.jpg", "./img/Front_Barbell_Squat_0.jpg", "./img/Front_Barbell_Squat_1.jpg", "./img/Front_Dumbbell_Raise_0.jpg", "./img/Front_Dumbbell_Raise_1.jpg", "./img/Glute_Ham_Raise_0.jpg", "./img/Glute_Ham_Raise_1.jpg", "./img/Glute_Kickback_0.jpg", "./img/Glute_Kickback_1.jpg", "./img/Good_Morning_0.jpg", "./img/Good_Morning_1.jpg", "./img/Hack_Squat_0.jpg", "./img/Hack_Squat_1.jpg", "./img/Hammer_Curls_0.jpg", "./img/Hammer_Curls_1.jpg", "./img/Hanging_Leg_Raise_0.jpg", "./img/Hanging_Leg_Raise_1.jpg", "./img/Hyperextensions_Back_Extensions_0.jpg", "./img/Hyperextensions_Back_Extensions_1.jpg", "./img/Incline_Dumbbell_Curl_0.jpg", "./img/Incline_Dumbbell_Curl_1.jpg", "./img/Incline_Dumbbell_Press_0.jpg", "./img/Incline_Dumbbell_Press_1.jpg", "./img/Leg_Extensions_0.jpg", "./img/Leg_Extensions_1.jpg", "./img/Leg_Press_0.jpg", "./img/Leg_Press_1.jpg", "./img/Low_Cable_Crossover_0.jpg", "./img/Low_Cable_Crossover_1.jpg", "./img/Lying_Leg_Curls_0.jpg", "./img/Lying_Leg_Curls_1.jpg", "./img/Lying_Triceps_Press_0.jpg", "./img/Lying_Triceps_Press_1.jpg", "./img/One-Arm_Dumbbell_Row_0.jpg", "./img/One-Arm_Dumbbell_Row_1.jpg", "./img/One-Legged_Cable_Kickback_0.jpg", "./img/One-Legged_Cable_Kickback_1.jpg", "./img/Palms-Down_Wrist_Curl_Over_A_Bench_0.jpg", "./img/Palms-Down_Wrist_Curl_Over_A_Bench_1.jpg", "./img/Plank_0.jpg", "./img/Plank_1.jpg", "./img/Preacher_Curl_0.jpg", "./img/Preacher_Curl_1.jpg", "./img/Pullups_0.jpg", "./img/Pullups_1.jpg", "./img/Pushups_0.jpg", "./img/Pushups_1.jpg", "./img/Reverse_Barbell_Curl_0.jpg", "./img/Reverse_Barbell_Curl_1.jpg", "./img/Reverse_Flyes_0.jpg", "./img/Reverse_Flyes_1.jpg", "./img/Romanian_Deadlift_0.jpg", "./img/Romanian_Deadlift_1.jpg", "./img/Russian_Twist_0.jpg", "./img/Russian_Twist_1.jpg", "./img/Seated_Bent-Over_Rear_Delt_Raise_0.jpg", "./img/Seated_Bent-Over_Rear_Delt_Raise_1.jpg", "./img/Seated_Cable_Rows_0.jpg", "./img/Seated_Cable_Rows_1.jpg", "./img/Seated_Calf_Raise_0.jpg", "./img/Seated_Calf_Raise_1.jpg", "./img/Seated_Leg_Curl_0.jpg", "./img/Seated_Leg_Curl_1.jpg", "./img/Seated_Palm-Up_Barbell_Wrist_Curl_0.jpg", "./img/Seated_Palm-Up_Barbell_Wrist_Curl_1.jpg", "./img/Side_Lateral_Raise_0.jpg", "./img/Side_Lateral_Raise_1.jpg", "./img/Split_Squat_with_Dumbbells_0.jpg", "./img/Split_Squat_with_Dumbbells_1.jpg", "./img/Standing_Calf_Raises_0.jpg", "./img/Standing_Calf_Raises_1.jpg", "./img/Standing_Military_Press_0.jpg", "./img/Standing_Military_Press_1.jpg", "./img/Stiff-Legged_Dumbbell_Deadlift_0.jpg", "./img/Stiff-Legged_Dumbbell_Deadlift_1.jpg", "./img/Straight-Arm_Pulldown_0.jpg", "./img/Straight-Arm_Pulldown_1.jpg", "./img/Superman_0.jpg", "./img/Superman_1.jpg", "./img/Tricep_Dumbbell_Kickback_0.jpg", "./img/Tricep_Dumbbell_Kickback_1.jpg", "./img/Triceps_Pushdown_-_Rope_Attachment_0.jpg", "./img/Triceps_Pushdown_-_Rope_Attachment_1.jpg", "./img/Triceps_Pushdown_0.jpg", "./img/Triceps_Pushdown_1.jpg", "./img/Upright_Barbell_Row_0.jpg", "./img/Upright_Barbell_Row_1.jpg", "./img/Wide-Grip_Lat_Pulldown_0.jpg", "./img/Wide-Grip_Lat_Pulldown_1.jpg", "./img/Wide-Grip_Standing_Barbell_Curl_0.jpg", "./img/Wide-Grip_Standing_Barbell_Curl_1.jpg", "./img/along/abdomen.jpg", "./img/along/adutores.jpg", "./img/along/antebraco.jpg", "./img/along/biceps.jpg", "./img/along/capa.jpg", "./img/along/costas.jpg", "./img/along/gluteos.jpg", "./img/along/lombar.jpg", "./img/along/ombros.jpg", "./img/along/panturrilha.jpg", "./img/along/peito.jpg", "./img/along/posterior.jpg", "./img/along/quadriceps.jpg", "./img/along/trapezio.jpg", "./img/along/triceps.jpg", "./index.html", "./lib/PDFJS-LICENSE.txt", "./lib/pdf.min.js", "./lib/pdf.worker.min.js", "./manifest.webmanifest", "./muscles.js", "./poses.js"];
const canal = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('offline') : null;

self.addEventListener('install', ev => {
  ev.waitUntil((async () => {
    const c = await caches.open(CACHE);
    let n = 0;
    // em pequenos grupos, para não pesar o celular nem a conexão
    for (let i = 0; i < FILES.length; i += 6) {
      await Promise.all(FILES.slice(i, i + 6).map(async f => {
        try { const r = await fetch(f, { cache: 'reload' }); if (r.ok) await c.put(f, r); } catch (e) {}
        n++; canal && canal.postMessage({ tipo: 'progresso', n, total: FILES.length });
      }));
    }
    canal && canal.postMessage({ tipo: 'pronto', versao: VERSION });
    self.skipWaiting();
  })());
});

self.addEventListener('activate', ev => {
  ev.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('treino-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', ev => {
  if (ev.data === 'status') caches.open(CACHE).then(c => c.keys()).then(k => ev.source && ev.source.postMessage({ tipo: 'status', n: k.length, total: FILES.length, versao: VERSION }));
});

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  ev.respondWith((async () => {
    const c = await caches.open(CACHE);
    // página: tenta a versão nova se houver internet, senão abre a salva
    if (req.mode === 'navigate') {
      try { const r = await fetch(req); if (r.ok) c.put('./index.html', r.clone()); return r; }
      catch (e) { return (await c.match('./index.html')) || Response.error(); }
    }
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }
    catch (e) { return Response.error(); }
  })());
});
