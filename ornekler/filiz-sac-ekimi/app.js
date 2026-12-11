(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

  $('#yil').textContent = new Date().getFullYear();

  /* Sabit rastgele sayı (her açılışta aynı çizim) */
  let tohum = 7;
  const rnd = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;

  /* Açık / kapalı (İstanbul saati, örnek saatler) */
  const saatler = { 0: null, 1: [8.5, 18.5], 2: [8.5, 18.5], 3: [8.5, 18.5], 4: [8.5, 18.5], 5: [8.5, 18.5], 6: [8.5, 18.5] };
  const gunAd = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const saatYaz = s => String(Math.floor(s)).padStart(2, '0') + '.' + (s % 1 ? '30' : '00');
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Istanbul', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const gun = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    const saat = (+p.hour % 24) + (+p.minute) / 60;
    const b = saatler[gun];
    let yazi;
    if (b && saat >= b[0] && saat < b[1]) { yazi = `Açık · ${saatYaz(b[1])}'a kadar`; $('#durumNokta').classList.add('acik'); }
    else if (b && saat < b[0]) yazi = `Kapalı · Bugün ${saatYaz(b[0])}'da açılır`;
    else { let g = gun, i = 0; do { g = (g + 1) % 7; i++; } while (!saatler[g]); yazi = `Kapalı · ${i === 1 ? 'Yarın' : gunAd[g]} ${saatYaz(saatler[g][0])}'da açılır`; }
    $('#durumYazi').textContent = 'Şişli · ' + yazi;
  } catch (e) {}

  /* Üst bar, mobil çubuk */
  const ust = $('#ust'), cubuk = $('#mobilCubuk'), giris = $('#giris'), deg = $('#degerlendirme');
  const kaydir = () => {
    ust.classList.toggle('kaydi', scrollY > 10);
    const r = deg.getBoundingClientRect();
    cubuk.classList.toggle('goster', giris.getBoundingClientRect().bottom < 0 && !(r.top < innerHeight && r.bottom > 0));
  };
  addEventListener('scroll', kaydir, { passive: true }); kaydir();

  /* Menü */
  const menuAc = $('#menuAc'), menu = $('#menu');
  const menuKapat = () => { menu.classList.remove('acik'); ust.classList.remove('menu-acik'); menuAc.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
  menuAc.addEventListener('click', () => {
    if (menuAc.getAttribute('aria-expanded') === 'true') return menuKapat();
    ust.classList.add('menu-acik'); menu.classList.add('acik'); menuAc.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden';
  });
  $$('a', menu).forEach(a => a.addEventListener('click', menuKapat));
  addEventListener('keydown', e => { if (e.key === 'Escape') menuKapat(); });

  /* Kaydırınca belirme */
  const gozcu = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('gorundu'); gozcu.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.belir').forEach(el => gozcu.observe(el));

  /* Girişte büyüyen filizler */
  const fz = $('#filizler');
  for (let i = 0; i < 70; i++) {
    const x = 4 + i * (592 / 70) + rnd() * 6, h = 30 + rnd() * 95, egim = (rnd() - .5) * 40;
    const d = `M${x.toFixed(1)} 142 Q${(x + egim * .3).toFixed(1)} ${(142 - h * .6).toFixed(1)} ${(x + egim).toFixed(1)} ${(142 - h).toFixed(1)}`;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.style.animationDelay = (0.9 + rnd() * 0.9).toFixed(2) + 's';
    p.style.opacity = (0.55 + rnd() * 0.45).toFixed(2);
    fz.appendChild(p);
    p.style.setProperty('--u', Math.ceil(p.getTotalLength()));
  }

  /* Saç haritası */
  const kafa = $('#kafa');
  const cx = 160, cy = 180, rx = 118, ry = 150;
  const bas = document.createElementNS(NS, 'ellipse');
  Object.entries({ cx, cy, rx: rx + 8, ry: ry + 8, fill: '#f1dccb', stroke: '#e2c4ad', 'stroke-width': 2 }).forEach(([k, v]) => bas.setAttribute(k, v));
  kafa.appendChild(bas);
  ['M38 160c-14 0-18 40-2 44', 'M282 160c14 0 18 40 2 44'].forEach(d => { const k = document.createElementNS(NS, 'path'); k.setAttribute('d', d); k.setAttribute('fill', '#f1dccb'); k.setAttribute('stroke', '#e2c4ad'); k.setAttribute('stroke-width', 2); kafa.appendChild(k); });
  const tepeX = 0, tepeY = 0.28;
  const saclar = [];
  for (let gy = cy - ry + 6; gy < cy + ry - 4; gy += 6) {
    for (let gx = cx - rx + 4; gx < cx + rx - 2; gx += 6) {
      const x = gx + (rnd() - .5) * 5, y = gy + (rnd() - .5) * 5;
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v > .93) continue;
      let bolge;
      if (v > .5 || Math.abs(u) > .78) bolge = 'donor';
      else if (Math.hypot(u - tepeX, (v - tepeY) * 1.15) < .36) bolge = 'tepe';
      else if (v < -.42) bolge = 'on';
      else if (v < -.12 && Math.abs(u) > .34) bolge = 'sakak';
      else bolge = 'orta';
      const aci = Math.atan2(v - tepeY, u - tepeX) + (rnd() - .5) * .5;
      const l = 9;
      const c = document.createElementNS(NS, 'line');
      c.setAttribute('x1', x.toFixed(1)); c.setAttribute('y1', y.toFixed(1));
      c.setAttribute('x2', (x + Math.cos(aci) * l).toFixed(1)); c.setAttribute('y2', (y + Math.sin(aci) * l).toFixed(1));
      c.setAttribute('class', 'sac' + (bolge === 'donor' ? ' donor' : ''));
      kafa.appendChild(c);
      saclar.push({ c, bolge, r: rnd(), u, v });
    }
  }
  const evreler = [
    { kayip: { on: 0, sakak: .08, orta: 0, tepe: 0 }, baslik: 'Belirgin kayıp yok', aciklama: 'Saç çizgisi yerinde. Bu evrede ekim genellikle gerekmez; dökülmenin nedeni ve gidişatı takip edilir.', bolge: 'Yok ya da çok hafif', bakilan: 'Aile öyküsü, saç kalitesi' },
    { kayip: { on: .15, sakak: .55, orta: 0, tepe: 0 }, baslik: 'Şakaklarda hafif çekilme', aciklama: 'Şakaklar biraz geriye gitmiştir. Birçok erkekte yaşla gelen bir değişimdir; ekim kararı acele verilmez.', bolge: 'Şakaklar', bakilan: 'Çekilmenin hızı' },
    { kayip: { on: .35, sakak: .88, orta: .04, tepe: .15 }, baslik: 'Şakaklarda belirgin çekilme', aciklama: 'Ön saç çizgisi M harfine benzer, tepe incelmeye başlayabilir. Saç ekimi en sık bu evrede konuşulur.', bolge: 'Şakaklar ve ön çizgi', bakilan: 'Donör yoğunluğu, ön çizgi tasarımı' },
    { kayip: { on: .7, sakak: .96, orta: .28, tepe: .72 }, baslik: 'Ön ve tepe birlikte', aciklama: 'Ön bölge ve tepe açılır, arada daha yoğun bir şerit kalır. Plan, iki bölgenin önceliğine göre yapılır.', bolge: 'Ön, şakaklar ve tepe', bakilan: 'Kök sayısı, öncelik sırası' },
    { kayip: { on: .86, sakak: 1, orta: .6, tepe: .9 }, baslik: 'Aradaki şerit inceliyor', aciklama: 'Ön ve tepe arasındaki şerit incelir. Ekilecek alan genişler; donör bölgenin yetip yetmeyeceği önem kazanır.', bolge: 'Ön, orta ve tepe', bakilan: 'Donör kapasitesi, beklenti' },
    { kayip: { on: 1, sakak: 1, orta: .95, tepe: 1 }, baslik: 'Bölgeler birleşti', aciklama: 'Önden tepeye açık bir alan oluşur. Tek seansta her yeri kapatmak çoğu zaman mümkün değildir; öncelik genellikle ön bölgedir.', bolge: 'Üst bölgenin tamamı', bakilan: 'Donör kapasitesi, seans planı' },
    { kayip: { on: 1, sakak: 1, orta: 1, tepe: 1, donorUst: .85 }, baslik: 'Yalnızca yanlar ve ense', aciklama: 'Saç yalnızca kenarlarda kalır, donör bölge de daralmıştır. Bazı hastalarda ekim uygun olmayabilir; bunu muayenede açıkça konuşuruz.', bolge: 'Üst bölgenin tamamı', bakilan: 'Donörün yeterli olup olmadığı' }
  ];
  const evre = $('#evre');
  const evreCiz = () => {
    const n = +evre.value, e = evreler[n - 1];
    evre.style.setProperty('--d', ((n - 1) / 6 * 100) + '%');
    $('#evreNo').textContent = n;
    saclar.forEach(s => {
      let t = s.bolge === 'donor' ? 0 : e.kayip[s.bolge];
      if (s.bolge === 'donor' && e.kayip.donorUst && s.v < .66 && Math.abs(s.u) < .82) t = e.kayip.donorUst;
      // şakaklarda kenara doğru daha çok kayıp
      if (s.bolge === 'sakak' && t > 0 && t < 1) t = Math.min(1, t * (0.6 + Math.abs(s.u)));
      s.c.classList.toggle('gitti', s.r < t);
      s.c.classList.toggle('ince', s.r >= t && s.r < t + .22 && t > 0);
    });
    $('#evreBaslik').textContent = e.baslik;
    $('#evreAciklama').textContent = e.aciklama;
    $('#evreBolge').textContent = e.bolge;
    $('#evreBakilan').textContent = e.bakilan;
    const m = $('#evreMetin'); m.classList.remove('degisti'); void m.offsetWidth; m.classList.add('degisti');
  };
  evre.addEventListener('input', evreCiz);
  evreCiz();

  /* Yöntem sekmeleri */
  const yontemler = [
    { baslik: 'FUE', aciklama: 'Kökler ense bölgesinden mikromotorla tek tek alınır, ekim alanında açılan küçük kanallara yerleştirilir.', liste: [['Kanallar', 'Çelik uçlarla açılır'], ['Sık tercih', 'Geniş alanlarda'], ['Tıraş', 'Genellikle saç kısaltılır']] },
    { baslik: 'Safir FUE', aciklama: 'FUE ile aynı şekilde yapılır; farkı, kanalların safir uçlu bıçaklarla açılmasıdır.', liste: [['Kanallar', 'Safir uçlarla, daha ince'], ['Sık tercih', 'Sık ekim planlanan alanlarda'], ['Tıraş', 'Genellikle saç kısaltılır']] },
    { baslik: 'DHI', aciklama: 'Kökler, ayrıca kanal açılmadan özel ekim kalemleriyle doğrudan yerleştirilir.', liste: [['Kanallar', 'Ayrı kanal açılmaz'], ['Sık tercih', 'Daha küçük alanlar, ön çizgi'], ['Tıraş', 'Bazı durumlarda tıraşsız yapılabilir']] }
  ];
  const yMetin = $('.yontem-metin');
  const yontemSec = i => {
    const y = yontemler[i];
    $$('.yontem-sekme button').forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
    $('#yBaslik').textContent = y.baslik;
    $('#yAciklama').textContent = y.aciklama;
    $('#yListe').innerHTML = y.liste.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
    yMetin.classList.remove('degisti'); void yMetin.offsetWidth; yMetin.classList.add('degisti');
  };
  $$('.yontem-sekme button').forEach((b, i) => {
    b.addEventListener('click', () => yontemSec(i));
    b.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = (i + (e.key === 'ArrowRight' ? 1 : 2)) % 3; yontemSec(n); $$('.yontem-sekme button')[n].focus();
    });
  });
  yontemSec(0);

  /* Süreç çizgisi: kaydırdıkça dolar */
  const takvim = $('#takvim'), dolgu = $('#takvimDolgu'), adimlar = $$('#takvim li');
  const takvimCiz = () => {
    const r = takvim.getBoundingClientRect(), orta = innerHeight * .6;
    const oran = Math.min(1, Math.max(0, (orta - r.top) / r.height));
    dolgu.style.height = (oran * 100) + '%';
    adimlar.forEach(li => li.classList.toggle('gecti', li.getBoundingClientRect().top < orta));
  };
  addEventListener('scroll', () => requestAnimationFrame(takvimCiz), { passive: true }); takvimCiz();

  /* Klinik kaydırıcı */
  const kay = $('#kaydirici'), ilerleme = $('#ilerleme');
  const adim = () => (kay.querySelector('figure').offsetWidth + 20);
  const ilerlemeCiz = () => { ilerleme.style.width = Math.min(100, (kay.scrollLeft + kay.clientWidth) / kay.scrollWidth * 100) + '%'; };
  kay.addEventListener('scroll', ilerlemeCiz, { passive: true });
  $('#ileri').addEventListener('click', () => kay.scrollBy({ left: adim(), behavior: azHareket ? 'auto' : 'smooth' }));
  $('#geri').addEventListener('click', () => kay.scrollBy({ left: -adim(), behavior: azHareket ? 'auto' : 'smooth' }));
  kay.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); $('#ileri').click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); $('#geri').click(); } });
  addEventListener('load', ilerlemeCiz); ilerlemeCiz();

  /* Ön değerlendirme mesajı */
  const mesajKur = () => {
    const acilar = $$('.aci[aria-pressed="true"]').map(a => a.dataset.ad);
    const once = $('[data-grup="once"] .secili').textContent === 'Evet' ? 'Daha önce saç ekimi yaptırdım.' : 'Daha önce saç ekimi yaptırmadım.';
    const z = $('[data-grup="zaman"] .secili').textContent;
    const zaman = z === 'Sadece bilgi' ? 'Şimdilik bilgi almak istiyorum.' : z === 'Bu ay' ? 'Bu ay içinde düşünüyorum.' : '1–3 ay içinde düşünüyorum.';
    const foto = acilar.length === 4 ? 'Dört açıdan çektiğim fotoğrafları ekliyorum.' : acilar.length ? `${acilar.join(', ').replace(/, ([^,]*)$/, ' ve $1')} çektiğim fotoğrafları ekliyorum.` : 'Fotoğrafları birazdan göndereceğim.';
    const m = $('#mesajMetin');
    m.textContent = `Merhaba, saç ekimi için ön değerlendirme istiyorum. ${once} ${zaman} ${foto[0].toUpperCase() + foto.slice(1)}`;
    m.classList.remove('yeni'); void m.offsetWidth; m.classList.add('yeni');
    $('#sayac').textContent = `${acilar.length}/4 fotoğraf`;
  };
  $$('.aci').forEach(a => a.addEventListener('click', () => { a.setAttribute('aria-pressed', a.getAttribute('aria-pressed') !== 'true'); mesajKur(); }));
  $$('.cipler').forEach(g => g.addEventListener('click', e => {
    const c = e.target.closest('.cip'); if (!c) return;
    $$('.cip', g).forEach(x => { x.classList.toggle('secili', x === c); x.setAttribute('aria-pressed', x === c); });
    mesajKur();
  }));
  mesajKur();

  const bildirim = $('#bildirim'); let bz;
  $('#waDugme').addEventListener('click', () => {
    // Gerçek sitede: open('https://wa.me/90XXXXXXXXXX?text=' + encodeURIComponent(mesaj))
    bildirim.textContent = 'Bu bir örnek sitedir. Gerçek sitede bu düğme, mesaj yazılmış hâlde kliniğin WhatsApp hattını açar.';
    bildirim.classList.add('goster'); clearTimeout(bz); bz = setTimeout(() => bildirim.classList.remove('goster'), 4200);
  });
})();
