// index.html üretir: eski sayfadaki onaylı metin ve fiyatlar korunur
const fs = require('fs'), path = require('path'); const K = path.join(__dirname, '..');
const wa = (t) => 'https://wa.me/905071128081?text=' + encodeURIComponent(t), IG = 'https://ig.me/m/kavriva.dijital', yeni = 'target="_blank" rel="noopener"';
const ok = '<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const sss = [
  ['Satış garantisi veriyor musunuz?', 'Hayır. Sonuç; ürün, fiyat, bütçe ve pazara göre değişir. Ne yaptığımızı ve sonuçları açıkça paylaşırız.'],
  ['Site ne kadar sürede hazır olur?', 'Sayfa sayısına ve içeriklerin hazır olmasına göre değişir. Teslim tarihini yazılı teklifte belirtiriz.'],
  ['Alan adı ve barındırma dahil mi?', 'Hayır, ayrıca ödenir. Size uygun seçenekleri anlatır, kurulumda yardımcı oluruz.'],
  ['Reklam görsellerini siz mi hazırlıyorsunuz?', 'Hayır. Görsel ve videolar sizden gelir. Biz kurulumu, hedeflemeyi, bütçe takibini ve raporu yaparız.'],
  ['Reklam hesabı kime ait olur?', 'Size. Şifrenizi istemeyiz; Meta üzerinden yetki verirsiniz ve dilediğiniz zaman kaldırabilirsiniz.'],
  ['Başvuru takibi için yeni bir program öğrenmem gerekir mi?', 'Hayır. Bildirimler e-postanıza gelir. Müşteriyi arayınca e-postadaki "Aradım" düğmesine basarsınız, hatırlatma durur.'],
];
const fiyat = [
  ['Web sitesi', [['Başlangıç', 'Tek sayfa, mobil uyum, WhatsApp ve konum, temel arama ayarları', '7.500 TL'], ['Profesyonel', '5 sayfaya kadar, işletmeye özel tasarım, hizmet ve galeri sayfaları', '12.500 TL'], ['Özel', 'Özel sayfa yapısı, ihtiyaca göre özellikler, yazılı kapsam', "20.000 TL'den"]]],
  ['Meta reklam', [['Reklam kurulumu', 'Hesap düzeni, hedef kitle, ilk kampanya. Tek seferlik', "5.000 TL'den"], ['Reklam yönetimi', 'Kampanya takibi, bütçe kontrolü, iyileştirme, aylık rapor', "12.500 TL'den", 'ayda']]],
  ['Başvuru takibi', [['Kurulum', 'Başvuru formu, e-posta bildirimi, hatırlatma. Tek seferlik', "7.500 TL'den"], ['Aylık bakım', 'Sistemin çalışmasının takibi, küçük düzeltmeler', "2.500 TL'den", 'ayda']]],
];
const eski = fs.readFileSync(path.join(__dirname, 'eski-head.txt'), 'utf8');
const html = `<!doctype html>
<html lang="tr">
${eski.replace('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="v4.css">').replace('"description":"Web sitesi tasarımı ve Meta reklam yönetimi."', '"description":"Web sitesi tasarımı, Meta reklam yönetimi ve başvuru takip sistemi."')}
<body>
<a class="atla" href="#icerik">İçeriğe geç</a>
<header class="ust" id="ust">
  <a class="marka" href="#giris" aria-label="Kavriva Dijital, sayfa başı">Kavriva <i>Dijital</i></a>
  <nav id="menu" aria-label="Ana menü"><a href="#hizmetler">Hizmetler</a><a href="#dene">Sitenizi deneyin</a><a href="#ornekler">Örnekler</a><a href="#yontem">Yöntem</a><a href="#fiyatlar">Fiyatlar</a><a href="#sorular">Sorular</a></nav>
  <a class="dugme kucuk" id="mesaj" href="#iletisim" aria-haspopup="dialog">Mesaj atın</a>
  <button class="mdugme" type="button" aria-expanded="false" aria-controls="menu">Menü</button>
</header>

<main id="icerik">
<section class="sahne" id="giris" aria-label="Kavriva ne yapar">
  <div class="ray"><div class="sabit"><picture><source media="(max-width:700px)" srcset="sahne-telefon.webp"><img class="afis" src="sahne-genis.webp" alt="" fetchpriority="high"></picture><canvas id="tuval" role="img" aria-label="Temsilî çizim: beş dükkânlı bir çarşı. Ortadaki dükkânın kepengi kapalı; sayfa ilerledikçe akşam olur, kepenk açılır ve ışığı yanar."></canvas></div></div>
  <div class="durak giris">
    <div class="yazi">
      <h1><span><b>Sizi arayan,</b></span> <span><b>sizi bulsun.</b></span></h1>
      <p>İşletmenize özel web sitesi kurar, Instagram ve Facebook reklamlarınızı yönetiriz.</p>
      <form id="tabela" autocomplete="off">
        <label for="ad">Ortadaki dükkân sizin. Adını yazın:</label>
        <div><input id="ad" maxlength="24" placeholder="İşletmenizin adı" enterkeyhint="go"><button type="submit">Dükkânı aç</button></div>
      </form>
    </div>
    <a class="asagi" href="#aksam">Aşağı kaydırın, akşam olsun ${ok}</a>
  </div>
  <div class="durak" id="aksam"><div class="yazi"><h2>Akşam oldu, kepenk indi.</h2><p>Müşteriniz ise hâlâ telefonunda arıyor. Sizi bulamazsa, ışığı yanan bir başkasına yazar.</p></div></div>
  <div class="durak" id="hizmetler"><div class="yazi"><h2>Web siteniz, hiç kapanmayan vitrininiz.</h2><p>Telefonda hızlı açılan, ne yaptığınızı anlatan ve tek dokunuşla size ulaştıran site.</p>
    <ul><li>İşletmenize özel tasarım</li><li>Tek dokunuşla WhatsApp, arama ve yol tarifi</li><li>Google'da bulunmanız için temel ayarlar</li></ul>
    <p class="tutar"><b>7.500 TL</b>'den başlar <a href="${wa('Merhaba, web sitesi için bilgi almak istiyorum.')}" ${yeni}>Site için yazın ${ok}</a></p></div></div>
  <div class="durak" id="reklam"><div class="yazi"><h2>Reklam, doğru kişiyi kapınıza getirmek içindir.</h2><p>Instagram ve Facebook reklamınızı kurar, bütçesini takip eder, sonucu sade Türkçeyle raporlarız.</p>
    <ul><li>Beğeni değil, mesaj ve arama odaklı</li><li>Reklam hesabı her zaman sizin</li><li>Aylık anlaşılır rapor</li></ul>
    <p class="tutar">Kurulum <b>5.000 TL</b>'den, yönetim ayda <b>12.500 TL</b>'den <a href="${wa('Merhaba, Meta reklam yönetimi için bilgi almak istiyorum.')}" ${yeni}>Reklam için yazın ${ok}</a></p></div></div>
  <div class="durak" id="basvuru"><div class="yazi"><h2>Yazan müşteri unutulmasın.</h2><p>Sitenizdeki formu dolduran herkes size e-postayla bildirilir. Aramayı unutursanız sistem 30 dakika sonra hatırlatır.</p>
    <ul><li>İşletmenize özel kısa form</li><li>E-postasını yazan müşteriye otomatik ilk cevap</li><li>Bütün başvurular tek listede</li></ul>
    <p class="tutar">Kurulum <b>7.500 TL</b>'den, bakım ayda <b>2.500 TL</b>'den <a href="${wa('Merhaba, başvuru takip sistemi için bilgi almak istiyorum.')}" ${yeni}>Başvuru takibi için yazın ${ok}</a></p></div></div>
</section>

<section class="dene" id="dene">
  <div class="kap">
    <div class="dene-yazi">
      <h2>Siteniz nasıl görünürdü?</h2>
      <p>Adınızı yazın, işinizi seçin. Rengi ve dili işinize göre değişsin.</p>
      <label for="ad2">İşletmenizin adı</label><input id="ad2" maxlength="24" placeholder="İşletmenizin adı" autocomplete="off">
      <div class="secim" role="group" aria-label="İşinizi seçin" id="secim"></div>
      <a class="dugme" id="isteyin" href="${wa('Merhaba, işletmem için örnek site görmek istiyorum.')}" ${yeni}>Bunu benim için hazırlayın ${ok}</a>
      <small>Temsilî örnektir. Yazdığınız ad bu sayfada kalır; düğmeye basarsanız WhatsApp mesajınıza eklenir.</small>
    </div>
    <div class="ekranlar" aria-hidden="true"><div class="pencere"><div class="cubuk"><i></i><i></i><i></i><span id="adres"></span></div><div class="mini" id="genis"></div></div><div class="telefon"><div class="mini" id="dar"></div></div></div>
  </div>
</section>

<section class="ornekler" id="ornekler"><div class="kap">
  <div class="ornek-bas"><h2>Örnek çalışmalar</h2><p>Nasıl çalıştığımızı görmeniz için üç farklı işe site hazırladık. Her birinde müşteriyi harekete geçiren, o işe özel bir bölüm var. <b>İşletmeler hayalîdir</b>; isimler, kişiler ve görseller temsilîdir.</p></div>
  <div class="kartlar"><a class="kart" href="ornekler/mira-dis-klinigi/" target="_blank" rel="noopener"><span class="ekran"><span class="cubuk"><i></i><i></i><i></i></span><img src="ornekler/mira-dis-klinigi/kapak.webp" alt="Mira Diş Kliniği örnek sitesinin ana sayfası" width="960" height="600" loading="lazy"></span><span class="tur">Diş kliniği · örnek</span><h3>Mira Diş Kliniği</h3><p>Dokunulabilir ağız haritası: hasta dişine dokunur, hangi tedavinin konuşulabileceğini görür. Randevu mesajı kendiliğinden yazılır.</p><span class="ac">Siteyi açın <svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a><a class="kart" href="ornekler/filiz-sac-ekimi/" target="_blank" rel="noopener"><span class="ekran"><span class="cubuk"><i></i><i></i><i></i></span><img src="ornekler/filiz-sac-ekimi/kapak.webp" alt="Filiz Saç Ekimi örnek sitesinin ana sayfası" width="960" height="600" loading="lazy"></span><span class="tur">Saç ekimi · örnek</span><h3>Filiz Saç Ekimi</h3><p>Kaydırılabilir saç haritası 7 dökülme evresini gösterir. Ziyaretçi 4 fotoğrafını işaretler, ön değerlendirme mesajı hazırlanır.</p><span class="ac">Siteyi açın <svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a><a class="kart" href="ornekler/hezen-mobilya/" target="_blank" rel="noopener"><span class="ekran"><span class="cubuk"><i></i><i></i><i></i></span><img src="ornekler/hezen-mobilya/kapak.webp" alt="Hezen Mobilya örnek sitesinin ana sayfası" width="960" height="600" loading="lazy"></span><span class="tur">Mobilya atölyesi · örnek</span><h3>Hezen Mobilya</h3><p>Kumaşa dokununca koltuğun rengi değişir. Duvar ölçüsünü girin, koltuğun sığıp sığmadığını plan üzerinde görün.</p><span class="ac">Siteyi açın <svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a></div>
</div></section>

<section class="yontem" id="yontem"><div class="kap">
  <h2>Sürprizsiz iş. Her adım yazılı ve sizin onayınızla.</h2>
  <ol>
    <li><h3>Tanışma</h3><p>Instagram veya WhatsApp'tan yazarsınız. İşletmenizi ve hedefinizi kısaca konuşuruz.</p></li>
    <li><h3>Yazılı teklif</h3><p>Kapsam, toplam tutar ve teslim tarihi işe başlamadan elinize geçer.</p></li>
    <li><h3>Tasarım ve kurulum</h3><p>Sitenizi veya reklam yapınızı kurarız. Onayınız olmadan yayına almayız.</p></li>
    <li><h3>Yayın ve takip</h3><p>Yayına alır, kontrol ederiz. Reklamda düzenli raporla ilerleriz.</p></li>
  </ol>
  <div class="sozler"><p><b>Hesap sizin.</b> Şifrenizi istemeyiz, yetkiyi dilediğinizde kaldırırsınız.</p><p><b>Aracı yok.</b> Sorunuzu yazdığınız kişi, işinizi yapan kişidir.</p><p><b>Boş vaat yok.</b> Sonuç garantisi vermeyiz, nasıl çalıştığımıza söz veririz.</p></div>
</div></section>

<section class="fiyat" id="fiyatlar"><div class="kap">
  <h2>Fiyat listesi kapıda asılı.</h2>
  <div class="liste">${fiyat.map(([g, l]) => `<div class="grup"><h3>${g}</h3><dl>${l.map(([a, d, t, ay]) => `<div><dt>${a}<small>${d}</small></dt><dd>${t}${ay ? `<small>${ay}</small>` : ''}</dd></div>`).join('')}</dl></div>`).join('')}</div>
  <p class="dip">Reklam bütçesi fiyata dahil değildir ve doğrudan Meta'ya ödenir. Alan adı ve barındırma ayrıdır. Kesin tutar, iş başlamadan yazılı teklifte belirtilir.</p>
</div></section>

<section class="analiz" id="analiz"><div class="kap">
  <div><h2>Önce bakalım. Sonra gerekirse konuşalım.</h2><p>İşletmenizin adını ve Instagram hesabınızı yazın. Bir müşterinin sizi internette nasıl gördüğünü inceleyip kısa bir not gönderelim. Ücretsizdir, satın alma zorunluluğu yoktur.</p>
  <div class="dugmeler"><a class="dugme" href="${IG}" ${yeni}>Instagram'dan "ANALİZ" yazın</a><a class="dugme cizgi" href="${wa('Merhaba, ücretsiz dijital durum analizi istiyorum. İşletmem: ')}" ${yeni}>WhatsApp'tan isteyin</a></div></div>
  <ul>${['Aramada ve haritada görünüyor musunuz?', 'Instagram profiliniz ne anlatıyor?', 'Size ulaşmak kaç dokunuş sürüyor?', 'Siteniz telefonda nasıl açılıyor?', 'İlk adım ne olmalı?'].map((t) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.2 5.2L20 6.5"/></svg>${t}</li>`).join('')}</ul>
