(() => {
  const d = document, root = d.documentElement;
  root.classList.remove('no-js');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Giriş başlığı
  requestAnimationFrame(() => d.querySelector('.hero')?.classList.add('is-in'));

  // Kaydırınca görünme
  const els = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  } else els.forEach((el) => el.classList.add('is-in'));

  // Üst bar: aşağı kayınca gizle, yukarıda göster
  const top = d.getElementById('top'); let last = 0;
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle('is-scrolled', y > 8);
    const menuOpen = burger.getAttribute('aria-expanded') === 'true';
    top.classList.toggle('is-hidden', !menuOpen && y > 400 && y > last);
    last = y;
    steps();
  };

  // Mobil menü
  const burger = d.querySelector('.burger'), mnav = d.getElementById('mnav');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    mnav.hidden = !open;
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  mnav.addEventListener('click', (e) => { if (e.target.tagName === 'A') setMenu(false); });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Yöntem çizgisi: kaydırma ilerlemesi
  const st = d.querySelector('[data-steps]');
  const steps = () => {
    if (!st) return;
    const r = st.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.6)));
    st.style.setProperty('--p', p.toFixed(3));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // İstanbul saati
  const clock = d.querySelector('[data-clock]');
  const fmt = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
  const tick = () => { if (clock) clock.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 20000);

  // Arama sahnesi: sorgu yazılır, sonuçlar yeniden gelir
  const fig = d.querySelector('.search'), q = d.querySelector('[data-typer]');
  const queries = ['kadıköy diş kliniği', 'yakınımdaki kuaför', 'bursa mobilya mağazası', 'ankara özel ders', 'izmir pastane sipariş'];
  if (fig && q && !calm) {
    let i = 0;
    const type = (text, k = 0) => {
      q.textContent = text.slice(0, k);
      if (k < text.length) setTimeout(() => type(text, k + 1), 55 + Math.random() * 45);
      else setTimeout(() => fig.classList.remove('is-searching'), 380);
    };
    setInterval(() => {
      if (d.hidden) return;
      i = (i + 1) % queries.length;
      fig.classList.add('is-searching');
      setTimeout(() => type(queries[i]), 450);
    }, 4800);
  }

  // DM çubuğu: analiz ve iletişim bölümleri görünürken gizle (aynı çağrı iki kez görünmesin)
  const bar = d.querySelector('[data-dmbar]');
  const hideFor = ['analiz', 'iletisim'].map((id) => d.getElementById(id)).filter(Boolean);
  if (bar) {
    const dm = () => {
      const h = innerHeight;
      bar.classList.toggle('is-hidden', hideFor.some((el) => { const r = el.getBoundingClientRect(); return r.top < h && r.bottom > 0; }));
    };
    addEventListener('scroll', dm, { passive: true }); addEventListener('resize', dm); dm();
  }

  // Yıl
  const yr = d.querySelector('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();
})();
