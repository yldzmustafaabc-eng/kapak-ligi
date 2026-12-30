// Kapak Ligi: oyunun kurallari. Ekranla hicbir baglantisi yok, sayilari buradan degistir.
(function (g) {
  const ROLLER = {
    kaleci: { ad: "Kaleci", is: "Kaleyi korur" },
    tank:   { ad: "Tank",   yener: "golcu",  is: "Golcüyü durdurur" },
    golcu:  { ad: "Golcü",  yener: "kurucu", is: "Kurucuyu ezer, şutu çok iyi" },
    kurucu: { ad: "Kurucu", yener: "hizli",  is: "Hızlıyı okur, yan koridorlara +1" },
    hizli:  { ad: "Hızlı",  yener: "tank",   is: "Tankın yanından geçer" },
  };
  // guc: koridor mucadelesi, sut: isabet, bedel: enerji, refleks: kalecinin uzanma gucu
  // kose: rakipteyken en sevdigi sut bolgesi [x: -1 sol..1 sag, y: 0 alt..1 ust]
  const KARAKTERLER = [
    { id: "buz",      ad: "Ayaz",      rol: "kaleci", aroma: "Nane",         renk: "#7fe0e6", refleks: 8, soz: "Bu kaleye kış geldi.", sevinc: 3 },
    { id: "lastik",   ad: "Lastik",    rol: "kaleci", aroma: "Karpuz",       renk: "#ff5470", refleks: 7, soz: "Uzarım, yetişirim!", sevinc: 0 },
    { id: "kaya",     ad: "Kaya",      rol: "tank",   aroma: "Kola",         renk: "#8a4a34", guc: 8, sut: 3, pas: 3, bedel: 4, kose: [0, 0],   soz: "Geçiş yok.", sevinc: 3 },
    { id: "tosun",    ad: "Tosun",     rol: "tank",   aroma: "Vişne",        renk: "#d32746", guc: 7, sut: 4, pas: 4, bedel: 3, kose: [-1, 0],  soz: "Kafayla açarım o kapıyı.", sevinc: 0 },
    { id: "fisek",    ad: "Fişek",     rol: "hizli",  aroma: "Limon",        renk: "#ffd52e", guc: 5, sut: 6, pas: 5, bedel: 2, kose: [1, 0],   soz: "Beni gördün mü? Göremezsin.", sevinc: 1 },
    { id: "roket",    ad: "Roket",     rol: "hizli",  aroma: "Yeşil elma",   renk: "#7ac52a", guc: 5, sut: 7, pas: 5, bedel: 3, kose: [1, 1],   soz: "Üç, iki, bir... kalkış!", sevinc: 1 },
    { id: "ruzgar",   ad: "Rüzgâr",    rol: "hizli",  aroma: "Yaban mersini", renk: "#4f6bf0", guc: 6, sut: 6, pas: 7, bedel: 3, kose: [-1, 1],  soz: "Esip geçtim bile.", sevinc: 2 },
    { id: "profesor", ad: "Hoca",      rol: "kurucu", aroma: "Üzüm",         renk: "#8b4fd6", guc: 5, sut: 5, pas: 9, bedel: 2, kose: [0, 1],   soz: "Golün formülünü buldum.", sevinc: 3 },
    { id: "usta",     ad: "Usta",      rol: "kurucu", aroma: "Şeftali",      renk: "#ff9d73", guc: 6, sut: 6, pas: 8, bedel: 3, kose: [-1, 0],  soz: "Pas dediğin böyle demlenir.", sevinc: 4 },
    { id: "alev",     ad: "Alev",      rol: "golcu",  aroma: "Portakal",     renk: "#ff7a1a", guc: 6, sut: 9, pas: 5, bedel: 4, kose: [1, 1],   soz: "Kaleci mi? Şimdiden üzgünüm.", sevinc: 2 },
    { id: "kobra",    ad: "Kobra",     rol: "golcu",  aroma: "Nar",          renk: "#e0246a", guc: 5, sut: 8, pas: 6, bedel: 3, kose: [-1, 1],  soz: "Gözlüğümü çıkarmama değmez.", sevinc: 4 },
  ];
  const K = Object.fromEntries(KARAKTERLER.map(k => [k.id, k]));
  const AYAR = { tur: 6, turDk: 15, enerjiTur: 6, enerjiAzami: 9, ustunluk: 3, kurucuDestek: 1, rakipKaptan: .7, kaleYarim: 2.8, kaleBoy: 2.6 };

  /* ---- gelisim: kapakla her oyuncunun tek tek ozelligi artar; 4 gelistirmede rolunun ustaligi acilir ---- */
  const GELISIM = { guc: 2, sut: 3, pas: 3, refleks: 3 }, UCRET = [20, 35, 55];
  const USTALIK = {
    tank:   { ad: "Duvar",    is: "Eşit biten koridoru kazanır" },
    golcu:  { ad: "Bitirici", is: "Şutu neredeyse hiç sapmaz" },
    kurucu: { ad: "Maestro",  is: "Pası tam nişan aldığın yere gider" },
    hizli:  { ad: "Depar",    is: "Kanattan çıkınca kaleciyle karşı karşıya kalır" },
    kaleci: { ad: "Panter",   is: "Çok daha hızlı uçar" },
  };
  const artis = (id, a, gel) => gel?.[id]?.[a] || 0, deger = (id, a, gel) => K[id][a] + artis(id, a, gel);
  const toplam = (id, gel) => ["guc", "sut", "pas", "refleks"].reduce((t, a) => t + artis(id, a, gel), 0);
  const usta = (id, gel) => toplam(id, gel) >= (K[id].rol === "kaleci" ? 3 : 4);
  const ucret = (id, a, gel) => artis(id, a, gel) >= GELISIM[a] ? null : UCRET[artis(id, a, gel)];

  /* ---- lig: kazandikca bir ust rakip ---- zor: hamle akli, art: butun oyuncularina eklenen puan */
  const RAKIPLER = [
    { ad: "Mahalle Karması",   zor: 0.25, art: {  } },
    { ad: "Sahil Takımı",      zor: 0.48, art: { guc: 1 } },
    { ad: "Şimşekler",         zor: 0.60, art: { guc: 2, sut: 1 } },
    { ad: "Gece Vardiyası",    zor: 0.72, art: { guc: 2, sut: 1, refleks: 1 } },
    { ad: "Taş Ocağı",         zor: .79, art: { guc: 2, refleks: 1 } },
    { ad: "Kuzey Yıldızı",     zor: 0.82, art: { guc: 2, pas: 1, refleks: 1 } },
    { ad: "Demir Bilekler",    zor: 0.88, art: { guc: 2, sut: 1, refleks: 1 } },
    { ad: "Altın Kramponlar",  zor: 0.94, art: { guc: 2, sut: 2, refleks: 2 } },
    { ad: "Yenilmezler",       zor: 1.00,   art: { guc: 3, sut: 2, refleks: 2 } },
    { ad: "Efsaneler",         zor: 1.00,   art: { guc: 3, sut: 2, refleks: 3 } },
  ];
  const rakip = n => RAKIPLER[Math.min(n, RAKIPLER.length - 1)];
  const rakipGel = r => Object.fromEntries(KARAKTERLER.map(k => [k.id, r.art]));
  const GOREVLER = [
    { ad: "Pasla gol at",          ok: m => m.st.asist > 0 },
    { ad: "İki kurtarış yap",      ok: m => m.st.kurtaris > 1 },
    { ad: "Rakipten iki top kap",  ok: m => m.st.kes > 1 },
    { ad: "Süper vuruşla gol at",  ok: m => m.st.super > 0 },
    { ad: "Bir golden fazla yeme", ok: m => m.g[1] < 2 },
    { ad: "Çalımla adam geç",    ok: m => m.st.calim > 0 },
    { ad: "Üç gol at",             ok: m => m.g[0] > 2 },
  ];
  const ODUL = { galibiyet: 30, basamak: 5, maglubiyet: 12, gol: 5, asist: 5, gorev: 20, tekrar: 15 };

  /* ---- olaylar: her turda biri cikabilir, iki takimi da ayni etkiler ---- */
  const OLAYLAR = [
    { id: "altin",   ad: "Altın koridor",       is: "bu koridor iki sayılır" },
    { id: "yagmur",  ad: "Yağmur",              is: "tanklar +2 güç", rol: "tank", ek: 2 },
    { id: "kontra",  ad: "Kontra havası",       is: "hızlılar +2 güç", rol: "hizli", ek: 2 },
    { id: "tezahur", ad: "Golcü tezahüratı",    is: "golcüler +2 güç", rol: "golcu", ek: 2 },
    { id: "akil",    ad: "Akıl oyunu",          is: "kurucular +2 güç", rol: "kurucu", ek: 2 },
    { id: "mola",    ad: "Su molası",           is: "iki takıma da +2 enerji", enerji: 2 },
  ];
  const olaySec = (rnd = Math.random, onceki) => { if (rnd() > .65) return null; const l = OLAYLAR.filter(o => o.id !== onceki), o = { ...l[Math.floor(rnd() * l.length)] }; if (o.id === "altin") o.koridor = Math.floor(rnd() * 3); return o; };
  /* ---- taktikler: macta her biri bir kez, turda en fazla bir tane ---- */
  const TAKTIK = {
    kaptan: { ad: "Kaptan", is: "Seçtiğin koridorda oyuncun +2 güç alır.", ek: 2 },
    gozcu:  { ad: "Gözcü",  is: "Rakibin bütün kartlarını açar." },
    ofsayt: { ad: "Ofsayt", is: "Bu tur rakip atağa çıkarsa atağı iptal olur." },
    gazoz:  { ad: "Gazoz",  is: "Hemen +3 enerji verir.", enerji: 3 },
  };

  // Her kartin gucu parca parca doner, ekran bunlari sirayla gosterir.  ek: { olay, kaptan: koridor, rKaptan: koridor }
  function carpis(biz, onlar, gb, go, ek = {}) {
    const guc = (t, r, i, gel, kaptan) => {
      if (!t[i]) return { t: 0, p: [] }; const rol = K[t[i]].rol, p = [["", deger(t[i], "guc", gel)]];
      if (r[i] && ROLLER[rol].yener === K[r[i]].rol) p.push(["üstün", AYAR.ustunluk]);
      let d = 0; for (const j of [i - 1, i + 1]) if (t[j] && K[t[j]].rol === "kurucu") d += AYAR.kurucuDestek; if (d) p.push(["destek", d]);
      if (ek.olay?.rol === rol) p.push(["olay", ek.olay.ek]); if (kaptan === i) p.push(["kaptan", TAKTIK.kaptan.ek]);
      if (rol === "tank" && usta(t[i], gel)) p.push(["duvar", .5]);
      return { t: p.reduce((a, x) => a + x[1], 0), p };
    };
    const koridor = [0, 1, 2].map(i => {
      const A = guc(biz, onlar, i, gb, ek.kaptan), B = guc(onlar, biz, i, go, ek.rKaptan);
      return { a: A.t, b: B.t, pa: A.p, pb: B.p, kat: ek.olay?.id === "altin" && ek.olay.koridor === i ? 2 : 1, kazanan: Math.sign(A.t - B.t), ustun: !biz[i] || !onlar[i] ? 0 : ROLLER[K[biz[i]].rol].yener === K[onlar[i]].rol ? 1 : ROLLER[K[onlar[i]].rol].yener === K[biz[i]].rol ? -1 : 0 };
    });
    const say = y => koridor.reduce((s, k) => s + (k.kazanan === y ? k.kat : 0), 0), sayi = [say(1), say(-1)], net = sayi[0] - sayi[1], top = koridor.reduce((q, k) => q + k.a - k.b, 0), esitlik = !net && sayi[0] > 0 && !!top, taraf = Math.sign(net || (esitlik ? top : 0)), t = taraf > 0 ? biz : onlar, g = taraf > 0 ? gb : go;
    const alan = taraf ? [0, 1, 2].filter(i => koridor[i].kazanan === taraf) : [];
    const vuran = alan.map(i => t[i]).sort((x, y) => deger(y, "sut", g) - deger(x, "sut", g))[0] || null;
    return { koridor, net, sayi, esitlik, taraf, vuran, alan };
  }

  /* ---- pozisyonlar ---- hangi koridorlari aldigin, atagin nasil gelisecegini belirler
     x,z: topun yeri; sav: onundeki savunmaci; sapma: sutun daginikligi; acik: kaleci zor yetisir */
  const POZ = {
    penalti: { ad: "Penaltı",             x: 0,   z: 7.2,  sav: 0, sapma: 1 },
    uzak:    { ad: "Uzaktan şut",         x: 0,   z: 10.5, sav: 2, sapma: 1.25 },
    dar:     { ad: "Dar açı",             x: 3.4, z: 5.6,  sav: 1, sapma: 1 },
    karsi:   { ad: "Karşı karşıya",       x: 0,   z: 6,    sav: 0, sapma: .75, acik: true },
    frikik:  { ad: "Serbest vuruş",       x: 0,   z: 10.2, sav: 3, sapma: .9, duvar: true },
    kafa:    { ad: "Kafa vuruşu",         x: 0,   z: 3.9,  sav: 0, sapma: 1, acik: true },
  };
  function pozisyon(s, dizi, gel, rnd = Math.random) {
    const a = s.alan, yan = a.includes(0) && a.includes(2) ? (rnd() < .5 ? -1 : 1) : a.includes(0) ? -1 : 1;
    if (rnd() < .15) return { tip: "frikik", yan };
    const depar = a.find(i => i !== 1 && K[dizi[i]].rol === "hizli" && usta(dizi[i], gel));
    if (a.length === 3 || depar != null) return { tip: "karsi", yan, depar: depar != null ? dizi[depar] : null };
    return { tip: a.includes(1) ? "merkez" : "kanat", yan };
  }

  function dizilisler(kartlar, enerji) {
    const s = [], sec = [null, ...kartlar];
    for (const a of sec) for (const b of sec) for (const c of sec) {
      const d = [a, b, c].filter(Boolean);
      if (new Set(d).size !== d.length || !d.length) continue;
      if (enerji != null && d.reduce((t, x) => t + K[x].bedel, 0) > enerji) continue;
      s.push([a, b, c]);
    }
    const dolu = s.filter(x => x.every(Boolean));
    return enerji == null && dolu.length ? dolu : s;
  }
  // Bot senin secimini gormez: olasi dizilislerine karsi en iyi hamleyi arar. zorluk 0..1   bilinen: { koridor: kart } gorulen kartlar
  function botHamle(bot, oyuncu, eBot, eOyuncu, zorluk, gBot, gOyuncu, rnd = Math.random, olay, bilinen) {
    const benim = dizilisler(bot, eBot); let senin = dizilisler(oyuncu, eOyuncu); if (bilinen) { const l = senin.filter(o => Object.entries(bilinen).every(([i, id]) => o[i] === id)); if (l.length) senin = l; }
    if (!benim.length) return [null, null, null];
    const ornek = Array.from({ length: 14 }, () => senin[Math.floor(rnd() * senin.length)]).filter(Boolean);
    let en = benim[0], ep = -1e9;
    for (const d of benim) {
      let p = (1 - zorluk) * rnd() * 2.6;
      for (const o of ornek) p += carpis(d, o, gBot, gOyuncu, { olay }).net / ornek.length;
      if (eBot != null) p -= d.reduce((t, x) => t + (x ? K[x].bedel : 0), 0) * .05;
      if (p > ep) { ep = p; en = d; }
    }
    return en;
  }

  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  // Nisan alinan nokta + oyuncunun isabeti = topun gercekten gittigi yer (dunya birimi)
  function sutSapma(nisan, sutPuani, hiz, carpan = 1, rnd = Math.random) {
    const s = (.05 + (10 - Math.min(10, sutPuani)) * .035 + Math.max(0, hiz - .75) * .5) * carpan;
    return { x: nisan.x + gauss(rnd) * s, y: Math.max(.17, nisan.y + gauss(rnd) * s * .7) };
  }
  const pasSapma = (puan, maestro, rnd = Math.random) => maestro ? 0 : gauss(rnd) * (.012 + (10 - Math.min(10, puan)) * .009); // radyan
  const isabet = p => Math.abs(p.x) < AYAR.kaleYarim - .12 && p.y < AYAR.kaleBoy - .12;
  function uzanma(refleks, acik) { const r = .78 + refleks * .045 - (acik ? .2 : 0); return { x: r, y: r * .85 }; }
  const kurtarir = (refleks, dalis, top, acik) => { const u = uzanma(refleks, acik); return ((top.x - dalis.x) / u.x) ** 2 + ((top.y - dalis.y) / u.y) ** 2 < 1; };
  // Bot kaleci: rastgele bir yere niyetlenir, topu gorunce refleksi kadar duzeltir
  function botDalis(refleks, top, hiz, rnd = Math.random) {
    const n = { x: (rnd() * 2 - 1) * 2.1, y: .5 + rnd() * 1.4 }, t = .22 + refleks * .035 - hiz * .22;
    return { x: n.x + (top.x - n.x) * t, y: n.y + (top.y - n.y) * t };
  }
  // Oyuncunun kalecisi: dokundugun yere ancak yetecek vakit varsa ulasir
  function dalisUlas(refleks, panter, bas, hedef, kalan) {
    const u = Math.max(0, Math.min(1, kalan / ((.52 - refleks * .022) * (panter ? .72 : 1))));
    return { x: bas.x + (hedef.x - bas.x) * u, y: bas.y + (hedef.y - bas.y) * u };
  }
  // calim: savunmaci atilmadan once kac saniyen var
  const calimSuresi = (id, zor, gel) => .80 - zor * .30 + (K[id].rol === "hizli" ? .14 : 0) + (deger(id, "pas", gel) - 5) * .015;
  /* ---- rakibin hucumu ---- her atakta bir yol secer, ayni yolu ust uste pek kullanmaz */
  const HUCUM = { merkez: { sut: .22, pas: .42, calim: .36 }, kanat: { sut: .2, orta: .42, calim: .38 }, karsi: { sut: .55, calim: .45 }, frikik: { sut: 1 } };
  const hucumSec = (tip, onceki, rnd = Math.random) => { const l = Object.entries(HUCUM[tip]).map(([a, p]) => [a, a === onceki && a !== "sut" ? p * .4 : p]), t = l.reduce((x, y) => x + y[1], 0); let q = rnd() * t; for (const [a, p] of l) if ((q -= p) <= 0) return a; return l[0][0]; };
  // rakip gercekten firladiktan sonra kac saniyen var; sahte: once obur yana aldatma ihtimali
  const mudahaleSuresi = (id, rakip, zor) => .86 - zor * .30 + (K[id].rol === "tank" ? .06 : 0) - (K[rakip].rol === "hizli" ? .06 : 0), sahte = zor => .25 + zor * .6;
  const ortaPay = zor => .21 - zor * .09; // ortayi uzaklastirmak icin dokunma payi (saniye)
  // sureler (saniye): kart dizme, atakta karar, nisan
  const hamleSuresi = (zor, ilk) => ilk ? 40 : Math.round(24 - zor * 9), KARAR = 6, nisanSuresi = zor => 8 - zor * 3;
  const topSuresi = (sut, zor) => 1.42 - Math.min(11, sut) * .045 - zor * .14; // rakip sutunun havada kaldigi saniye
  function botNisan(id, rnd = Math.random) {
    let k = K[id].kose;
    if (rnd() > .5) k = [[-1, 0], [-1, 1], [0, 0], [0, 1], [1, 0], [1, 1]][Math.floor(rnd() * 6)];
    return { x: k[0] * 2.1, y: k[1] ? 1.95 : .5 };
  }
  function paket(ilk, rnd = Math.random) {
    const sec = r => { const l = KARAKTERLER.filter(k => k.rol === r); return l[Math.floor(rnd() * l.length)].id; };
    const p = ["tank", "kaleci", "hizli", "kurucu", "golcu"].map(sec);
    if (ilk) p[4] = "alev";
    return p;
  }
  g.Kurallar = { ROLLER, KARAKTERLER, K, AYAR, GELISIM, USTALIK, OLAYLAR, olaySec, TAKTIK, calimSuresi, hucumSec, mudahaleSuresi, sahte, ortaPay, hamleSuresi, KARAR, nisanSuresi, RAKIPLER, GOREVLER, ODUL, POZ, artis, deger, toplam, usta, ucret, rakip, rakipGel, pozisyon, carpis, dizilisler, botHamle, sutSapma, pasSapma, isabet, uzanma, kurtarir, botDalis, dalisUlas, topSuresi, botNisan, paket };
})(typeof window === "undefined" ? globalThis : window);
