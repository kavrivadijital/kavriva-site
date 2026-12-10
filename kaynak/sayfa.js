import { sahneKur } from './sahne.js';
const $ = (s) => document.querySelector(s), sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kok = document.documentElement, kacis = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// ---------- çarşı sahnesi ----------
const bolum = $('.sahne'), duraklar = [...document.querySelectorAll('.durak')]; let sahne = null;
const ilerleme = () => {
  const m = innerHeight / 2, o = duraklar.map((d) => { const r = d.getBoundingClientRect(); return r.top + r.height / 2; });
  if (o[0] >= m) return 0;
  for (let i = 0; i < o.length - 1; i++) if (o[i + 1] >= m) return i + (m - o[i]) / (o[i + 1] - o[i]);
  return o.length - 1;
};
const gorunur = () => bolum.getBoundingClientRect().bottom > 0 && !document.hidden;
let sonY = 0;
const kaydir = () => {
  const p = ilerleme(), alt = bolum.getBoundingClientRect().bottom, ust = $('#ust'); sahne?.ilerle(p); sahne?.calis(gorunur());
  kok.classList.toggle('gece', p > .5 && alt > 60);
  ust.classList.toggle('gizli', scrollY > 500 && scrollY > sonY && !kok.classList.contains('menu')); ust.classList.toggle('dolu', alt <= 60); sonY = scrollY;
};
addEventListener('scroll', kaydir, { passive: true }); document.addEventListener('visibilitychange', kaydir);
const baslat = async () => {
  try {
    await Promise.race([document.fonts.load('800 64px "Schibsted Grotesk"', 'İŞĞÜÇÖ'), new Promise((c) => setTimeout(c, 2500))]);
    sahne = sahneKur($('#tuval'), { sakin }); bolum.sahne = sahne; bolum.classList.add('hazir');
    addEventListener('resize', () => { sahne.boyut(); kaydir(); });
    if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => sahne.fare(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
    if (ad1.value) adYaz(ad1.value);
  } catch (e) { console.warn('3B sahne açılamadı, resim gösteriliyor:', e.message); bolum.classList.add('resimli'); }
  kaydir();
};

// ---------- işletme adı: tabela, örnek site, kapanış levhası ----------
const ad1 = $('#ad'), ad2 = $('#ad2'); let sektor = 'dis';
// r: [ana renk, açık zemin, koyu, vurgu]; çizimlerde R A K V yerine konur
const S = {
  dis: { t: 'Diş kliniği', ad: 'Işıltı Diş', r: ['#0f7c86', '#e3f6f4', '#063b42', '#ffcf5c'], b: 'Gülümsemek yeniden kolay.', a: 'Muayene için gününüzü seçin, sizi arayalım.', d: 'Randevu alın', h: ['İmplant', 'Diş teli', 'Çocuk diş hekimliği'],
    s: '<circle cx="200" cy="165" r="135" fill="V"/><path d="M122 92c-38 22-34 82-14 128 10 24 12 72 34 72 24 0 20-66 48-66s24 66 48 66c22 0 24-48 34-72 20-46 24-106-14-128-28-16-48 6-68 6s-40-22-68-6Z" fill="#fff"/><path d="M128 112c-20 16-20 54-10 84" fill="none" stroke="A" stroke-width="13" stroke-linecap="round"/><path d="M158 172q32 30 66 0" fill="none" stroke="K" stroke-width="9" stroke-linecap="round"/><circle cx="160" cy="146" r="7" fill="K"/><circle cx="222" cy="146" r="7" fill="K"/><path d="M322 62l8 22 22 8-22 8-8 22-8-22-22-8 22-8ZM62 238l6 15 15 6-15 6-6 15-6-15-15-6 15-6Z" fill="#fff"/>' },
  kuafor: { t: 'Kuaför', ad: 'Salon Nil', r: ['#c92c5e', '#ffe3ea', '#4a0f26', '#ff9d6c'], b: 'Aynadaki en sevdiğiniz hâliniz.', a: 'Kesim, renk ve bakım için yerinizi ayırın.', d: 'Yer ayırın', h: ['Kesim ve fön', 'Renklendirme', 'Gelin saçı'],
    s: '<circle cx="200" cy="165" r="140" fill="V"/><rect x="112" y="34" width="176" height="226" rx="88" fill="#fff"/><rect x="126" y="48" width="148" height="198" rx="74" fill="A"/><path d="M150 190L232 78M168 78l20 46" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M86 320V258q0-12 12-12h204q12 0 12 12v62Z" fill="K"/><rect x="118" y="196" width="34" height="50" rx="5" fill="R"/><rect x="126" y="178" width="18" height="18" fill="K"/><rect x="166" y="212" width="46" height="34" rx="6" fill="V"/><path d="M244 246l-12-62M256 246l10-70" stroke="K" stroke-width="7" stroke-linecap="round"/><circle cx="231" cy="176" r="12" fill="none" stroke="K" stroke-width="7"/><circle cx="268" cy="168" r="12" fill="none" stroke="K" stroke-width="7"/>' },
  mobilya: { t: 'Mobilya', ad: 'Ceviz Mobilya', r: ['#2f5d43', '#eef0dc', '#16301f', '#f0a04b'], b: 'Evinizin en rahat köşesi.', a: 'Ölçünüzü gönderin, size özel üretelim.', d: 'Ölçü gönderin', h: ['Koltuk takımı', 'Yemek odası', 'Özel ölçü'],
    s: '<rect x="30" y="20" width="340" height="284" fill="A"/><rect x="60" y="48" width="84" height="104" fill="#fff"/><path d="M60 152l34-50 22 26 14-16 14 20v20Z" fill="R"/><path d="M318 40v264M318 40h-42" stroke="K" stroke-width="6" fill="none"/><path d="M250 40h52l16 46h-84Z" fill="V"/><path d="M98 180q0-34 34-34h118q34 0 34 34v54H98Z" fill="V"/><path d="M74 206q0-20 20-20t20 20v30h154v-30q0-20 20-20t20 20v76H74Z" fill="#c96f24"/><rect x="114" y="216" width="76" height="34" rx="9" fill="#f6bd84"/><rect x="194" y="216" width="76" height="34" rx="9" fill="#f6bd84"/><path d="M92 282v22M290 282v22" stroke="K" stroke-width="9"/><path d="M30 304h340" stroke="#fff" stroke-width="5"/>' },
  kafe: { t: 'Kafe', ad: 'Köşe Kahve', r: ['#8a3b12', '#ffe9bd', '#3b1705', '#f2b035'], b: 'Bir kahvelik mola.', a: 'Bugünün menüsüne bakın, masanızı ayırın.', d: 'Menüyü görün', h: ['Türk kahvesi', 'Ev yapımı tatlılar', 'Kahvaltı'],
    s: '<circle cx="200" cy="170" r="142" fill="V"/><ellipse cx="196" cy="272" rx="134" ry="24" fill="#fff"/><ellipse cx="196" cy="266" rx="92" ry="13" fill="#ecd9b4"/><path d="M106 148h170c0 74-22 116-85 116s-85-42-85-116Z" fill="#fff"/><path d="M270 166c54-10 54 62-14 58" fill="none" stroke="#fff" stroke-width="16"/><ellipse cx="191" cy="148" rx="85" ry="19" fill="K"/><ellipse cx="184" cy="146" rx="52" ry="9" fill="R"/><path d="M160 112c-18-24 18-34 0-62M204 108c-18-24 18-38 0-70" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M122 196h138" stroke="R" stroke-width="11"/>' },
  oto: { t: 'Oto servis', ad: 'Usta Oto', r: ['#1d4e9e', '#e2ecfb', '#0a1d3f', '#ffc21a'], b: 'Aracınız emin ellerde.', a: 'Arızayı yazın, ne zaman geleceğinizi konuşalım.', d: 'Servis randevusu', h: ['Periyodik bakım', 'Fren ve balata', 'Yağ değişimi'],
    s: '<path d="M0 252h400v68H0Z" fill="K"/><path d="M20 290h60M120 290h60M220 290h60M320 290h60" stroke="V" stroke-width="7"/><circle cx="296" cy="84" r="56" fill="V"/><path d="M34 214c0-28 12-40 46-46l42-50q12-14 32-14h86q18 0 32 14l44 48c36 4 52 18 52 48v28H34Z" fill="#e8472f"/><path d="M136 130q8-9 20-9h34v46h-84ZM204 121h36q10 0 18 8l34 38h-88Z" fill="#d5ecff"/><path d="M34 208h26M340 200h28" stroke="V" stroke-width="13"/><circle cx="112" cy="246" r="36" fill="#15171c"/><circle cx="112" cy="246" r="16" fill="#dfe4ea"/><circle cx="292" cy="246" r="36" fill="#15171c"/><circle cx="292" cy="246" r="16" fill="#dfe4ea"/><path d="M206 184h22" stroke="#fff" stroke-width="5"/>' },
};
const miniCiz = () => {
  const v = S[sektor], yazilan = ad2.value.trim(), ad = yazilan || v.ad, [R, A, K, V] = v.r, e = $('.dene');
  e.style.setProperty('--zemin', A); e.style.setProperty('--r', R); e.style.setProperty('--k', K); e.style.setProperty('--v', V);
  const resim = `<svg viewBox="0 0 400 320">${v.s.replace(/"([RAKV])"/g, (_, c) => `"${{ R, A, K, V }[c]}"`)}</svg>`;
  const h = `<div class="m-ust"><b>${kacis(ad)}</b><span>Hizmetler</span><span>Konum</span><em>Ara</em></div><div class="m-giris"><div><strong>${v.b}</strong><p>${v.a}</p><i>${v.d}</i></div>${resim}</div><div class="m-serit"><div>${`${v.h.join(' / ')} / `.repeat(6)}</div></div><div class="m-kart">${v.h.map((x) => `<span>${x}</span>`).join('')}</div>`;
  ['#genis', '#dar'].forEach((s) => { $(s).innerHTML = h; }); $('#adres').textContent = `${ad} için örnek site`;
  $('#isteyin').href = 'https://wa.me/905071128081?text=' + encodeURIComponent(`Merhaba, işletmem için örnek site görmek istiyorum. ${yazilan ? `İşletmem: ${yazilan} (${v.t}).` : `İşim: ${v.t}.`}`);
};
const adYaz = (s, kim) => { if (kim !== ad1) ad1.value = s; if (kim !== ad2) ad2.value = s; const t = s.trim(); sahne?.ad(t); $('#levha').textContent = t || 'Sizin işletmeniz'; miniCiz(); };
ad1.addEventListener('input', () => adYaz(ad1.value, ad1)); ad2.addEventListener('input', () => adYaz(ad2.value, ad2));
const fd = $('#tabela button'); let acik = false;
$('#tabela').addEventListener('submit', (e) => { e.preventDefault(); acik = !acik; sahne?.ac(acik); fd.textContent = acik ? 'Kepengi indir' : 'Dükkânı aç'; ad1.blur(); });
$('#secim').innerHTML = Object.entries(S).map(([k, v]) => `<button type="button" data-s="${k}" aria-pressed="${k === sektor}">${v.t}</button>`).join('');
$('#secim').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; sektor = b.dataset.s; document.querySelectorAll('#secim button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  const ek = $('.ekranlar'); if (!sakin) { ek.classList.remove('gecis'); void ek.offsetWidth; ek.classList.add('gecis'); } miniCiz();
});
miniCiz();

// ---------- menü ve küçük hareketler ----------
const md = $('.mdugme'), menu = (a) => { kok.classList.toggle('menu', a); md.setAttribute('aria-expanded', a); md.textContent = a ? 'Kapat' : 'Menü'; };
md.addEventListener('click', () => menu(!kok.classList.contains('menu'))); $('#menu').addEventListener('click', (e) => e.target.tagName === 'A' && menu(false)); addEventListener('keydown', (e) => e.key === 'Escape' && menu(false));
const panel = $('#panel');
if (panel.showModal) {
  $('#mesaj').addEventListener('click', (e) => { e.preventDefault(); menu(false); panel.showModal(); });
  panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('.kapat,a')) panel.close(); });
}
if (!sakin && 'IntersectionObserver' in window) {
  kok.classList.add('canli'); const io = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('gor'); io.unobserve(e.target); } }), { threshold: .2 });
  document.querySelectorAll('.yontem ol,.analiz ul,.levha,.ekranlar').forEach((e) => io.observe(e));
}
kaydir(); baslat();
