// Kavriva çarşı sahnesi. Derleme: kaynak/DERLE.txt
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, HemisphereLight, DirectionalLight, PointLight, Mesh, Group,
  BoxGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, CapsuleGeometry, IcosahedronGeometry,
  MeshLambertMaterial, MeshBasicMaterial, ShadowMaterial, SpriteMaterial, Sprite, CanvasTexture, SRGBColorSpace,
  AdditiveBlending, PCFSoftShadowMap, DoubleSide, RepeatWrapping, MathUtils,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { lerp, clamp, smoothstep } = MathUtils;
const FONT = '"Schibsted Grotesk", "Segoe UI", sans-serif';

export function sahneKur(tuval, secenek) {
  const { sakin } = secenek;
  const r = new WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const sahne = new Scene(), kamera = new PerspectiveCamera(28, 1, 0.5, 140);
  const GUN = new Color('#f2efe8'), GECE = new Color('#10131d');
  sahne.background = GUN.clone();

  // ---------- yardımcılar ----------
  const kayit = new Map(); // aynı renk tek malzeme: çizim sayısı azalır
  const mat = (c, o) => { if (o) return new MeshLambertMaterial({ color: c, ...o }); if (!kayit.has(c)) kayit.set(c, new MeshLambertMaterial({ color: c })); return kayit.get(c); };
  const kutuG = new BoxGeometry(1, 1, 1), duzG = new PlaneGeometry(1, 1);
  const ekle = (g, m, x, y, z, sx = 1, sy = 1, sz = 1, ana = sahne, golge = true) => {
    const o = new Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz);
    o.castShadow = golge; o.receiveShadow = golge; ana.add(o); return o;
  };
  const kutu = (m, x, y, z, sx, sy, sz, ana, golge) => ekle(kutuG, m, x, y, z, sx, sy, sz, ana, golge);
  const doku = (w, h, ciz) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); ciz(x, w, h);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.ciz = (f) => { f(x, w, h); t.needsUpdate = true; }; return t;
  };
  let tohum = 7; const rast = () => ((tohum = (tohum * 16807) % 2147483647) / 2147483647);

  const geceMat = []; // { m, gun, gece } : geceleri renk değiştiren düz malzemeler
  const isikli = (gun, gece, o = {}) => { const m = new MeshBasicMaterial({ color: gun, ...o }); geceMat.push({ m, gun: new Color(gun), gece: new Color(gece) }); return m; };
  const CERCEVE = mat('#f7f3ea'), KOYU = mat('#2a2622'), TAS = mat('#d9d3c6');
  const camYanik = isikli('#8fb0b8', '#ffd58a'), camSonuk = isikli('#86a6ae', '#232a3a');

  const hale = doku(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,205,120,1)'); g.addColorStop(.35, 'rgba(255,180,80,.42)'); g.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const haleler = [];
  const haleKoy = (x, y, z, sx, sy, guc, yatik, ana = sahne) => {
    const m = new MeshBasicMaterial({ map: hale, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
    const o = new Mesh(duzG, m); o.position.set(x, y, z); o.scale.set(sx, sy, 1); if (yatik) o.rotation.x = -Math.PI / 2; o.renderOrder = 5; ana.add(o);
    const k = { m, guc }; haleler.push(k); return k;
  };

  // ---------- zemin ----------
  kutu(mat('#cfc7b6'), 0, -.5, 1.2, 28, 1, 14.6);
  kutu(mat('#e4ddcf'), 0, .06, 1.7, 28, .12, 3.4);
  kutu(mat('#77736d'), 0, .01, 5.6, 28, .04, 4.4);
  for (let x = -13; x < 14; x += 1.0) kutu(mat('#d2cabb'), x, .125, 1.7, .03, .01, 3.4, sahne, false);
  for (let x = -12.5; x < 13; x += 2.4) kutu(mat('#f3ede1'), x, .04, 5.6, 1.1, .02, .1, sahne, false);
  for (let i = 0; i < 6; i++) kutu(mat('#f3ede1'), 1.0 + i * .55 - 1.3, .042, 5.6, .3, .02, 3.6, sahne, false);
  const taban = new Mesh(new PlaneGeometry(160, 160), new ShadowMaterial({ opacity: .16 })); taban.rotation.x = -Math.PI / 2; taban.position.y = -1; taban.receiveShadow = true; sahne.add(taban);

  // ---------- tabela ve vitrin çizimleri ----------
  const tabelaCiz = (ad, zemin, yazi) => (x, w, h) => {
    x.fillStyle = zemin; x.fillRect(0, 0, w, h); x.fillStyle = yazi; x.textAlign = 'center'; x.textBaseline = 'middle';
    let b = h * .68; do { x.font = `800 ${b}px ${FONT}`; b -= 2; } while (x.measureText(ad).width > w * .9 && b > 14);
    x.fillText(ad, w / 2, h * .54);
  };
  const vitrinCiz = (tur, duvar) => (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff3d2'); g.addColorStop(1, duvar); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const raf = (y) => { x.fillStyle = '#8a6238'; x.fillRect(0, y, w, 9); };
    const R = ['#d8452e', '#f0b429', '#3b7d4f', '#e8772e', '#7c3f58', '#2f6f8f'];
    if (tur === 'manav') for (let k = 0; k < 3; k++) { const y = 95 + k * 72; for (let i = 0; i < 18; i++) { x.fillStyle = R[(Math.floor(i / 5) + k) % 4]; x.beginPath(); x.arc(14 + i * 22, y - 12 - (i % 2) * 7, 14, 0, 7); x.fill(); } raf(y); }
    else if (tur === 'cicek') for (let i = 0; i < 26; i++) { const a = (i * 47) % w, b = 70 + ((i * 61) % 130); x.strokeStyle = '#3b7d4f'; x.lineWidth = 4; x.beginPath(); x.moveTo(a, h); x.lineTo(a, b); x.stroke(); x.fillStyle = ['#e2587a', '#f6c3cf', '#f0b429', '#ffffff', '#c8365a'][i % 5]; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(a + Math.cos(k * 1.26) * 10, b + Math.sin(k * 1.26) * 10, 9, 0, 7); x.fill(); } }
    else if (tur === 'berber') for (let i = 0; i < 2; i++) { x.fillStyle = '#b9d4d6'; x.beginPath(); x.roundRect(40 + i * 180, 30, 110, 130, 55); x.fill(); x.fillStyle = '#a3281e'; x.beginPath(); x.roundRect(55 + i * 180, 165, 80, 60, 12); x.fill(); x.fillStyle = '#333'; x.fillRect(88 + i * 180, 222, 14, 40); }
    else if (tur === 'kahve') { for (let k = 0; k < 2; k++) { const y = 90 + k * 66; for (let i = 0; i < 9; i++) { x.fillStyle = ['#fff', '#d8452e', '#2f6f8f'][(i + k) % 3]; x.beginPath(); x.roundRect(14 + i * 42, y - 28, 26, 28, 5); x.fill(); } raf(y); } x.fillStyle = '#5a3a22'; x.fillRect(0, 205, w, 60); }
    else { for (let i = 0; i < 4; i++) { x.fillStyle = ['#d8452e', '#2f6f8f', '#f3ede1', '#3b7d4f'][i]; const a = 50 + i * 90; x.beginPath(); x.moveTo(a - 12, 60); x.lineTo(a + 12, 60); x.lineTo(a + 32, 215); x.lineTo(a - 32, 215); x.fill(); x.fillStyle = '#8a6238'; x.fillRect(a - 2, 36, 4, 24); } x.fillStyle = '#8a6238'; x.fillRect(0, 34, w, 6); }
  };
  const tenteDoku = (a, b) => doku(256, 32, (x) => { for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * 25.6, 0, 26, 32); } });

  // ---------- bina ----------
  const tabelaMat = [];
  function bina({ x, w, kat, renk, ad, tur, tente, cumba, cati, tabela }) {
    const G = new Group(); G.position.x = x; sahne.add(G);
    const Z = 3.1, K = 2.05, H = Z + kat * K, duvar = mat(renk, {});
    kutu(duvar, 0, H / 2, -2.5, w, H, 5, G);
    kutu(CERCEVE, 0, Z + .05, .04, w + .06, .14, .22, G);
    kutu(CERCEVE, 0, H + .02, -2.46, w + .3, .2, 5.3, G);
    if (cati) { const c = ekle(new ConeGeometry(.7071, 1, 4, 1), mat('#b9532f'), 0, H + .85, -2.5, w + .3, 1.5, 5.3, G); c.geometry.rotateY(Math.PI / 4); }
    else { kutu(duvar, 0, H + .35, -.1, w, .5, .2, G); kutu(TAS, w * .25, H + .6, -2.6, .7, 1.0, .7, G); }
    // üst pencereler
    for (let k = 0; k < kat; k++) {
      const y = Z + k * K + 1.06, n = 3;
      for (let i = 0; i < n; i++) {
        const px = (i - 1) * (w / 3.25), orta = cumba && i === 1, z = orta ? .72 : .03;
        kutu(CERCEVE, px, y, z, .86, 1.3, .1, G); ekle(duzG, rast() > .42 ? camYanik : camSonuk, px, y, z + .06, .64, 1.08, 1, G, false);
        kutu(CERCEVE, px, y, z + .07, .05, 1.08, .02, G, false); kutu(CERCEVE, px, y - .72, z + .07, 1.0, .09, .22, G);
        if (!orta && rast() > .62) { kutu(mat('#a3502f'), px, y - .56, z + .22, .74, .18, .2, G); for (let q = 0; q < 4; q++) ekle(topG, mat(['#d8452e', '#e2587a', '#f0b429', '#3b7d4f'][q]), px - .27 + q * .18, y - .4, z + .24, .11, .11, .11, G); }
      }
      if (cumba) kutu(duvar, 0, y, .35, 1.36, K - .05, .7, G);
    }
    if (cumba) { kutu(CERCEVE, 0, Z + .06, .38, 1.5, .12, .82, G); kutu(CERCEVE, 0, H - .05, .38, 1.5, .12, .82, G); }
    // dükkân önü
    const vw = w - 1.75, vx = -.5;
    kutu(KOYU, 0, 1.25, .02, w - .5, 2.3, .12, G);
    const vm = isikli('#d9d2c2', '#fff0cf', { map: doku(384, 256, vitrinCiz(tur, '#e9c98e')) });
    ekle(duzG, vm, vx, 1.35, .1, vw, 1.75, 1, G, false);
    kutu(CERCEVE, vx, .42, .12, vw + .1, .1, .1, G); kutu(CERCEVE, vx, 1.35, .11, .05, 1.75, .04, G, false);
    const dx = w / 2 - .78; kutu(mat(tabela[0]), dx, 1.17, .1, .86, 2.1, .08, G); ekle(duzG, camYanik, dx, 1.45, .15, .6, 1.2, 1, G, false); ekle(topG, mat('#e9c25e'), dx - .33, 1.0, .18, .05, .05, .05, G);
    const tb = isikli('#ffffff', '#fff4dc', { map: doku(1024, 128, tabelaCiz(ad, tabela[0], tabela[1])) }); tabelaMat.push([tb.map, ad, tabela]);
    kutu(KOYU, 0, 2.77, .14, w - .46, .56, .2, G); const tbl = ekle(duzG, tb, 0, 2.77, .25, w - .54, .48, 1, G, false);
    let tn = null;
    if (tente) { tn = new Group(); tn.position.set(0, 2.44, .16); G.add(tn); const m = mat('#fff', { map: tenteDoku(tente[0], tente[1]), side: DoubleSide }); const e = kutu(m, 0, -.2, .58, w - .5, .04, 1.24, tn); e.rotation.x = .33; kutu(m, 0, -.5, 1.16, w - .5, .24, .03, tn); }
    return { G, duvar, vm, tb, tbl, tn, w, H, hv: haleKoy(x, .14, 1.5, w * 1.5, 4.6, .34, true), hc: haleKoy(x, 1.5, .5, w * 1.35, 4, .3) };
  }
  const topG = new SphereGeometry(1, 14, 10);

  bina({ x: -9.3, w: 4.3, kat: 2, renk: '#d98b5f', ad: 'MANAV', tur: 'manav', tente: ['#3b7d4f', '#f7f3ea'], cati: true, tabela: ['#2c5e3c', '#fff6df'] });
  bina({ x: -4.8, w: 4.5, kat: 3, renk: '#7fa6a3', ad: 'KAHVE', tur: 'kahve', cumba: true, tente: null, tabela: ['#5a2f1f', '#ffe9c2'] });
  const biz = bina({ x: 0, w: 4.9, kat: 2, renk: '#cbc6bc', ad: 'SİZİN İŞLETMENİZ', tur: 'elbise', tente: ['#0e0d0b', '#e6b85c'], tabela: ['#0e0d0b', '#f3ede1'] });
  bina({ x: 4.8, w: 4.5, kat: 3, renk: '#e3b5a4', ad: 'ÇİÇEKÇİ', tur: 'cicek', cumba: true, cati: true, tente: ['#c8365a', '#fff3ef'], tabela: ['#8c2742', '#fff0ee'] });
  bina({ x: 9.3, w: 4.3, kat: 2, renk: '#e8c36a', ad: 'BERBER', tur: 'berber', tente: ['#2f5f8f', '#f7f3ea'], tabela: ['#1f4266', '#fff6df'] });
  // arka sıra (telefonda gizli: başlığın arkasına taşmasın)
  const arka = new Group(); sahne.add(arka);
  [[-11, 9, '#e6dccb'], [-6.8, 12.4, '#dccfbb'], [-2.2, 10.2, '#e9dfce'], [2.6, 12.8, '#dfd3c0'], [7.2, 11, '#e6dccb'], [11.2, 8.6, '#dccfbb']].forEach(([x, h, c]) => {
    kutu(mat(c), x, h / 2 - .2, -5.0, 4, h, 2.2, arka);
    for (let y = 8; y < h - .8; y += 1.5) for (let i = -1; i < 2; i++) ekle(duzG, rast() > .5 ? camYanik : camSonuk, x + i * 1.15, y, -3.88, .5, .8, 1, arka, false);
  });

  // ---------- bizim dükkân: kepenk ----------
  const kepenkD = doku(64, 512, (x, w, h) => { for (let y = 0; y < h; y += 26) { const g = x.createLinearGradient(0, y, 0, y + 26); g.addColorStop(0, '#aaa79f'); g.addColorStop(.5, '#8e8b84'); g.addColorStop(.9, '#6b6862'); g.addColorStop(1, '#55534e'); x.fillStyle = g; x.fillRect(0, y, w, 26); } });
  kepenkD.wrapT = RepeatWrapping;
  const kg = new PlaneGeometry(1, 1); kg.translate(0, -.5, 0);
  const kepenk = new Mesh(kg, mat('#ffffff', { map: kepenkD })); kepenk.position.set(0, 2.46, .22); kepenk.scale.set(4.5, 2.32, 1); kepenk.receiveShadow = true; biz.G.add(kepenk);
  const kepenkAlt = kutu(mat('#4a4843'), 0, 0, .22, 4.5, .1, .1, biz.G);
  const bizHale = haleKoy(0, 2.9, .75, 9, 6.5, 1);
  biz.hv.ozel = biz.hc.ozel = bizHale.ozel = true;
  const GRI = new Color('#cbc6bc'), CANLI = new Color('#e2604a');

  // ---------- sokak eşyası ----------
  const agac = (x, z, s) => { const g = new Group(); g.position.set(x, .1, z); g.scale.setScalar(s); sahne.add(g); ekle(new CylinderGeometry(.09, .14, 1.9, 7), mat('#6d4b33'), 0, .95, 0, 1, 1, 1, g); [[0, 2.5, 0, .95], [.55, 2.15, .2, .62], [-.5, 2.2, -.1, .68], [.1, 3.1, -.1, .6]].forEach(([a, b, c, q], i) => ekle(new IcosahedronGeometry(1, 1), mat(['#5f9160', '#4f8054', '#6d9f68', '#78a970'][i], { flatShading: true }), a, b, c, q, q * .9, q, g)); kutu(TAS, 0, .05, 0, .9, .14, .9, g); return g; };
  const agaclar = [agac(-7.1, 2.75, 1), agac(6.9, 2.75, 1.05), agac(12.2, 2.6, .9), agac(-12.4, 2.6, .95)];
  [-4.75, 4.75, -11.4, 11.2].forEach((x) => { const m = mat('#26322f'); ekle(new CylinderGeometry(.05, .08, 3.3, 8), m, x, 1.75, 3.05); kutu(m, x, 3.42, 3.05, .34, .08, .34); ekle(new SphereGeometry(.17, 12, 10), isikli('#fbf6e8', '#ffe2a0'), x, 3.6, 3.05, 1, 1.15, 1, sahne, false); haleKoy(x, 3.6, 3.1, 2.4, 2.4, .85); haleKoy(x, .15, 3.0, 4.6, 4.0, .5, true); });
  // manav kasaları
  for (let i = 0; i < 4; i++) { const x = -10.8 + i * .85; kutu(mat('#b98a55'), x, .5, 1.15, .76, .34, .6); kutu(mat('#8a6238'), x, .22, 1.15, .7, .25, .5); for (let k = 0; k < 8; k++) ekle(topG, mat(['#d8452e', '#f0b429', '#6d9f3f', '#e8772e'][i]), x - .26 + (k % 4) * .175, .72, 1.0 + Math.floor(k / 4) * .24, .1, .1, .1); }
  // çiçek kovaları
  for (let i = 0; i < 5; i++) { const x = 3.1 + i * .52; ekle(new CylinderGeometry(.18, .13, .36, 10), mat('#9fb3b3'), x, .3, 1.1 + (i % 2) * .25); for (let k = 0; k < 6; k++) ekle(topG, mat(['#e2587a', '#fff', '#f0b429', '#c8365a', '#f3a6b8'][(i + k) % 5]), x + Math.cos(k) * .13, .64 + (k % 3) * .07, 1.1 + (i % 2) * .25 + Math.sin(k) * .13, .08, .08, .08); }
  // kahve masaları
  [-5.9, -4.3].forEach((x) => { ekle(new CylinderGeometry(.36, .36, .05, 18), mat('#f7f3ea'), x, .85, 1.6); ekle(new CylinderGeometry(.03, .03, .75, 6), KOYU, x, .46, 1.6); [-.62, .62].forEach((d) => { ekle(new CylinderGeometry(.2, .2, .06, 14), mat('#a3281e'), x + d, .55, 1.6); ekle(new CylinderGeometry(.03, .03, .45, 6), KOYU, x + d, .32, 1.6); }); ekle(new CylinderGeometry(.06, .04, .1, 10), mat('#a3281e'), x + .1, .93, 1.6); });
  // berber direği
  const bd = doku(64, 128, (x) => { for (let i = -4; i < 8; i++) { x.fillStyle = ['#fff', '#c8322a', '#fff', '#2f5f8f'][((i % 4) + 4) % 4]; x.beginPath(); x.moveTo(0, i * 32); x.lineTo(64, i * 32 - 64); x.lineTo(64, i * 32 - 32); x.lineTo(0, i * 32 + 32); x.fill(); } }); bd.wrapT = bd.wrapS = RepeatWrapping;
  ekle(new CylinderGeometry(.13, .13, .9, 16), isikli('#fff', '#fff3da', { map: bd }), 11.25, 1.7, .4, 1, 1, 1, sahne, false);
  // simit arabası
  const sim = new Group(); sim.position.set(-9.2, 0, 4.4); sim.rotation.y = .25; sahne.add(sim);
  kutu(mat('#c8322a'), 0, .75, 0, 1.5, .6, .8, sim); kutu(mat('#f7f3ea'), 0, 1.07, 0, 1.6, .06, .9, sim); kutu(mat('#fff', { map: tenteDoku('#c8322a', '#fff6df') }), 0, 2.1, 0, 1.8, .16, 1.1, sim);
  [[-.75, -.4], [.75, -.4], [-.75, .4], [.75, .4]].forEach(([a, b]) => ekle(new CylinderGeometry(.025, .025, 1, 5), CERCEVE, a, 1.57, b, 1, 1, 1, sim)); [-.5, .5].forEach((a) => { const t = ekle(new CylinderGeometry(.26, .26, .07, 16), KOYU, a, .28, .42, 1, 1, 1, sim); t.rotation.x = Math.PI / 2; });
  for (let i = 0; i < 7; i++) { ekle(new CylinderGeometry(.13, .13, .07, 14), mat('#b8742e'), -.55 + i * .18, 1.15 + (i % 2) * .07, .1, 1, 1, 1, sim); }
  // kedi
  const kedi = new Group(); kedi.position.set(1.95, .12, 2.5); kedi.rotation.y = -.5; sahne.add(kedi); const km = mat('#e08a3c');
  ekle(new CapsuleGeometry(.12, .2, 4, 10), km, 0, .2, 0, 1, 1, 1, kedi); ekle(topG, km, 0, .47, .04, .115, .105, .11, kedi); [-.06, .06].forEach((a) => ekle(new ConeGeometry(.04, .08, 4), km, a, .59, .04, 1, 1, 1, kedi)); const kuyruk = ekle(new CapsuleGeometry(.03, .3, 3, 6), km, .15, .15, -.12, 1, 1, 1, kedi); kuyruk.rotation.z = -1.1;

  // ---------- insanlar ----------
  const ten = ['#e8b48f', '#c98e66', '#f0c3a0', '#a8714e'], palto = ['#d8452e', '#2f6f8f', '#3b7d4f', '#f0b429', '#7c3f58', '#33506b', '#e8772e', '#f3ede1', '#8c2742', '#4d6b5c'];
  const govde = new CapsuleGeometry(.2, .5, 4, 12), bacak = new CapsuleGeometry(.075, .34, 3, 8), golgeD = doku(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const golgeM = new MeshBasicMaterial({ map: golgeD, transparent: true, depthWrite: false }), ekranM = isikli('#dfe8ea', '#cfe9ff');
  const insanlar = palto.map((c, i) => {
    const g = new Group(); sahne.add(g); const p = (geo, m, x, y, z, s = 1) => ekle(geo, m, x, y, z, s, s, s, g, false);
    const b1 = p(bacak, KOYU, -.09, .28, 0), b2 = p(bacak, KOYU, .09, .28, 0); p(govde, mat(c), 0, .86, 0); p(topG, mat(ten[i % 4]), 0, 1.42, 0, .17);
    const sac = p(topG, mat(['#2b1d14', '#5a3a22', '#1c1a19', '#8a5a30'][(i * 3) % 4]), 0, 1.47, -.035, .178); if (i % 3 === 0) { p(topG, sac.material, 0, 1.3, -.1, .16); }
    const tel = kutu(ekranM, .13, 1.06, .27, .12, .2, .02, g, false); tel.rotation.x = -.5;
    const gl = new Mesh(duzG, golgeM); gl.rotation.x = -Math.PI / 2; gl.position.y = .015; gl.scale.set(.85, .7, 1); g.add(gl);
    const aci = -1.1 + (i / 9) * 2.2, yar = 1.9 + (i % 2) * .95;
    return { g, b1, b2, yon: i % 2 ? 1 : -1, hiz: .45 + (i % 4) * .1, bas: i * 2.75, z: [1.9, 2.55, 4.5, 2.2, 6.3][i % 5], hx: .6 + Math.sin(aci) * yar * 1.15, hz: .95 + Math.cos(aci) * yar * .85 };
  });

  // ---------- başvuru balonları ----------
  const BA = ['Randevu istiyorum', 'Fiyat alabilir miyim?', 'Bugün açık mısınız?', 'Beni arar mısınız?', 'Sipariş vereceğim'];
  const balon = BA.map((t, i) => {
    const d = doku(512, 150, (x, w) => { x.fillStyle = '#fffaf0'; x.beginPath(); x.roundRect(6, 6, w - 12, 108, 26); x.fill(); x.beginPath(); x.moveTo(70, 108); x.lineTo(64, 146); x.lineTo(118, 108); x.fill(); x.fillStyle = '#0e0d0b'; x.font = `700 39px ${FONT}`; x.textBaseline = 'middle'; x.fillText(t, 36, 62, w - 72); });
    const s = new Sprite(new SpriteMaterial({ map: d, transparent: true, opacity: 0, depthTest: false })); s.renderOrder = 9; s.scale.set(2.3, .67, 1); sahne.add(s); return s;
  });

  // ---------- duran parçaları birleştir ----------
  sahne.updateMatrixWorld(true);
  const hareketli = new Set([...agaclar, kedi, biz.tn, kepenk, kepenkAlt, ...insanlar.map((k) => k.g)]);
  const birlestir = (kokG, atla) => {
    const g = new Map(), sil = [];
    const gez = (o) => { if (hareketli.has(o) || o === atla) return; if (o.isMesh && !o.material.transparent) { const k = o.material.uuid + o.castShadow; if (!g.has(k)) g.set(k, []); g.get(k).push(o); } o.children.forEach(gez); };
    gez(kokG);
    g.forEach((l) => { if (l.length < 2) return; const geo = mergeGeometries(l.map((o) => { const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); return q.applyMatrix4(o.matrixWorld); })); const m = new Mesh(geo, l[0].material); m.castShadow = m.receiveShadow = l[0].castShadow; kokG.add(m); sil.push(...l); });
    sil.forEach((o) => o.removeFromParent());
  };
  birlestir(arka); birlestir(sahne, arka);

  // ---------- ışık ----------
  const gok = new HemisphereLight('#ffffff', '#cdbfa6', 2.1), gunes = new DirectionalLight('#fff1d6', 2.7);
  gunes.position.set(-11, 17, 15); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); Object.assign(gunes.shadow.camera, { left: -19, right: 19, top: 16, bottom: -12, near: 2, far: 60 }); gunes.shadow.bias = -.0006; gunes.shadow.normalBias = .03;
  const ic = new PointLight('#ffc473', 0, 11, 1.7); ic.position.set(0, 1.9, 2.1);
  const l1 = new PointLight('#ffc06a', 0, 13, 1.7), l2 = l1.clone(); l1.position.set(-5.2, 3.2, 3.2); l2.position.set(6.2, 3.2, 3.2); sahne.add(gok, gunes, ic, l1, l2);
  const gokG = new Color('#ffffff'), gokN = new Color('#7088c8'), gunG = new Color('#fff1d6'), gunN = new Color('#8fa5e8');

  // ---------- kamera durakları: konum, hedef ----------
  //            giriş                     akşam                 site                  reklam                başvuru
  const KM = [[15, 10.5, 27, 0, 3.3, 0], [9, 4.6, 24, .3, 3.1, 0], [3.4, 2.7, 13.5, 0, 2.5, 0], [-8.5, 6.6, 18, .3, 2.0, 1], [5.5, 4.3, 17, .2, 3.5, 0]];
  let W = 1, Hh = 1, dar = false;
  const D = { p: 0, hedef: 0, acik: 0, gece: 0, elle: 0, mx: 0, my: 0, fx: 0, fy: 0, ad: '' };
  const boyut = () => {
    W = tuval.clientWidth; Hh = tuval.clientHeight; dar = W / Hh < .95; arka.visible = !dar; r.shadowMap.needsUpdate = true; r.setPixelRatio(Math.min(devicePixelRatio || 1, dar ? 1.75 : 1.6) * D.kalite); r.setSize(W, Hh, false); kamera.aspect = W / Hh;
  };
  D.kalite = 1;
  const ara = (p, a, b) => smoothstep(p, a, b);

  function guncelle(t, dt) {
    D.p = sakin ? Math.round(D.hedef) : lerp(D.p, D.hedef, 1 - Math.exp(-dt * 5)); const p = clamp(D.p, 0, 4);
    D.fx = lerp(D.fx, D.mx, 1 - Math.exp(-dt * 3)); D.fy = lerp(D.fy, D.my, 1 - Math.exp(-dt * 3));
    const gece = ara(p, .25, .85); D.gece = gece;
    const acikHedef = Math.max(D.elle * (1 - ara(p, .3, .6)), ara(p, 1.35, 1.85));
    const onceki = D.acik; D.acik = sakin ? acikHedef : lerp(D.acik, acikHedef, 1 - Math.exp(-dt * 3.2)); const a = D.acik;
    const topla = ara(p, 2.3, 2.95), mesaj = ara(p, 3.35, 3.85);

    sahne.background.copy(GUN).lerp(GECE, gece);
    gok.intensity = lerp(2.1, .85, gece); gok.color.copy(gokG).lerp(gokN, gece); gunes.intensity = lerp(2.7, .55, gece); gunes.color.copy(gunG).lerp(gunN, gece); taban.material.opacity = lerp(.16, 0, gece);
    geceMat.forEach((k) => k.m.color.copy(k.gun).lerp(k.gece, gece));
    haleler.forEach((k) => { if (!k.ozel) k.m.opacity = k.guc * gece; }); l1.intensity = l2.intensity = 13 * gece;
    // bizim dükkân
    const bg = a * gece; biz.hv.m.opacity = .6 * bg; biz.hc.m.opacity = .25 * bg; bizHale.m.opacity = .26 * bg; ic.intensity = 24 * bg + 4 * a * (1 - gece);
    kepenk.scale.y = Math.max(.02, 2.32 * (1 - a)); kepenkD.repeat.y = Math.max(.02, 1 - a); kepenkAlt.position.y = 2.46 - kepenk.scale.y; biz.duvar.color.copy(GRI).lerp(CANLI, a);
    biz.tb.color.setScalar(lerp(lerp(.96, .2, gece), 1, a)); biz.tn.scale.set(1, 1, Math.max(.06, a)); biz.tn.visible = a > .02;
    if (Math.abs(onceki - a) > .0015) r.shadowMap.needsUpdate = true;

    const T = sakin ? 3 : t;
    insanlar.forEach((k, i) => {
      const yol = ((k.bas + T * k.hiz) % 27) - 13.5, x0 = yol * k.yon, g = k.g, q = smoothstep(topla, i * .035, .62 + i * .035);
      g.position.set(lerp(x0, k.hx, q), k.z > 3.4 ? lerp(.03, .12, q) : .12, lerp(k.z, k.hz, q));
      const yuruyus = 1 - q * .96, s = Math.sin(T * k.hiz * 11 + i) * .5 * yuruyus; k.b1.rotation.x = s; k.b2.rotation.x = -s; g.position.y += Math.abs(s) * .05;
      const yuz = Math.atan2(.2 - k.hx, -.1 - k.hz), yuru = k.yon * Math.PI / 2; let f = yuz - yuru; f = Math.atan2(Math.sin(f), Math.cos(f)); g.rotation.y = yuru + f * q;
    });
    balon.forEach((s, i) => {
      const u = sakin ? .25 + i * .13 : ((T * .16 + i / 5) % 1), k = insanlar[(i * 3) % 10]; const c = smoothstep(u, 0, .75);
      s.position.set(lerp(k.hx, (i % 2 ? 1.3 : -1.2), c), lerp(1.9, 6.6, c), lerp(k.hz + .2, 1.6, c)); s.material.opacity = mesaj * smoothstep(u, 0, .12) * (1 - smoothstep(u, .78, .98)); s.visible = s.material.opacity > .01;
    });
    bd.offset.y = -T * .12; kuyruk.rotation.x = Math.sin(T * 1.6) * .35; agaclar.forEach((g, i) => { g.rotation.z = Math.sin(T * .8 + i) * .012; });

    // kamera
    const n = Math.min(3, Math.floor(p)), f = smoothstep(p - n, .08, .92), A = KM[n], B = KM[n + 1], v = A.map((q, i) => lerp(q, B[i], f));
    const uz = dar ? [1.78, 1.3, 1.6, 1.75, 1.95][Math.round(p)] : clamp(1.75 / kamera.aspect, 1, 1.35) * (1 + .2 * (1 - ara(p, .1, .9))), giris = sakin ? 0 : Math.pow(1 - Math.min(1, t / 2.2), 3);
    kamera.position.set(v[3] + (v[0] - v[3]) * D.uz + D.fx * 1.3 + giris * 9, v[4] + (v[1] - v[4]) * D.uz - D.fy * .7 + giris * 7, v[5] + (v[2] - v[5]) * D.uz + giris * 9);
    D.uz = lerp(D.uz, uz, sakin ? 1 : 1 - Math.exp(-dt * 4));
    kamera.lookAt(v[3], v[4], v[5]);
    const e = ara(p, 0, 1), sx = dar ? 0 : lerp(.235, .2, e), sy = dar ? lerp(.235, -.25, e) : lerp(.1, .03, e);
    kamera.setViewOffset(W, Hh, -sx * W, -sy * Hh, W, Hh);
  }
  D.uz = tuval.clientWidth / tuval.clientHeight < .95 ? 1.78 : 1.2;

  // ---------- döngü ----------
  let calisiyor = false, son = 0, gecen = 0, yavas = 0, sayi = 0, id = 0;
  const kare = (ms) => {
    if (!calisiyor) return; id = requestAnimationFrame(kare);
    const ham = (ms - son) / 1000, dt = Math.min(.05, ham || .016); son = ms; gecen += dt; guncelle(gecen, dt); r.render(sahne, kamera); secenek.kare?.(D);
    if (++sayi > 20 && ham < .4) { yavas = yavas * .95 + ham * .05; if (sayi % 60 === 0 && yavas > .03 && D.kalite > .55) { D.kalite -= .15; boyut(); } }
  };
  const api = {
    bilgi: () => ({ cizim: r.info.render.calls, ucgen: r.info.render.triangles, kalite: D.kalite, sure: yavas }),
    ilerle: (v) => { D.hedef = v; }, fare: (x, y) => { if (!sakin) { D.mx = x; D.my = y; } }, ac: (v) => { D.elle = v ? 1 : 0; }, boyut,
    ad: (s) => { biz.tb.map.ciz(tabelaCiz((s || 'Sizin işletmeniz').toLocaleUpperCase('tr'), '#0e0d0b', '#f3ede1')); },
    calis: (v) => { if (v && !calisiyor) { calisiyor = true; son = performance.now(); id = requestAnimationFrame(kare); } else if (!v) { calisiyor = false; cancelAnimationFrame(id); } },
  };
  tabelaMat.forEach(([m, ad, tb]) => m.ciz(tabelaCiz(ad, tb[0], tb[1])));
  boyut(); r.shadowMap.needsUpdate = true; guncelle(0.001, .016); r.render(sahne, kamera);
  return api;
}
