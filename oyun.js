// Ekranlar ve mac akisi. Kurallar kurallar.js'te, 3D sahne.js'te.
{
  const { K, KARAKTERLER, ROLLER, AYAR, USTALIK, ODUL } = Kurallar, R = Kurallar, S = Sahne, $ = i => document.getElementById(i), app = $("app");
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  let D = { kol: {}, kadro: [], mac: 0, ses: true, kapak: 0, gel: {}, lig: 0 }, M = null, paket = null, sira = 0;
  try { const k = JSON.parse(localStorage.getItem("kapakligi")); if (k && k.kol) D = { ...D, ...k }; } catch {}
  const kaydet = () => { try { localStorage.setItem("kapakligi", JSON.stringify(D)); } catch {} };
  const arka = t => { const a = $("arka"); a.textContent = t; a.style.fontSize = "100px"; const r = document.createRange(); r.selectNodeContents(a); a.style.fontSize = Math.min(app.clientWidth * .32, 140, 100 * app.clientWidth * .9 / (r.getBoundingClientRect().width || 1)) + "px"; };
  const ekran = (e, yazi = "") => { app.dataset.ekran = e; arka(yazi); };
  // sahneye bos alani bildir: ustte baslik, altta beyaz sayfa
  S.alan = () => { const s = $(app.dataset.ekran), p = s?.querySelector(".sayfa"), b = app.getBoundingClientRect(); return { ust: (+s?.dataset.ust || 0) * Math.min(1, b.height / 760), alt: p ? b.bottom - p.getBoundingClientRect().top + 14 : 0 }; };

  /* ses: dosyasiz, WebAudio */
  let ac = null;
  const ses = f => { if (!D.ses) return; try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); f(ac, ac.currentTime); } catch {} };
  const ton = (f, sure, tip = "triangle", g = .16, gec = 0, f2) => ses((a, t) => { const o = a.createOscillator(), v = a.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t + gec); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + gec + sure); v.gain.setValueAtTime(g, t + gec); v.gain.exponentialRampToValueAtTime(.001, t + gec + sure); o.connect(v).connect(a.destination); o.start(t + gec); o.stop(t + gec + sure); });
  const hisirti = (sure, frek, g) => ses((a, t) => { const n = a.sampleRate * sure, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = frek; f.Q.value = .6; v.gain.setValueAtTime(.001, t); v.gain.linearRampToValueAtTime(g, t + sure * .15); v.gain.exponentialRampToValueAtTime(.001, t + sure); s.connect(f).connect(v).connect(a.destination); s.start(); });
  window.Ses = {
    vur: () => { ton(170, .16, "sine", .5, 0, 50); }, tik: () => ton(520, .07, "triangle", .1), koy: () => ton(240, .1, "sine", .25, 0, 130),
    parla: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, .22, "triangle", .13, i * .07)), gol: () => { hisirti(2.2, 900, .4); [392, 523, 659, 784].forEach((f, i) => ton(f, .3, "square", .05, i * .11)); },
    eyvah: () => { ton(330, .3, "triangle", .15, 0, 200); hisirti(.9, 400, .16); }, duduk: () => { ton(2300, .16, "square", .035); ton(2300, .32, "square", .035, .22); }, carp: () => { ton(110, .14, "square", .12, 0, 60); },
  };

  const bizde = (id, a) => R.deger(id, a, D.gel), yildiz = id => R.usta(id, D.gel), sallan = Math.random;
  const acik = r => { const n = parseInt(r.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150; };
  const renk = id => `--r:${K[id].renk};--y:${acik(K[id].renk) ? "#1d1a19" : "#fff"}`;
  const kartH = (id, o = {}) => { const k = K[id], kl = k.rol === "kaleci", g = o.gel === undefined ? D.gel : o.gel; return `<span class="f"><img src="${S.portre[id]}" alt=""><span class="g">${R.deger(id, kl ? "refleks" : "guc", g)}</span>${o.enerji && !kl ? `<span class="e">${k.bedel}</span>` : ""}${o.sv && R.toplam(id, g) ? `<span class="sv">+${R.toplam(id, g)}</span>` : ""}</span><span class="t"><b>${k.ad}</b>${ROLLER[k.rol].ad}</span>`; };
  const pul = (id, c = "") => `<button class="pul ${c}" data-id="${id}" style="${renk(id)}" aria-label="${K[id].ad}, ${ROLLER[K[id].rol].ad}"><span class="f"><img src="${S.portre[id]}" alt=""></span>${K[id].ad}</button>`;
  const pil = id => `<span class="pil" style="${renk(id)}">${ROLLER[K[id].rol].ad}</span>`;
  const cubuk = (id, gelis) => {
    const l = K[id].rol === "kaleci" ? [["Refleks", "refleks"]] : [["Güç", "guc"], ["Şut", "sut"], ["Pas", "pas"]];
    return `<div class="ozl ${gelis ? "gelis" : ""}" style="${renk(id)}">${l.map(([ad, a]) => { const t = K[id][a], v = bizde(id, a), u = R.ucret(id, a, D.gel); return `<div><span>${ad}</span><span><i style="width:${Math.min(100, t * 10)}%"></i><i class="ek" style="width:${Math.min(10 - Math.min(10, t), v - t) * 10}%"></i></span><b>${v}</b>${gelis ? u == null ? `<em>Tamam</em>` : `<button data-gel="${a}" ${D.kapak < u ? "disabled" : ""} aria-label="${ad} geliştir, ${u} kapak">+1<small>${u}</small></button>` : ""}</div>`; }).join("")}</div>`;
  };
  const kart = (id, o = {}) => `<button class="kart ${o.c || ""}" data-id="${id}" style="${renk(id)}" aria-label="${K[id].ad}, ${ROLLER[K[id].rol].ad}">${kartH(id, o)}</button>`;

  /* ---- ev ---- */
  const saha5 = () => D.kadro.filter(id => K[id].rol !== "kaleci");
  function tamla() { // kadro her zaman 1 kaleci + 4 oyuncu
    const el = Object.keys(D.kol), hepsi = [...new Set([...D.kadro, ...el])].filter(id => K[id]), kl = hepsi.find(id => K[id].rol === "kaleci"), sh = hepsi.filter(id => K[id].rol !== "kaleci").slice(0, 4);
    D.kadro = [kl, ...sh].filter(Boolean); return !!kl && sh.length === 4;
  }
  function ev() {
    S.arKapat(); $("video").hidden = true; const var5 = tamla(), id = var5 ? [...saha5()].sort((a, b) => bizde(b, "sut") - bizde(a, "sut"))[0] : "kobra", k = K[id];
    $("evOyun").hidden = !var5; $("evDemo").className = var5 ? "links" : "iki"; for (const b of [$("bKamerasiz"), $("bEtiket")]) b.className = var5 ? "duz" : "yan";
    $("evGal").textContent = var5 ? `${D.kapak} kapak` : ""; $("bEvMac").textContent = D.mac ? `${D.lig + 1}. basamak maçı` : "Maça çık"; $("evOzl").innerHTML = `<div><b>${bizde(id, "sut")}</b>Şut</div><div><b>${bizde(id, "guc")}</b>Güç</div>`;
    ekran("ev", k.ad); $("evOzl").style.bottom = S.alan().alt + 14 + "px"; S.ev(id);
  }
  function etiketAc() {
    ekran("etiketE"); S.bos(); const c = $("etiketC"), x = c.getContext("2d"), b = document.createElement("canvas"); b.width = 1650; b.height = 1100; S.etiket(b.getContext("2d"), b.width, b.height, OYUN_LINKI);
    x.drawImage(b, 375, 0, 900, 1100, 0, 0, 900, 1100);
  }

  /* ---- AR ---- */
  async function ar(kamera) {
    let gercek = false, neden = "";
    if (kamera) { try { $("video").hidden = false; await S.arAc($("video")); gercek = true; } catch (e) { $("video").hidden = true; neden = "Kamera burada açılamadı, sanal kutuyla devam. "; } }
    ekran("ar"); $("bDesteAc").hidden = true; $("cerceve").hidden = !gercek;
    $("arYazi").textContent = gercek ? "Kutudaki QR'ı çerçeveye al. Kutun yoksa masaya dokun." : neden + "Kutu okunuyor...";
    S.arSahne(gercek, () => { $("cerceve").hidden = true; $("arYazi").textContent = "Alev geldi, yanında 4 arkadaşı daha var!"; setTimeout(() => $("bDesteAc").hidden = false, 900); });
  }
  $("ar").addEventListener("pointerdown", e => { if (!e.target.closest("button")) S.arDokun(e.clientX, e.clientY); });

  /* ---- deste ---- */
  function desteAc() {
    S.arKapat(); $("video").hidden = true; paket = Kurallar.paket(!Object.keys(D.kol).length); sira = 0;
    paket.yeni = paket.map(id => !D.kol[id]); paket.forEach(id => { if (D.kol[id]) D.kapak += ODUL.tekrar; D.kol[id] = (D.kol[id] || 0) + 1; });
    if (D.kadro.length < 5) D.kadro = [paket[1], ...paket.filter((_, i) => i !== 1)];
    kaydet(); paketGoster();
  }
  function paketGoster() {
    const id = paket[sira], k = K[id]; $("noktalar").innerHTML = paket.map((_, i) => `<i class="${i <= sira ? "o" : ""}"></i>`).join("");
    $("paketBilgi").innerHTML = `<div class="kim"><h2>${k.ad}</h2>${pil(id)}</div><p>${k.aroma}. ${paket.yeni[sira] ? "Yeni oyuncu!" : `Tekrar çıktı: +${ODUL.tekrar} kapak.`} <span class="alinti">“${k.soz}”</span></p>${cubuk(id)}
      <button class="ana" id="bSira">${sira < 4 ? "Sıradaki" : "Takımı gör"}</button>`;
    ekran("paket", k.ad); S.kart(id); Ses.parla();
    $("bSira").onclick = () => { Ses.tik(); ++sira < 5 ? paketGoster() : paketOzet(); };
  }
  function paketOzet() {
    $("paketBilgi").innerHTML = `<h2>Takım hazır</h2><div class="besli">${paket.map(id => pul(id)).join("")}</div><button class="ana" id="bSira">Kadroya geç</button>`;
    ekran("paket", "Takım"); S.kadroGoster([paket[4], paket[1], paket[0], paket[2], paket[3]]); Ses.parla();
    $("bSira").onclick = () => kadro();
  }

  /* ---- kadro ---- bir oyuncu vitrinde; Degistir, onun yerine gecebilecekleri acar */
  let vit = null, degis = false;
  function kadro(id) {
    tamla(); kaydet(); vit = D.kadro.includes(id) ? id : D.kadro.includes(vit) ? vit : D.kadro[1]; const kl = K[vit].rol === "kaleci", k = K[vit];
    $("kadroGuc").textContent = `${D.kapak} kapak`; $("kadroAd").innerHTML = `<b>${k.ad}</b>${pil(vit)}`;
    if (!degis) $("kadroSayfa").innerHTML = `${cubuk(vit, true)}<p class="alinti ustalik ${yildiz(vit) ? "var" : ""}"><b>${USTALIK[k.rol].ad}</b> ${USTALIK[k.rol].is}.${yildiz(vit) ? "" : ` ${(kl ? 3 : 4) - R.toplam(vit, D.gel)} geliştirme sonra açılır.`}</p><div class="besli">${D.kadro.map(x => pul(x, x === vit ? "sec" : "")).join("")}</div><div class="iki"><button class="yan" data-is="degis">Değiştir</button><button class="ana" data-is="mac">Maça çık</button></div>`;
    else {
      const uygun = KARAKTERLER.filter(x => (x.rol === "kaleci") === kl && !D.kadro.includes(x.id)).sort((a, b) => !!D.kol[b.id] - !!D.kol[a.id]), var1 = uygun.some(x => D.kol[x.id]);
      $("kadroSayfa").innerHTML = `<p>${var1 ? `${k.ad} yerine kim oynasın?` : `${k.ad} için yedeğin yok. Yeni kutudan çıkabilir.`}</p><div class="kol">${uygun.map(x => D.kol[x.id] ? kart(x.id, { enerji: true, sv: true }) : `<div class="kart yok"><span class="f"><img src="${S.portre[x.id]}" alt=""></span><span class="t">${x.aroma}<br>${ROLLER[x.rol].ad}</span></div>`).join("")}</div><div class="iki"><button class="yan" data-is="geri">Geri</button><button class="koyu" data-is="kutu">Yeni kutu aç</button></div>`;
    }
    ekran("kadro"); S.vitrin(vit);
  }
  $("kadroSayfa").onclick = e => {
    const b = e.target.closest("[data-id],[data-is],[data-gel]"); if (!b) return; const { id, is, gel } = b.dataset;
    if (gel) { const u = R.ucret(vit, gel, D.gel), once = yildiz(vit); if (u == null || D.kapak < u) return; D.kapak -= u; (D.gel[vit] = D.gel[vit] || {})[gel] = R.artis(vit, gel, D.gel) + 1; if (!once && yildiz(vit)) { Ses.gol(); S.kutla(); } else Ses.parla(); return kadro(); }
    Ses.tik();
    if (is === "mac") return macKur(); if (is === "kutu") { degis = false; return ev(); } if (is) { degis = is === "degis"; return kadro(); }
    if (degis) { D.kadro[D.kadro.indexOf(vit)] = id; degis = false; } kadro(id);
  };

  /* ---- mac ---- */
  function macKur() {
    const kar = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), biz = D.kadro.filter(id => K[id].rol !== "kaleci"), kaleci = D.kadro.find(id => K[id].rol === "kaleci");
    const rk = R.rakip(D.lig), sec = r => { const l = kar(KARAKTERLER.filter(k => k.rol === r).map(k => k.id)); return l.find(id => !D.kadro.includes(id)) || l[0]; };
    M = { lig: D.mac > 0, tur: 1, g: [0, 0], e: [0, 0], biz, kaleci, onlar: ["tank", "hizli", "kurucu", "golcu"].map(sec), rk: sec("kaleci"), d: [null, null, null], bot: null, zor: D.mac ? rk.zor : .05, rakip: D.mac ? rk.ad : "Isınma takımı", rg: R.rakipGel(D.mac ? rk : { art: {} }), golcu: null, faz: "plan", cosku: 0, st: { asist: 0, kurtaris: 0, kes: 0, super: 0, gol: 0 }, gorev: D.mac ? D.mac % R.GOREVLER.length : 0 };
    Ses.duduk(); turBasla();
  }
  function turBasla(devam) {
    M.faz = "plan"; M.sec = null;
    if (!devam) { M.d = [null, null, null]; M.e = M.e.map(x => Math.min(AYAR.enerjiAzami, x + AYAR.enerjiTur)); M.bot = Kurallar.botHamle(M.onlar, M.biz, M.lig ? M.e[1] : null, M.lig ? M.e[0] : null, M.zor, M.rg, D.gel); }
    ekran("mac"); S.bos(); macCiz();
    yaz(M.tur > 1 ? `Görev: ${R.GOREVLER[M.gorev].ad.toLocaleLowerCase("tr")}. Orta koridor ara pası, kanatlar orta açtırır.` : M.lig ? "Artık enerji var: güçlü oyuncu daha çok harcar. Harcamadığın sonraki tura kalır." : "Üç koridora birer oyuncu koy. Çok koridor alan atağa çıkar.");
  }
  const yaz = t => { $("macYazi").textContent = t; };
  const harcanan = () => M.d.reduce((t, x) => t + (x ? K[x].bedel : 0), 0);
  function skor() { $("sMac").textContent = $("sSut").textContent = `${M.g[0]} : ${M.g[1]}`; $("macTur").textContent = `${M.rakip}, ${M.tur > AYAR.tur ? "penaltılar" : `${M.tur}. tur / ${AYAR.tur}`}`; document.querySelectorAll(".cosku").forEach(c => { c.innerHTML = `${M.cosku > 2 ? "Süper vuruş hazır" : "Coşku"}${[0, 1, 2].map(i => `<i class="${i < M.cosku ? "d" : ""}"></i>`).join("")}`; }); }
  function macCiz() {
    skor(); const h = harcanan(), kalan = M.e[0] - h;
    $("rakipEl").innerHTML = M.onlar.map(id => `<span class="mini" title="${K[id].ad}, ${ROLLER[K[id].rol].ad}"><img src="${S.portre[id]}" alt="${K[id].ad}"><b>${R.deger(id, "guc", M.rg)}</b></span>`).join("") + (M.lig ? `<span>${M.e[1]} enerji</span>` : "");
    $("saha").innerHTML = [0, 1, 2].map(i => `<div class="kor" data-k="${i}"><div class="yer a"><div class="kapali"></div></div><div class="karsi"></div><div class="yer b ${M.sec && !M.d[i] ? "hedef" : ""}">${M.d[i] ? kart(M.d[i], { enerji: M.lig }) : ["Sol", "Orta", "Sağ"][i]}</div></div>`).join("");
    $("enerji").innerHTML = M.lig ? `<span>Enerji ${kalan}</span>` + Array.from({ length: AYAR.enerjiAzami }, (_, i) => `<i class="${i < kalan ? "d" : i < M.e[0] ? "h" : ""}"></i>`).join("") : ""; $("enerji").hidden = !M.lig;
    $("el").innerHTML = M.biz.map(id => kart(id, { enerji: M.lig, sv: true, c: (M.sec === id ? "sec " : "") + (M.d.includes(id) || (M.lig && K[id].bedel > kalan) ? "soluk" : "") })).join("");
    $("bHazir").disabled = M.faz !== "plan" || !(M.lig ? h : M.d.every(Boolean));
  }
  function yerlestir(id, i) {
    const eski = M.d.indexOf(id), y = [...M.d]; if (eski >= 0) { y[eski] = y[i]; } y[i] = id;
    if (M.lig && y.reduce((t, x) => t + (x ? K[x].bedel : 0), 0) > M.e[0]) { yaz(`Enerjin yetmiyor: ${K[id].ad} ${K[id].bedel} enerji ister.`); M.sec = null; Ses.eyvah(); return macCiz(); }
    M.d = y; M.sec = null; Ses.koy(); const k = K[id], r = ROLLER[k.rol]; yaz(`${k.ad}, ${r.ad}: ${ROLLER[r.yener].ad} karşısında +${AYAR.ustunluk} güç alır.`); macCiz();
  }
  let sr = null;
  $("mac").addEventListener("pointerdown", e => {
    if (!M || M.faz !== "plan") return; const c = e.target.closest(".kart"), i = e.target.closest(".kor")?.dataset.k;
    if (c) { sr = { id: c.dataset.id, x: e.clientX, y: e.clientY, i, el: null }; }
    else if (i != null && M.sec) yerlestir(M.sec, +i);
  });
  addEventListener("pointermove", e => { if (!sr) return; if (!sr.el && Math.hypot(e.clientX - sr.x, e.clientY - sr.y) > 9) { sr.el = document.createElement("div"); sr.el.className = "suruk"; sr.el.innerHTML = kart(sr.id, { enerji: M.lig }); document.body.append(sr.el); } if (sr.el) { sr.el.style.left = e.clientX + "px"; sr.el.style.top = e.clientY + "px"; } });
  addEventListener("pointercancel", () => { sr?.el?.remove(); sr = null; });
  addEventListener("pointerup", e => {
    if (!sr) return; const { id, i, el } = sr; sr = null; el?.remove(); if (!M || M.faz !== "plan") return;
    if (el) { const h = document.elementFromPoint(e.clientX, e.clientY)?.closest(".kor"); if (h) return yerlestir(id, +h.dataset.k); if (M.d.includes(id)) M.d[M.d.indexOf(id)] = null; return macCiz(); }
    if (i != null && M.sec && M.sec !== id) return yerlestir(M.sec, +i);
    if (M.d.includes(id)) { M.d[M.d.indexOf(id)] = null; Ses.tik(); return macCiz(); }
    M.sec = M.sec === id ? null : id; Ses.tik(); if (M.sec) yaz(`${K[id].ad} hangi koridora gitsin?`); macCiz();
  });
  // Klavye: Enter kart secer, 1-2-3 koridora koyar
  $("mac").addEventListener("keydown", e => { const id = document.activeElement?.dataset?.id; if (M?.faz === "plan" && id && "123".includes(e.key)) yerlestir(id, e.key - 1); });

  async function hazir() {
    if (M.faz !== "plan") return; M.faz = "acil"; M.sec = null; macCiz(); if (M.lig) { M.e[0] -= harcanan(); M.e[1] -= M.bot.reduce((t, x) => t + (x ? K[x].bedel : 0), 0); }
    const s = R.carpis(M.d, M.bot, D.gel, M.rg), kor = [...document.querySelectorAll(".kor")]; yaz("Kartlar açılıyor...");
    for (let i = 0; i < 3; i++) {
      await bekle(420); const k = s.koridor[i], a = kor[i].querySelector(".a"), b = kor[i].querySelector(".b"); a.innerHTML = M.bot[i] ? kart(M.bot[i], { enerji: M.lig, gel: M.rg }) : "Boş"; Ses.tik();
      await bekle(380); for (const [y, p] of [[a, "26px"], [b, "-26px"]]) { const c = y.firstElementChild; if (c) { c.style.setProperty("--y", p); c.classList.add("git"); } }
      Ses.carp(); await bekle(170); kor[i].classList.add("k" + k.kazanan); kor[i].querySelector(".karsi").innerHTML = `<b class="${k.kazanan < 0 ? "k" : ""}">${Math.floor(k.b)}</b><b class="${k.kazanan > 0 ? "k" : ""}">${Math.floor(k.a)}</b>`; (k.kazanan > 0 ? b : k.kazanan < 0 ? a : { firstElementChild: null }).firstElementChild?.classList.add("sec"); [k.kazanan > 0 ? a : b].forEach(y => k.kazanan && y.firstElementChild?.classList.add("soluk"));
      if (k.ustun) yaz(k.ustun > 0 ? `${K[M.d[i]].ad}, ${ROLLER[K[M.bot[i]].rol].ad} karşısında üstün: +${AYAR.ustunluk}` : `${K[M.bot[i]].ad}, ${ROLLER[K[M.d[i]].rol].ad} karşısında üstün: +${AYAR.ustunluk}`);
    }
    await bekle(600); if (s.koridor.some(k => k.ustun > 0 && k.kazanan > 0)) coskuArt();
    const pz = s.taraf ? R.pozisyon(s, s.taraf > 0 ? M.d : M.bot, s.taraf > 0 ? D.gel : M.rg) : null;
    yaz(!s.taraf ? "Orta saha kilitlendi, atak yok." : `${s.taraf > 0 ? "Atak senin" : "Atak rakibin"}: ${{ frikik: "serbest vuruş!", karsi: pz.depar ? `${K[pz.depar].ad} depar attı!` : "savunma dağıldı!", merkez: "ortadan geliniyor.", kanat: "kanattan geliniyor." }[pz.tip]}`); skor(); await bekle(1400);
    if (s.taraf > 0) await atak(s, pz); else if (s.taraf) await savun(s, pz);
    if (Math.max(...M.g) >= AYAR.golSiniri || (M.tur >= AYAR.tur && M.g[0] !== M.g[1])) return bitir();
    if (++M.tur > AYAR.tur) return penaltilar();
    turBasla();
  }
  async function penaltilar() {
    const sirala = (a, g) => [...a].sort((x, y) => R.deger(y, "sut", g) - R.deger(x, "sut", g)), a = sirala(M.biz, D.gel), b = sirala(M.onlar, M.rg);
    for (let i = 0; M.g[0] === M.g[1]; i++) { await sut(a[i % 4], "penalti"); await kurtar(b[i % 4], "penalti"); }
    bitir();
  }

  /* ---- atak ---- pozisyona gore karar: hemen vur ya da paslas */
  let cozNisan = null; const coskuArt = () => { M.cosku = Math.min(3, M.cosku + 1); };
  const kaos = () => .8 + M.zor * .75; // savunmanin hizi
  const de = t => { $("sutYazi").textContent = t; $("sutYazi").style.visibility = t ? "" : "hidden"; };
  function sahneAc(ad) { M.faz = "sut"; ekran("sut"); skor(); $("buyuk").className = ""; $("secim").hidden = true; $("parmak").hidden = true; $("sutAd").textContent = ad; }
  async function buyuk(t, iyi, ms = 1500) { const b = $("buyuk"); b.textContent = t; b.style.color = iyi ? "#b4124a" : "#1d1a19"; b.style.fontSize = t.length > 9 ? "clamp(38px,11vw,62px)" : ""; b.className = "v"; await bekle(ms); b.className = ""; }
  const sec2 = (a, b) => new Promise(r => { $("secim").innerHTML = [a, b].map((x, i) => `<button class="${i ? "ana" : "koyu"}">${x[0]}<small>${x[1]}</small></button>`).join(""); $("secim").hidden = false; [...$("secim").children].forEach((b, i) => b.onclick = () => { Ses.tik(); $("secim").hidden = true; r(i); }); });
  const kar4 = (l, n) => [...l].map(x => [sallan(), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  async function atak(s, pz) {
    if (pz.tip === "frikik") return sut(enIyi(M.biz, "sut"), "frikik", { yan: pz.yan });
    if (pz.tip === "karsi") return sut(pz.depar || s.vuran, "karsi");
    const kanat = pz.tip === "kanat", veren = kanat ? enIyi(s.alan.filter(i => i !== 1).map(i => M.d[i]), "pas") : enIyi(s.alan.map(i => M.d[i]), "pas"), solo = kanat ? "dar" : "uzak", vuran = kanat ? veren : s.vuran;
    sahneAc(kanat ? `${K[veren].ad} kanatta` : `${K[veren].ad} ortada`); S.sutSahnesi(vuran, M.rk, { poz: solo, yan: pz.yan, sav: kar4(M.onlar, 2), hiz: kaos() });
    de(kanat ? "Dar açıdan mı vurursun, ortalar mısın?" : "Uzaktan mı vurursun, arkadaşını mı kaçırırsın?");
    const digerleri = M.biz.filter(x => x !== veren), c = await sec2(["Kendin vur", kanat ? "Dar açı, önünde bir savunmacı" : "Uzak, önünde iki savunmacı"], kanat ? ["Orta aç", "Kafa vuruşu, zamanlama ister"] : ["Ara pası", "Tutarsa kaleciyle karşı karşıya"]);
    if (!c) return sut(vuran, solo, { yan: pz.yan });
    if (kanat) return kafa(veren, enIyi(digerleri, "sut"), pz.yan);
    const alan = [...digerleri].sort((a, b) => bizde(b, "sut") - bizde(a, "sut")).slice(0, 2);
    sahneAc(`${K[veren].ad} pas veriyor`); S.pasSahnesi({ veren, alan, sav: kar4(M.onlar, M.zor > .55 ? 3 : 2), hiz: kaos(), bizim: true }); de("Toptan koşan arkadaşına doğru çek. Koştuğu yerin önüne at!");
    await bekle(500); parmak(); const n = await new Promise(r => cozNisan = { tip: "pas", r }); $("parmak").hidden = true; de("");
    const y = await S.pasVer(n, R.pasSapma(bizde(veren, "pas"), yildiz(veren) && K[veren].rol === "kurucu"));
    if (y.tip !== "tamam") { Ses.eyvah(); return buyuk(y.tip === "kesildi" ? "Kesildi!" : "Pas kaçtı!", false); }
    Ses.parla(); await buyuk("Harika pas!", true, 700); return sut(y.id, "karsi", { asist: veren });
  }
  const enIyi = (l, a) => [...l].sort((x, y) => bizde(y, a) - bizde(x, a))[0];
  function parmak() { const t = S.topEkran(), b = app.getBoundingClientRect(); $("parmak").style.left = t.x - b.left + "px"; $("parmak").style.top = t.y - b.top + "px"; $("parmak").hidden = false; }

  // Oyuncunun sutu: suruklenen yol = nisan + falso
  async function sut(vuran, poz, o = {}) {
    const p = R.POZ[poz], rf = R.deger(M.rk, "refleks", M.rg); sahneAc(`${K[vuran].ad}, ${p.ad.toLocaleLowerCase("tr")}`); S.sutSahnesi(vuran, M.rk, { poz, yan: o.yan, sav: kar4(M.onlar, p.sav), hiz: kaos() });
    const sup = M.cosku > 2; de((sup ? "Süper vuruş! " : "") + { penalti: "Toptan kaleye doğru çek, nişan aldığın yerde bırak.", uzak: "Savunmacıların arası açılınca vur!", dar: "Parmağını kavisli çek, top falso alsın.", karsi: "Kaleci açıldı, köşeyi bul!", frikik: "Barajın üstünden aşır ya da kavisle dolan." }[poz]);
    await bekle(650); parmak(); const n = await new Promise(r => cozNisan = { tip: "sut", r }); $("parmak").hidden = true; de("");
    const top = R.sutSapma(n, bizde(vuran, "sut"), n.hiz, sup ? .1 : p.sapma * (yildiz(vuran) && K[vuran].rol === "golcu" ? .5 : 1)), dalis = R.botDalis(Math.max(0, rf - (sup ? 5 : 0)), top, n.hiz);
    if (sup) { M.cosku = 0; skor(); Ses.parla(); }
    const sonuc = await S.sutCek(top, n.egri, (sup ? .8 : 1) * (1 - n.hiz * .38) * (p.z > 9 ? 1.2 : 1), dalis, () => !R.isabet(top) ? "disari" : R.kurtarir(rf - (sup ? 3 : 0), dalis, top, p.acik) ? "kurtaris" : "gol");
    return bizimSonuc(sonuc, vuran, { ...o, sup });
  }
  async function bizimSonuc(sonuc, vuran, o) {
    if (sonuc !== "gol") { Ses.eyvah(); return buyuk({ kurtaris: "Kurtardı!", disari: "Dışarı!", blok: "Savunma!", iska: "Iska!" }[sonuc], false); }
    M.g[0]++; M.golcu = vuran; M.st.gol++; if (o.asist) { M.st.asist++; coskuArt(); } if (o.sup) M.st.super++; skor(); Ses.gol(); await buyuk("Gol!", true, 1050);
    S.golSevinci(vuran); if (o.asist) de(`Asist: ${K[o.asist].ad}`); await bekle(2700); de("");
  }
  async function kafa(veren, vuran, yan) {
    sahneAc(`${K[veren].ad} ortalıyor`); S.sutSahnesi(vuran, M.rk, { poz: "kafa", yan }); de(`Halka kapanınca kaleye dokun, ${K[vuran].ad} oraya kafa atar.`); await bekle(1500);
    const rf = R.deger(M.rk, "refleks", M.rg), iska = S.ortaAc(yan, 1.35 - M.zor * .35), n = await Promise.race([iska, new Promise(r => cozNisan = { tip: "kafa", r })]); cozNisan = null; de("");
    if (n === "iska") return bizimSonuc("iska", vuran, {});
    const hata = Math.abs(n.hata) * (1.15 - bizde(veren, "pas") * .05); if (Math.abs(n.hata) > .34) return bizimSonuc("iska", vuran, {}); if (hata < .07) coskuArt();
    const top = R.sutSapma(n, bizde(vuran, "sut"), .6, 1 + hata * 9), dalis = R.botDalis(rf, top, .8 - hata);
    return bizimSonuc(await S.sutCek(top, 0, .5, dalis, () => !R.isabet(top) ? "disari" : R.kurtarir(rf, dalis, top, true) ? "kurtaris" : "gol", true), vuran, { asist: veren });
  }

  /* ---- savunma ---- pasi kes, olmazsa topu havada gor ve kaleciyi ucur */
  async function savun(s, pz) {
    let poz = { frikik: "frikik", karsi: "karsi", merkez: "uzak", kanat: "dar" }[pz.tip], vuran = pz.depar || s.vuran;
    if ((pz.tip === "merkez" || pz.tip === "kanat") && sallan() < .4 + M.zor * .25) {
      const veren = s.alan.map(i => M.bot[i]).sort((a, b) => K[b].pas - K[a].pas)[0], alan = M.onlar.filter(x => x !== veren), kesen = enIyi(M.d.filter(Boolean).length ? M.d.filter(Boolean) : M.biz, "guc"), i = Math.floor(sallan() * 3);
      sahneAc(`${K[veren].ad} pas arıyor`); S.pasSahnesi({ veren, alan, sav: [kesen], bizim: false }); de("Pas kime gidiyor? Top ayaktan çıkınca o oyuncuya dokun!"); await bekle(1500 + sallan() * 900);
      const y0 = S.rakipPas(i, 1.15 - M.zor * .33 - R.deger(veren, "pas", M.rg) * .015); cozNisan = { tip: "kes" }; const y = await y0; cozNisan = null; de("");
      if (y.tip === "kesildi") { M.st.kes++; coskuArt(); if (M.lig) M.e[0] = Math.min(AYAR.enerjiAzami, M.e[0] + 1); Ses.parla(); return buyuk("Kestin!", true); }
      vuran = y.id; poz = "karsi"; await buyuk("Pas geçti!", false, 700);
    }
    return kurtar(vuran, poz, pz.yan);
  }
  async function kurtar(vuran, poz, yan) {
    const kl = M.kaleci, rf = bizde(kl, "refleks"), c = K[vuran].kose, sutu = R.deger(vuran, "sut", M.rg), p = R.POZ[poz]; sahneAc(`${K[vuran].ad}, ${p.ad.toLocaleLowerCase("tr")}`); S.sutSahnesi(vuran, kl, { poz, yan, sav: p.duvar ? kar4(M.biz, 3) : [] });
    de(`Top havadayken gittiği yere dokun! ${K[vuran].ad} en çok ${["sol", "orta", "sağ"][c[0] + 1]} ${c[1] ? "üst" : "alt"} köşeyi sever.`); await bekle(1900 + sallan() * 900);
    let top = R.sutSapma(R.botNisan(vuran), sutu, .6, .8), dalis = null; if (p.duvar) top.y = Math.max(1.75, top.y);
    const egri = (sallan() - .5) * (1.5 + M.zor * 3), sure = R.topSuresi(sutu, M.zor) * ({ karsi: .88, uzak: 1.12, frikik: 1.12 }[poz] || 1);
    const bitti = S.sutCek(top, egri, sure, null, () => !R.isabet(top) ? "disari" : dalis && R.kurtarir(rf, dalis, top, false) ? "kurtaris" : "gol"); S.ipucu(.12 + M.zor * .55);
    cozNisan = { tip: "dal", r: h => { const d = S.dalisYap(h); if (d) dalis = R.dalisUlas(rf, yildiz(kl), d.bas, h, d.kalan); } };
    const sonuc = await bitti; cozNisan = null; de("");
    if (sonuc === "gol") { M.g[1]++; M.rGolcu = vuran; skor(); Ses.eyvah(); return buyuk(dalis ? "Gol yedin!" : "Uçmadın!", false, 1700); }
    if (sonuc === "kurtaris") { M.st.kurtaris++; coskuArt(); skor(); Ses.parla(); } return buyuk(sonuc === "kurtaris" ? "Kurtardın!" : "Dışarı!", true);
  }
  let cek = null;
  $("sut").addEventListener("pointerdown", e => {
    if (!cozNisan || e.target.closest("button")) return; const tip = cozNisan.tip;
    if (tip === "sut" || tip === "pas") { $("parmak").hidden = true; cek = { n: [[e.clientX, e.clientY, e.timeStamp]] }; return; }
    if (tip === "kes") { if (S.pasKes(e.clientX, e.clientY)) Ses.tik(); return; }
    const p = S.kaledeNokta(e.clientX, e.clientY); if (!p) return; const h = { x: Math.max(-2.6, Math.min(2.6, p.x)), y: Math.max(.3, Math.min(2.3, p.y)) }, c = cozNisan; Ses.tik();
    if (tip === "kafa") { const t = S.ortaVur(); cozNisan = null; if (t == null) return; c.r({ ...h, hata: t }); } else c.r(h);
  });
  const cekis = () => { // parmak yolunun kavisi ve hizi
    const n = cek.n, a = n[0], b = n[n.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.hypot(dx, dy) || 1; let eg = 0; for (const p of n) { const q = ((p[0] - a[0]) * -dy + (p[1] - a[1]) * dx) / u; if (Math.abs(q) > Math.abs(eg)) eg = q; }
    const son = n.filter(p => b[2] - p[2] < 140), c = son[0], h = Math.hypot(b[0] - c[0], b[1] - c[1]) / Math.max(16, b[2] - c[2]); return { u, yukari: -dy, egri: Math.max(-3, Math.min(3, eg / u * 9)), hiz: Math.max(.45, Math.min(1, .45 + h * .35)) };
  };
  $("sut").addEventListener("pointermove", e => { if (!cek) return; cek.n.push([e.clientX, e.clientY, e.timeStamp]); if (cozNisan?.tip === "pas") return S.pasNisan(cekis().yukari > 25 ? S.yerdeNokta(e.clientX, e.clientY) : null); const p = S.kaledeNokta(e.clientX, e.clientY), c = cekis(); if (p && c.yukari > 40) S.nisanGoster({ x: p.x, y: Math.max(.17, p.y) }, c.egri); else S.nisanGoster(null); });
  const birak = () => { if (!cek) return; const n = cek.n, b = n[n.length - 1], c = cekis(); let p = S.kaledeNokta(b[0], b[1]); cek = null;
    if (cozNisan?.tip === "pas") { p = S.yerdeNokta(b[0], b[1]); S.pasNisan(null); if (p && c.yukari > 25 && p.z < 12) { const z = cozNisan; cozNisan = null; z.r(p); } else $("parmak").hidden = false; return; } if (!cozNisan || !p || c.yukari < 40) { S.nisanGoster(null); if (cozNisan) { $("parmak").hidden = false; $("sutYazi").textContent = "Biraz daha uzun çek: toptan kalenin içine kadar."; } return; } const z = cozNisan; cozNisan = null; z.r({ x: p.x, y: Math.max(.17, p.y), egri: c.egri, hiz: c.hiz }); };
  $("sut").addEventListener("pointerup", birak); addEventListener("pointercancel", () => { if (cek) { cek = null; S.nisanGoster(null); } });

  function bitir() {
    const iyi = M.g[0] > M.g[1], gorev = R.GOREVLER[M.gorev], tamam = gorev.ok(M), son = D.lig >= R.RAKIPLER.length - 1, l = [[iyi ? "Galibiyet" : "Maç", iyi ? ODUL.galibiyet + D.lig * ODUL.basamak : ODUL.maglubiyet]];
    if (M.st.gol) l.push([`${M.st.gol} gol`, M.st.gol * ODUL.gol]); if (M.st.asist) l.push([`${M.st.asist} asist`, M.st.asist * ODUL.asist]); l.push([gorev.ad, tamam ? ODUL.gorev : 0]);
    const t = l.reduce((a, x) => a + x[1], 0); D.kapak += t; if (iyi) { D.gal = (D.gal || 0) + 1; if (M.lig && !son) D.lig++; } D.mac++; kaydet(); M.faz = "son";
    $("sonBas").textContent = `${iyi ? "Kazandın" : "Kaybettin"} ${M.g[0]}:${M.g[1]}`;
    $("sonOdul").innerHTML = l.map(([a, v]) => `<li class="${v ? "" : "yok"}"><span>${a}</span><b>${v ? "+" + v : "Olmadı"}</b></li>`).join("") + `<li class="top"><span>Toplam ${D.kapak} kapağın var</span><b>+${t}</b></li>`;
    $("sonYazi").textContent = iyi && M.lig && son ? "Ligin zirvesindesin. Efsaneler rövanş istiyor!" : `Sıradaki rakip: ${R.rakip(D.lig).ad}. ${iyi ? "Daha zorlu geliyorlar." : "Kapaklarınla oyuncularını geliştir."}`;
    ekran("son", `${M.g[0]}\u2003${M.g[1]}`); S.macSonu(iyi ? M.golcu || M.biz[0] : M.kaleci, iyi); iyi ? Ses.gol() : Ses.eyvah();
  }

  /* ---- dugmeler ---- */
  const bas = (i, f) => $(i).addEventListener("click", () => { Ses.tik(); f(); });
  bas("bOkut", () => ar(true)); bas("bKamerasiz", () => ar(false)); bas("bEtiket", etiketAc); bas("bEtiketKapat", ev); bas("bDevam", () => kadro()); bas("bEvMac", macKur); bas("bArCik", ev); bas("bDesteAc", desteAc); bas("bHazir", hazir); bas("bTekrar", macKur); bas("bKadroya", () => kadro());
  const sesCiz = () => { $("bSes").classList.toggle("kapali", !D.ses); $("bSes").setAttribute("aria-label", D.ses ? "Sesi kapat" : "Sesi aç"); };
  $("bSes").onclick = () => { D.ses = !D.ses; kaydet(); sesCiz(); }; sesCiz();

  window.claude?.hot?.snapshot?.(() => ({ D, M: M && M.faz === "plan" ? M : null }));
  async function basla(d) {
    try {
      await Promise.race([Promise.all([600, 700, 800].map(w => document.fonts.load(w + " 40px Sora", "Kğş"))), bekle(2500)]);
      await S.kur($("gl"), p => { $("yuk").style.width = 4 + p * 96 + "%"; });
      if (d?.D) D = d.D; if (d?.M) { M = d.M; turBasla(true); } else ev();
    } catch (e) { console.error(e); $("yukYazi").textContent = "Oyun açılamadı. Bağlantını kontrol edip sayfayı yenile."; }
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(basla) : basla(window.claude?.hot?.data);
  window.__oyun = { get M() { return M; }, get D() { return D; } };
}
