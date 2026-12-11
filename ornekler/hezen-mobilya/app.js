(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  $('#yil').textContent = new Date().getFullYear();

  /* Üst bar, mobil çubuk */
  const ust = $('#ust'), cubuk = $('#mobilCubuk'), giris = $('#giris'), sip = $('#siparis');
  const kaydir = () => {
    ust.classList.toggle('kaydi', scrollY > 10);
    const r = sip.getBoundingClientRect();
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

  /* Belirme */
  const gozcu = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('gorundu'); gozcu.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.belir').forEach(el => gozcu.observe(el));

  /* Kumaş seçici: yeni renk soldan sağa silinerek gelir */
  const ana = $('#koltukGorsel'), gecis = $('#koltukGecis');
  let kumas = 'Ada çayı bukle', mesgul = false;
  $$('.kumaslar button').forEach(b => new Image().src = `gorseller/${b.dataset.g}.webp`); // önceden yükle
  const kumasSec = b => {
    if (mesgul || b.getAttribute('aria-checked') === 'true') return;
    mesgul = true;
    $$('.kumaslar button').forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
    kumas = b.dataset.ad; $('#kumasAd').textContent = kumas;
    gecis.src = `gorseller/${b.dataset.g}.webp`;
    gecis.classList.remove('ac'); void gecis.offsetWidth; gecis.classList.add('ac');
    setTimeout(() => {
      ana.src = gecis.src; ana.alt = `${kumas.replace(' bukle', '')} bukle kumaşlı üçlü koltuk, ceviz sehpa ile`;
      ana.style.animation = 'none';
      requestAnimationFrame(() => { gecis.classList.remove('ac'); mesgul = false; });
    }, 820);
    mesajKur();
  };
  $$('.kumaslar button').forEach((b, i, hepsi) => {
    b.addEventListener('click', () => kumasSec(b));
    b.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const n = hepsi[(i + (e.key === 'ArrowRight' ? 1 : hepsi.length - 1)) % hepsi.length];
      n.focus(); kumasSec(n);
    });
  });

  /* Sığar mı? planı */
  const duvar = $('#duvar'), plan = $('#plan');
  let koltukCm = 220;
  const el = (ad, ozel) => { const n = document.createElementNS(NS, ad); Object.entries(ozel).forEach(([k, v]) => n.setAttribute(k, v)); plan.appendChild(n); return n; };
  // sabit parçalar
  const W = 600, solX = 30, sagX = 570, duvarY = 70;
  const duvarCizgi = el('rect', { x: 0, y: duvarY - 14, width: 0, height: 14, fill: '#d9cfc4' });
  const solKose = el('rect', { x: 0, y: duvarY - 14, width: 10, height: 170, fill: '#d9cfc4' });
  const sagKose = el('rect', { x: 0, y: duvarY - 14, width: 10, height: 170, fill: '#d9cfc4' });
  const koltuk = el('g', {});
  const govde = document.createElementNS(NS, 'rect'), sirt = document.createElementNS(NS, 'rect'), kolS = document.createElementNS(NS, 'rect'), kolD = document.createElementNS(NS, 'rect');
  [govde, sirt, kolS, kolD].forEach(r => { r.setAttribute('class', 'koltuk'); koltuk.appendChild(r); });
  const minderler = el('g', {});
  const olcuCizgi = el('line', { stroke: '#aebcff', 'stroke-width': 1.5 });
  const olcuUcS = el('line', { stroke: '#aebcff', 'stroke-width': 1.5 }), olcuUcD = el('line', { stroke: '#aebcff', 'stroke-width': 1.5 });
  const koltukYazi = el('text', { class: 'olcu-yazi', 'text-anchor': 'middle' });
  const bosS = el('text', { 'text-anchor': 'middle' }), bosD = el('text', { 'text-anchor': 'middle' });
  const duvarYazi = el('text', { 'text-anchor': 'middle', y: duvarY - 26, class: 'olcu-yazi' });
  const renkler = { 'Ada çayı bukle': '#8c9a7c', 'Kiremit bukle': '#a5522f', 'Antrasit bukle': '#55565a', 'Krem bukle': '#e3dccd' };

  const planCiz = () => {
    const dCm = +duvar.value;
    duvar.style.setProperty('--d', ((dCm - 180) / (520 - 180) * 100) + '%');
    $('#duvarYazi').textContent = dCm + ' cm';
    // ölçek: en geniş durumu (520 cm) çizime sığdır
    const olcek = (sagX - solX) / 520;
    const dPx = dCm * olcek, dx = (W - dPx) / 2;
    duvarCizgi.setAttribute('x', dx); duvarCizgi.setAttribute('width', dPx);
    solKose.setAttribute('x', dx - 10); sagKose.setAttribute('x', dx + dPx);
    duvarYazi.setAttribute('x', W / 2); duvarYazi.textContent = `Duvar ${dCm} cm`;

    const kPx = koltukCm * olcek, kx = (W - kPx) / 2, ky = duvarY + 8, derin = 92 * olcek * 1.6;
    const renk = renkler[kumas] || '#8c9a7c';
    const kol = 22 * olcek * 1.3;
    const ayarla = (r, o) => Object.entries(o).forEach(([k, v]) => r.setAttribute(k, v));
    ayarla(sirt, { x: kx, y: ky, width: kPx, height: derin * .28, fill: renk, rx: 6, style: 'filter:brightness(.82)' });
    ayarla(govde, { x: kx, y: ky, width: kPx, height: derin, fill: renk, rx: 8 });
    ayarla(kolS, { x: kx, y: ky, width: kol, height: derin, fill: renk, rx: 8, style: 'filter:brightness(.9)' });
    ayarla(kolD, { x: kx + kPx - kol, y: ky, width: kol, height: derin, fill: renk, rx: 8, style: 'filter:brightness(.9)' });
    minderler.innerHTML = '';
    const adet = koltukCm === 170 ? 2 : koltukCm === 220 ? 3 : 4, ic = kPx - kol * 2, mw = ic / adet;
    for (let i = 0; i < adet; i++) {
      const m = document.createElementNS(NS, 'rect');
      ayarla(m, { x: kx + kol + i * mw + 3, y: ky + derin * .32, width: mw - 6, height: derin * .62, rx: 5, fill: 'rgba(255,255,255,.1)', stroke: 'rgba(0,0,0,.15)' });
      minderler.appendChild(m);
    }
    const oy = ky + derin + 34;
    ayarla(olcuCizgi, { x1: kx, x2: kx + kPx, y1: oy, y2: oy });
    ayarla(olcuUcS, { x1: kx, x2: kx, y1: oy - 8, y2: oy + 8 });
    ayarla(olcuUcD, { x1: kx + kPx, x2: kx + kPx, y1: oy - 8, y2: oy + 8 });
    ayarla(koltukYazi, { x: W / 2, y: oy + 30 }); koltukYazi.textContent = `Koltuk ${koltukCm} cm`;

    const kalan = dCm - koltukCm, yan = Math.floor(kalan / 2);
    const sonuc = $('#sonuc');
    sonuc.classList.remove('dar', 'olmaz');
    if (kalan < 0) {
      sonuc.textContent = `Sığmaz: ${-kalan} cm eksik.`; sonuc.classList.add('olmaz');
      [govde, sirt, kolS, kolD].forEach(r => r.setAttribute('fill', '#ef7a5d'));
      bosS.textContent = ''; bosD.textContent = '';
    } else {
      if (yan < 25) { sonuc.textContent = `Sığar, ama iki yanda yalnızca ${yan} cm kalıyor.`; sonuc.classList.add('dar'); }
      else sonuc.textContent = `Sığar. İki yanda ${yan}'er cm boşluk kalır.`;
      ayarla(bosS, { x: dx + (kx - dx) / 2, y: ky + derin / 2 + 5 }); ayarla(bosD, { x: kx + kPx + (dx + dPx - kx - kPx) / 2, y: ky + derin / 2 + 5 });
      bosS.textContent = yan >= 18 ? yan : ''; bosD.textContent = yan >= 18 ? yan : '';
    }
  };
  duvar.addEventListener('input', () => { planCiz(); mesajKur(); });

  /* Çip grupları */
  $$('.cipler').forEach(g => g.addEventListener('click', e => {
    const c = e.target.closest('.cip'); if (!c) return;
    $$('.cip', g).forEach(x => { x.classList.toggle('secili', x === c); x.setAttribute('aria-pressed', x === c); });
    if (g.dataset.grup === 'kisi') { koltukCm = +c.dataset.cm; planCiz(); }
    mesajKur();
  }));

  /* Atölye adımları: görünen adımın fotoğrafı öne gelir */
  const gorseller = $$('.hikaye-gorsel img'), adimlar = $$('.adim');
  const adimGozcu = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const a = e.target.dataset.a;
    adimlar.forEach(x => x.classList.toggle('aktif', x === e.target));
    gorseller.forEach(g => g.classList.toggle('aktif', g.dataset.a === a));
  }), { rootMargin: '-45% 0px -45% 0px' });
  adimlar.forEach(a => adimGozcu.observe(a));

  /* Ürün bağlantıları sipariş çipini seçer */
  $$('.urun-bag').forEach(a => a.addEventListener('click', () => {
    const c = $$('[data-grup="urun"] .cip').find(x => x.textContent === a.dataset.urun);
    if (c) c.click();
  }));

  /* Mesaj */
  const mesajKur = () => {
    const urun = $('[data-grup="urun"] .secili')?.textContent || 'Defne koltuk';
    const ekle = $('#olcuEkle').checked;
    let m = urun === 'Başka bir parça' ? 'Merhaba, ölçüye göre bir mobilya yaptırmak istiyorum.' : `Merhaba, ${urun} için bilgi almak istiyorum.`;
    if (ekle && urun === 'Defne koltuk') m += ` Duvarım ${duvar.value} cm, ${koltukCm} cm (${koltukCm === 170 ? 2 : koltukCm === 220 ? 3 : 4} kişilik) düşünüyorum. Kumaş: ${kumas.toLowerCase()}.`;
    else if (ekle && urun === 'Ilgın yatak') m += ` Başlık kumaşı ${kumas.toLowerCase()} olabilir.`;
    m += ' Oda fotoğrafını ekliyorum.';
    const p = $('#mesajMetin');
    if (!p) return;
    p.textContent = m; p.classList.remove('yeni'); void p.offsetWidth; p.classList.add('yeni');
  };
  $('#olcuEkle').addEventListener('change', mesajKur);

  const bildirim = $('#bildirim'); let bz;
  $('#waDugme').addEventListener('click', () => {
    // Gerçek sitede: open('https://wa.me/90XXXXXXXXXX?text=' + encodeURIComponent(mesaj))
    bildirim.textContent = 'Bu bir örnek sitedir. Gerçek sitede bu düğme, mesaj yazılmış hâlde atölyenin WhatsApp hattını açar.';
    bildirim.classList.add('goster'); clearTimeout(bz); bz = setTimeout(() => bildirim.classList.remove('goster'), 4200);
  });

  planCiz(); mesajKur();
})();