</div></section>

<section class="sorular" id="sorular"><div class="kap"><h2>Aklınıza takılanlar</h2><div>${sss.map(([s, c]) => `<details><summary>${s}</summary><p>${c}</p></details>`).join('')}</div></div></section>

<section class="son" id="iletisim"><div class="kap">
  <div class="levha" aria-hidden="true"><span id="levha">Sizin işletmeniz</span></div>
  <h2>Işığı birlikte yakalım.</h2><p>Neye ihtiyacınız olduğunu kısaca yazın, yazılı ve net bir teklifle dönelim.</p>
  <div class="dugmeler"><a class="dugme acik" href="${IG}" ${yeni}>Instagram'dan yazın</a><a class="dugme wa" href="${wa('Merhaba, Kavriva sitesinden yazıyorum.')}" ${yeni}>WhatsApp'tan yazın</a></div>
  <p class="eposta">E-posta: <a href="mailto:kavrivadijital@gmail.com">kavrivadijital@gmail.com</a></p>
</div>
</section>
</main>
<footer><div class="kap"><a class="marka" href="#giris">Kavriva <i>Dijital</i></a><p>Dijitalde güçlü bir ilk izlenim.</p><nav aria-label="Alt menü"><a href="gizlilik.html">Gizlilik ve KVKK</a><a href="kosullar.html">Hizmet koşulları</a><a href="https://www.instagram.com/kavriva.dijital/" ${yeni}>@kavriva.dijital</a><a href="mailto:kavrivadijital@gmail.com">E-posta</a></nav><small>© 2026 Kavriva Dijital. Bu sitede çerez veya takip aracı kullanılmaz.</small></div></footer>
<dialog id="panel" aria-labelledby="panel-b"><div class="panel-ic">
  <button type="button" class="kapat" aria-label="Kapat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
  <h2 id="panel-b">Nereden yazmak istersiniz?</h2>
  <a href="${IG}" ${yeni}><b>Instagram</b><span>@kavriva.dijital</span>${ok}</a>
  <a href="${wa('Merhaba, Kavriva sitesinden yazıyorum.')}" ${yeni}><b>WhatsApp</b><span>0507 112 80 81</span>${ok}</a>
  <a href="mailto:kavrivadijital@gmail.com?subject=${encodeURIComponent('Web sitesinden mesaj')}"><b>E-posta</b><span>kavrivadijital@gmail.com</span>${ok}</a>
  <p>İşletmenizin adını ve neye ihtiyacınız olduğunu yazmanız yeterli.</p>
</div></dialog>
<script type="module" src="v4.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(K, 'index.html'), html);
