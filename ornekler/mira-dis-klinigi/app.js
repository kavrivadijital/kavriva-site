(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Yıl */
  $('#yil').textContent = new Date().getFullYear();

  /* Açık / kapalı durumu (İstanbul saatiyle, örnek çalışma saatleri) */
  const saatler = { 0: null, 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [10, 16] };
  const gunAd = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Istanbul', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    const gun = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    const saat = (+p.hour % 24) + (+p.minute) / 60;
    const bugun = saatler[gun];
    const iki = n => String(n).padStart(2, '0') + '.00';
    let yazi;
    if (bugun && saat >= bugun[0] && saat < bugun[1]) {
      yazi = `Açık · ${iki(bugun[1])}'a kadar`;
      $('#durumNokta').classList.add('acik');
    } else if (bugun && saat < bugun[0]) {
      yazi = `Kapalı · Bugün ${iki(bugun[0])}'da açılır`;
    } else {
      let g = gun, i = 0;
      do { g = (g + 1) % 7; i++; } while (!saatler[g]);
      yazi = `Kapalı · ${i === 1 ? 'Yarın' : gunAd[g]} ${iki(saatler[g][0])}'da açılır`;
    }
    $('#durumYazi').textContent = 'Moda, Kadıköy · ' + yazi;
  } catch (e) { /* tarayıcı desteklemezse yalnızca semt yazar */ }

  /* Üst bar ve mobil çubuk */
  const ust = $('#ust'), cubuk = $('#mobilCubuk'), giris = $('#giris');
  const kaydir = () => {
    ust.classList.toggle('kaydi', scrollY > 10);
    const g = giris.getBoundingClientRect().bottom < 0;
    const r = $('#randevu').getBoundingClientRect();
    const randevuGorunur = r.top < innerHeight && r.bottom > 0;
    cubuk.classList.toggle('goster', g && !randevuGorunur);
  };
  addEventListener('scroll', kaydir, { passive: true });
  kaydir();

  /* Mobil menü */
  const menuAc = $('#menuAc'), menu = $('#menu');
  const menuKapat = () => { menu.classList.remove('acik'); ust.classList.remove('menu-acik'); menuAc.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
  menuAc.addEventListener('click', () => {
    const acik = menuAc.getAttribute('aria-expanded') === 'true';
    if (acik) return menuKapat();
    ust.classList.add('menu-acik'); menu.classList.add('acik'); menuAc.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden';
  });
  $$('a', menu).forEach(a => a.addEventListener('click', menuKapat));
  addEventListener('keydown', e => { if (e.key === 'Escape') menuKapat(); });

  /* Kaydırınca belirme */
  const gozcu = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('gorundu'); gozcu.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.belir').forEach(el => gozcu.observe(el));

  /* Tedavi listesi: seçince açılır, görsel değişir */
  const tGorsel = $('#tedaviGorsel');
  const tedaviSec = li => {
    if (li.classList.contains('aktif') && tGorsel.getAttribute('src') === li.dataset.gorsel) return;
    $$('#tedaviListe li').forEach(x => { x.classList.toggle('aktif', x === li); $('button', x).setAttribute('aria-expanded', x === li); });
    if (tGorsel.getAttribute('src') !== li.dataset.gorsel) {
      tGorsel.classList.add('degisiyor');
      setTimeout(() => { tGorsel.src = li.dataset.gorsel; tGorsel.alt = li.dataset.alt; }, 220);
      tGorsel.onload = () => tGorsel.classList.remove('degisiyor');
    }
  };
  $$('#tedaviListe li').forEach(li => {
    $('button', li).addEventListener('click', () => tedaviSec(li));
    li.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) tedaviSec(li); });
  });
  $$('#tedaviListe li').forEach(li => new Image().src = li.dataset.gorsel);

  /* Ağız haritası */
  const svg = $('#agiz'), NS = 'http://www.w3.org/2000/svg';
  const tur = i => (i <= 2 || i >= 13) ? 'buyuk' : (i <= 4 || i >= 11) ? 'kucuk' : 'on';
  const genis = [17, 17, 16, 12, 12, 11, 10, 9, 9, 10, 11, 12, 12, 16, 17, 17];
  const toplam = genis.reduce((a, b) => a + b, 0);
  const bilgiler = {
    on: { bolge: 'Ön dişler', baslik: 'Renk, kırık ya da aralık mı?', metin: 'Ön dişlerde en sık gördüğümüz durumlar estetikle ilgilidir. Muayenede diş yapısına ve diş etine birlikte bakarız.', liste: ['Renk değişikliği: beyazlatmaya uygunluk değerlendirmesi', 'Kırık veya aşınma: kompozit onarım ya da lamina seçenekleri', 'Çapraşıklık: şeffaf plak uygunluğu', 'Soğukta sızlama: hassasiyetin nedeni'], konu: 'Beyazlatma' },
    kucuk: { bolge: 'Küçük azılar', baslik: 'Soğukta, tatlıda sızlıyor mu?', metin: 'Küçük azılarda hassasiyet çoğu zaman erken bir çürüğün ya da eski bir dolgunun işaretidir. Erken yakalanırsa iş küçük kalır.', liste: ['Başlangıç çürüğü: dolgu ile koruma', 'Eskimiş veya kırık dolgunun yenilenmesi', 'Diş eti çekilmesine bağlı hassasiyet'], konu: 'Muayene' },
    buyuk: { bolge: 'Büyük azılar', baslik: 'Çiğnerken ağrı ya da gece zonklama mı?', metin: 'Büyük azılar en çok yük taşıyan dişlerdir. Zonklayan ağrı, çürüğün sinire yaklaştığını gösterebilir; muayene ve röntgenle netleşir.', liste: ['Derin çürük: dolgu ya da kanal tedavisi', 'Çatlak veya kırık diş', 'Eksik diş: implant veya köprü planlaması'], konu: 'Ağrı / acil' },
    yirmi: { bolge: 'Yirmi yaş dişi', baslik: 'Arka tarafta baskı ya da şişlik mi?', metin: 'En arkadaki yirmi yaş dişleri bazen sığacak yer bulamaz. Röntgenle konumuna bakıp çekilmesi gerekip gerekmediğine birlikte karar veririz.', liste: ['Gömülü veya yarı gömülü diş', 'Çevresinde tekrarlayan diş eti iltihabı', 'Komşu dişe baskı'], konu: 'Muayene' },
    dis_eti: { bolge: 'Diş eti', baslik: 'Fırçalarken kanama mı var?', metin: 'Diş eti kanaması çoğu zaman diş taşı ve iltihapla ilgilidir. Erken dönemde temizlik ve doğru fırçalama ile çoğunlukla toparlanır.', liste: ['Diş taşı temizliği', 'Diş eti tedavisi (periodontal tedavi)', 'Ağız kokusunun nedenini bulma'], konu: 'Muayene' }
  };
  const el = (ad, ozellik) => { const e = document.createElementNS(NS, ad); for (const k in ozellik) e.setAttribute(k, ozellik[k]); return e; };
  const cene = (merkezY, ry, bas, son, ust) => {
    const cx = 200, rx = 150;
    // diş eti çizgisi
    const egri = [];
    const yon = son > bas ? 1 : -1;
    for (let a = bas - 4 * yon; yon * a <= yon * (son + 4 * yon); a += 2 * yon) { const t = a * Math.PI / 180; egri.push(`${(cx + (rx + 6) * Math.cos(t)).toFixed(1)},${(merkezY + (ry + 6) * Math.sin(t)).toFixed(1)}`); }
    const eti = el('polyline', { points: egri.join(' '), class: 'dis-eti', tabindex: 0, role: 'button', 'aria-label': (ust ? 'Üst' : 'Alt') + ' diş eti' });
    eti.dataset.tur = 'dis_eti';
    svg.appendChild(eti);
    let birikim = 0;
    genis.forEach((w, i) => {
      const orta = bas + (son - bas) * (birikim + w / 2) / toplam;
      birikim += w;
      const t = orta * Math.PI / 180;
      const x = cx + rx * Math.cos(t), y = merkezY + ry * Math.sin(t);
      const aci = Math.atan2(ry * Math.cos(t), -rx * Math.sin(t)) * 180 / Math.PI;
      const tr = tur(i);
      const kap = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(aci + 90).toFixed(1)})` });
      const yk = tr === 'on' ? 26 : 28;
      const d = el('rect', {
        x: (-w * 0.95).toFixed(1), y: -yk / 2,
        width: (w * 1.9).toFixed(1), height: yk,
        rx: tr === 'on' ? 9 : 12, class: 'dis', tabindex: 0, role: 'button',
        'aria-label': `${ust ? 'Üst' : 'Alt'} çene, ${bilgiler[(i === 0 || i === 15) ? 'yirmi' : tr].bolge.toLowerCase()}`
      });
      d.dataset.tur = (i === 0 || i === 15) ? 'yirmi' : tr;
      d.dataset.grup = tr;
      kap.appendChild(d);
      svg.appendChild(kap);
    });
  };
  cene(210, 170, -168, -12, true);
  cene(232, 170, 168, 12, false);
  svg.appendChild(Object.assign(el('text', { x: 200, y: 150, class: 'yazi' }), { textContent: 'ÜST ÇENE' }));
  svg.appendChild(Object.assign(el('text', { x: 200, y: 300, class: 'yazi' }), { textContent: 'ALT ÇENE' }));

  const hb = $('#haritaBilgi');
  let secilenKonu = null;
  const haritaSec = hedef => {
    const k = hedef.dataset.tur, b = bilgiler[k];
    $$('.dis,.dis-eti', svg).forEach(x => x.classList.remove('secili', 'grup'));
    if (k === 'dis_eti') $$('.dis-eti', svg).forEach(x => x.classList.add('secili'));
    else {
      $$('.dis', svg).forEach(x => { if (x.dataset.grup === hedef.dataset.grup && k !== 'yirmi') x.classList.add('grup'); });
      hedef.classList.add('secili');
    }
    $('#hbBolge').textContent = b.bolge;
    $('#hbBaslik').textContent = b.baslik;
    $('#hbMetin').textContent = b.metin;
    $('#hbListe').innerHTML = b.liste.map((m, i) => `<li style="animation-delay:${i * 70}ms">${m}</li>`).join('');
    $('#hbDugme').hidden = false;
    secilenKonu = b.konu;
    hb.classList.remove('degisti'); void hb.offsetWidth; hb.classList.add('degisti');
  };
  svg.addEventListener('click', e => { const h = e.target.closest('.dis,.dis-eti'); if (h) haritaSec(h); });
  svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.dis,.dis-eti')) { e.preventDefault(); haritaSec(e.target); } });
  $('#hbDugme').addEventListener('click', () => {
    if (!secilenKonu) return;
    const cip = $$('[data-grup="konu"] .cip').find(c => c.textContent === secilenKonu);
    if (cip) cip.click();
  });

  /* Klinik galerisi: masaüstünde kaydırınca yatay akar */
  const kap = $('#galeriKap'), galeri = $('#galeri');
  let yatayAktif = false;
  const galeriKur = () => {
    const uygun = innerWidth > 820 && !azHareket;
    kap.classList.remove('yatay'); kap.style.removeProperty('--yukseklik'); galeri.style.removeProperty('--x');
    yatayAktif = false;
    if (!uygun) return;
    const fazla = galeri.scrollWidth - innerWidth;
    if (fazla <= 0) return;
    kap.style.setProperty('--yukseklik', (fazla + galeri.offsetHeight + 120) + 'px');
    kap.dataset.fazla = fazla;
    kap.classList.add('yatay');
    yatayAktif = true;
    galeriKaydir();
  };
  const galeriKaydir = () => {
    if (!yatayAktif) return;
    const r = kap.getBoundingClientRect();
    const fazla = +kap.dataset.fazla;
    const ilerleme = Math.min(1, Math.max(0, (120 - r.top) / (r.height - galeri.offsetHeight - 120)));
    galeri.style.setProperty('--x', (-fazla * ilerleme) + 'px');
  };
  addEventListener('scroll', () => requestAnimationFrame(galeriKaydir), { passive: true });
  let zaman; addEventListener('resize', () => { clearTimeout(zaman); zaman = setTimeout(galeriKur, 200); });
  addEventListener('load', galeriKur);

  /* Randevu: seçimlere göre WhatsApp mesajı */
  const konular = {
    'Muayene': 'muayene için randevu almak istiyorum.',
    'Ağrı / acil': 'dişimde ağrı var, en kısa zamanda muayene olmak istiyorum.',
    'Beyazlatma': 'diş beyazlatma için muayene olmak istiyorum.',
    'İmplant': 'implant için muayene olmak istiyorum.',
    'Şeffaf plak': 'şeffaf plak tedavisine uygun olup olmadığımı öğrenmek istiyorum.',
    'Çocuğum için': 'çocuğum için randevu almak istiyorum.'
  };
  const zamanlar = { 'Hafta içi sabah': 'Hafta içi sabah benim için uygun.', 'Hafta içi akşam': 'Hafta içi akşam saatleri benim için uygun.', 'Cumartesi': 'Cumartesi benim için uygun.' };
  const mesajKur = () => {
    const k = $('[data-grup="konu"] .secili').textContent, z = $('[data-grup="zaman"] .secili').textContent;
    const m = $('#mesajMetin');
    m.textContent = `Merhaba, ${konular[k]} ${zamanlar[z]}`;
    m.classList.remove('yeni'); void m.offsetWidth; m.classList.add('yeni');
  };
  $$('.cipler').forEach(g => g.addEventListener('click', e => {
    const c = e.target.closest('.cip'); if (!c) return;
    $$('.cip', g).forEach(x => { x.classList.toggle('secili', x === c); x.setAttribute('aria-pressed', x === c); });
    mesajKur();
  }));

  const bildirim = $('#bildirim');
  let bz;
  $('#waDugme').addEventListener('click', () => {
    // Gerçek sitede: open('https://wa.me/90XXXXXXXXXX?text=' + encodeURIComponent(mesaj))
    bildirim.textContent = 'Bu bir örnek sitedir. Gerçek sitede bu düğme, mesaj yazılmış hâlde kliniğin WhatsApp hattını açar.';
    bildirim.classList.add('goster');
    clearTimeout(bz); bz = setTimeout(() => bildirim.classList.remove('goster'), 4200);
  });
})();
