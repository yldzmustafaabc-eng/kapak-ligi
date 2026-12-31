// Ekranlar ve mac akisi. Kurallar kurallar.js'te, 3D sahne.js'te.
{
  const { K, KARAKTERLER, ROLLER, AYAR, USTALIK, ODUL } = Kurallar, R = Kurallar, S = Sahne, $ = i => document.getElementById(i), app = $("app");
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  let D = { kol: {}, kadro: [], mac: 0, ses: true, kapak: 0, gel: {}, lig: 0 }, M = null, paket = null, sira = 0;
  try { const k = JSON.parse(localStorage.getItem("kapakligi")); if (k && k.kol) D = { ...D, ...k }; } catch {}
  const kaydet = () => { try { localStorage.setItem("kapakligi", JSON.stringify(D)); } catch {} };
  const para = n => `<i></i>${n}<span class="gizli"> kapak</span>`;
  const arka = t => { const a = $("arka"); a.textContent = t; a.style.fontSize = "100px"; const r = document.createRange(); r.selectNodeContents(a); a.style.fontSize = Math.min(app.clientWidth * .32, 140, 100 * app.clientWidth * .9 / (r.getBoundingClientRect().width || 1)) + "px"; };
  const ekran = (e, yazi = "") => { app.dataset.ekran = e; arka(yazi); };
  // sahneye bos alani bildir: ustte baslik, altta beyaz sayfa
  S.alan = () => { const s = $(app.dataset.ekran), p = s?.querySelector(".sayfa"), b = app.getBoundingClientRect(); return { ust: (+s?.dataset.ust || 0) * Math.min(1, b.height / 760), alt: p ? b.height - p.offsetTop + (p.querySelector(".kurdele") ? 34 : 14) : 0 }; };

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

  const BOS = {}, GEL = () => M?.net && M.faz !== "son" ? BOS : D.gel, canli = () => !!M?.net && Ag.canli;
  const bizde = (id, a) => R.deger(id, a, GEL()), yildiz = id => R.usta(id, GEL()), sallan = Math.random;
  const acik = r => { const n = parseInt(r.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150; };
  const renk = id => `--r:${K[id].renk};--y:${acik(K[id].renk) ? "#1d1a19" : "#fff"}`;
  const TR = { b: "--r:#e01a5c;--y:#fff", o: "--r:#1660cf;--y:#fff" }, yuz = (id, t) => S.portre[t ? id + "|" + t : id] || S.portre[id]; // t: "b" senin takimin, "o" rakip
  const kartH = (id, o = {}) => { const k = K[id], kl = k.rol === "kaleci", g = o.gel === undefined ? GEL() : o.gel; return `<span class="f"><img src="${yuz(id, o.t)}" alt=""><span class="g">${R.deger(id, kl ? "refleks" : "guc", g)}</span>${o.enerji && !kl ? `<span class="e">${k.bedel}</span>` : ""}${o.sv && R.toplam(id, g) ? `<span class="sv">+${R.toplam(id, g)}</span>` : ""}</span><span class="t"><b>${k.ad}</b>${ROLLER[k.rol].ad}</span>`; };
  const pul = (id, c = "") => `<button class="pul ${c}" data-id="${id}" style="${renk(id)}" aria-label="${K[id].ad}, ${ROLLER[K[id].rol].ad}"><span class="f"><img src="${S.portre[id]}" alt=""></span>${K[id].ad}</button>`;
  const pil = id => `<span class="pil" style="${renk(id)}">${ROLLER[K[id].rol].ad}</span>`;
  const cubuk = (id, gelis) => {
    const l = K[id].rol === "kaleci" ? [["Refleks", "refleks"]] : [["Güç", "guc"], ["Şut", "sut"], ["Pas", "pas"]];
    return `<div class="ozl ${gelis ? "gelis" : ""}" style="${renk(id)}">${l.map(([ad, a]) => { const t = K[id][a], v = bizde(id, a), u = R.ucret(id, a, D.gel); return `<div><span>${ad}</span><span><i style="width:${Math.min(100, t * 10)}%"></i><i class="ek" style="width:${Math.min(10 - Math.min(10, t), v - t) * 10}%"></i></span><b>${v}</b>${gelis ? u == null ? `<em>Tamam</em>` : `<button data-gel="${a}" ${D.kapak < u ? "disabled" : ""} aria-label="${ad} geliştir, ${u} kapak">+1<small>${u}</small></button>` : ""}</div>`; }).join("")}</div>`;
  };
  const kart = (id, o = {}) => `<button class="kart ${o.c || ""}" data-id="${id}" style="${o.t ? TR[o.t] : renk(id)}" aria-label="${o.t ? (o.t === "b" ? "Senin oyuncun " : "Rakip ") : ""}${K[id].ad}, ${ROLLER[K[id].rol].ad}">${kartH(id, o)}</button>`;

  /* ---- ev ---- */
  const saha5 = () => D.kadro.filter(id => K[id].rol !== "kaleci");
  function tamla() { // kadro her zaman 1 kaleci + 4 oyuncu
    const el = Object.keys(D.kol), hepsi = [...new Set([...D.kadro, ...el])].filter(id => K[id]), kl = hepsi.find(id => K[id].rol === "kaleci"), sh = hepsi.filter(id => K[id].rol !== "kaleci").slice(0, 4);
    D.kadro = [kl, ...sh].filter(Boolean); return !!kl && sh.length === 4;
  }
  function ev() {
    Ag.kapat(); $("bArkadas").hidden = !Ag.var;    S.arKapat(); $("video").hidden = true; const var5 = tamla(), id = var5 ? [...saha5()].sort((a, b) => bizde(b, "sut") - bizde(a, "sut"))[0] : "kobra", k = K[id];
    $("bEvMac").hidden = $("bDevam").hidden = !var5; $("evOyun").className = var5 ? "iki" : ""; $("bOkut").className = var5 ? "koyu" : "ana buyukce"; $("evAd").textContent = k.ad; const rad = D.mac ? R.rakip(D.lig).ad : "Isınma takımı"; $("evFikstur").hidden = !var5; $("evFikstur").innerHTML = `<span>Sen<b class="arma">S</b></span><i></i><span>${rad}<b class="arma r">${rad[0]}</b></span>`;
    $("evGal").hidden = !var5; $("evGal").innerHTML = para(D.kapak); $("bEvMac").textContent = D.mac ? `${D.lig + 1}. basamak maçı` : "Maça çık"; $("evOzl").innerHTML = `<div><b>${bizde(id, "sut")}</b>Şut</div><div><b>${bizde(id, "guc")}</b>Güç</div>`;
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
    $("paketBilgi").innerHTML = `<div class="kurdele">${k.ad}</div><div class="kim">${pil(id)}<span>${sira + 1} / ${paket.length}</span></div><p>${k.aroma}. ${paket.yeni[sira] ? "Yeni oyuncu!" : `Tekrar çıktı: +${ODUL.tekrar} kapak.`} <span class="alinti">“${k.soz}”</span></p>${cubuk(id)}
      <button class="ana" id="bSira">${sira < 4 ? "Sıradaki" : "Takımı gör"}</button>`;
    ekran("paket", k.ad); S.kart(id); Ses.parla();
    $("bSira").onclick = () => { Ses.tik(); ++sira < 5 ? paketGoster() : paketOzet(); };
  }
  function paketOzet() {
    $("paketBilgi").innerHTML = `<div class="kurdele">Takım hazır</div><div class="besli cim">${[...paket].sort((a, b) => (K[b].rol === "kaleci") - (K[a].rol === "kaleci")).map(id => pul(id)).join("")}</div><button class="ana" id="bSira">Kadroya geç</button>`;
    ekran("paket", "Takım"); S.kadroGoster([paket[4], paket[1], paket[0], paket[2], paket[3]]); Ses.parla();
    $("bSira").onclick = () => kadro();
  }

  /* ---- kadro ---- bir oyuncu vitrinde; Degistir, onun yerine gecebilecekleri acar */
  let vit = null, degis = false;
  function kadro(id) {
    tamla(); kaydet(); vit = D.kadro.includes(id) ? id : D.kadro.includes(vit) ? vit : D.kadro[1]; const kl = K[vit].rol === "kaleci", k = K[vit];
    $("kadroGuc").innerHTML = para(D.kapak); $("kadroAd").innerHTML = pil(vit); const kr = `<div class="kurdele">${k.ad}</div>`;
    if (!degis) $("kadroSayfa").innerHTML = `${kr}${cubuk(vit, true)}<p class="alinti ustalik ${yildiz(vit) ? "var" : ""}"><b>${USTALIK[k.rol].ad}</b> ${USTALIK[k.rol].is}.${yildiz(vit) ? "" : ` ${(kl ? 3 : 4) - R.toplam(vit, D.gel)} geliştirme sonra açılır.`}</p><div class="besli cim">${D.kadro.map(x => pul(x, x === vit ? "sec" : "")).join("")}</div><div class="iki"><button class="yan" data-is="degis">Değiştir</button><button class="ana" data-is="mac">Maça çık</button></div>`;
    else {
      const uygun = KARAKTERLER.filter(x => (x.rol === "kaleci") === kl && !D.kadro.includes(x.id)).sort((a, b) => !!D.kol[b.id] - !!D.kol[a.id]), var1 = uygun.some(x => D.kol[x.id]);
      $("kadroSayfa").innerHTML = `${kr}<p>${var1 ? `${k.ad} yerine kim oynasın?` : `${k.ad} için yedeğin yok. Yeni kutudan çıkabilir.`}</p><div class="kol">${uygun.map(x => D.kol[x.id] ? kart(x.id, { enerji: true, sv: true }) : `<div class="kart yok"><span class="f"><img src="${S.portre[x.id]}" alt=""></span><span class="t">${x.aroma}<br>${ROLLER[x.rol].ad}</span></div>`).join("")}</div><div class="iki"><button class="yan" data-is="geri">Geri</button><button class="koyu" data-is="kutu">Yeni kutu aç</button></div>`;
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
  const KOR = ["Sol koridor", "Orta koridor", "Sağ koridor"], sayi = n => String(n).replace(".", ",");
  const IKON = {
    kaptan: '<path d="M3 7h18v10H3z" fill="currentColor"/><path d="M12 8.300l1.100 2.300 2.500.3-1.800 1.700.4 2.500-2.200-1.200-2.200 1.200.4-2.500-1.800-1.700 2.500-.3z" fill="#1667d6"/>',
    gozcu: '<path d="M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12z" fill="currentColor"/><circle cx="12" cy="12" r="3.400" fill="#1667d6"/>',
    ofsayt: '<path d="M5 2v20" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M6.500 3.500h14v10h-14z" fill="currentColor"/><path d="M6.500 3.500h7v5h-7zM13.500 8.500h7v5h-7z" fill="#1667d6"/>',
    gazoz: '<path d="M7 4h10l1.500 3v12L17 21.500H7L5.500 19V7z" fill="currentColor"/><path d="M13 8l-4 6h3l-1 4 4-6h-3z" fill="#1667d6"/>' };
  const enGuclu = l => [...l].sort((a, b) => R.deger(b, "guc", GEL()) - R.deger(a, "guc", GEL()) || (a < b ? -1 : 1)); // iki telefonda ayni sira
  async function macKur(ag) {
    if (M?.faz === "vs") return; if (!ag?.tohum) { ag = null; Ag.kapat(); } const kar = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), biz = D.kadro.filter(id => K[id].rol !== "kaleci"), kaleci = D.kadro.find(id => K[id].rol === "kaleci");
    if (ag) { biz.splice(0, 9, ...ag.kadro.filter(id => K[id].rol !== "kaleci")); } const rk = R.rakip(D.lig), sec = r => { const l = kar(KARAKTERLER.filter(k => k.rol === r).map(k => k.id)); return l.find(id => !D.kadro.includes(id)) || l[0]; };
    M = { lig: D.mac > 0, tur: 1, g: [0, 0], e: [0, 0], biz, kaleci, onlar: ["tank", "hizli", "kurucu", "golcu"].map(sec), rk: sec("kaleci"), d: [null, null, null], bot: null, dk: 0, zor: D.mac ? rk.zor : .05, rakip: D.mac ? rk.ad : "Isınma takımı", rg: R.rakipGel(D.mac ? rk : { art: {} }), golcu: null, faz: "vs", taktik: D.mac > 0 ? { kaptan: 1, gozcu: 1, ofsayt: 1, gazoz: 1 } : null, cosku: 0, st: { calim: 0, asist: 0, kurtaris: 0, kes: 0, super: 0, gol: 0 }, gorev: D.mac ? D.mac % R.GOREVLER.length : 0 };
    if (ag) { const o = ag.rakip.kadro, kl = l => l.find(id => K[id].rol === "kaleci"), sh = l => l.filter(id => K[id].rol !== "kaleci");
      Object.assign(M, { net: ag, lig: true, kaleci: kl(ag.kadro), onlar: sh(o), rk: kl(o), zor: .5, rakip: ag.rakip.ad, rg: BOS, taktik: { kaptan: 1, gozcu: 1, ofsayt: 1, gazoz: 1 }, yonler: [] }); }
    // takimlar sahaya cikar: formalar burada hazirlanir
    $("vsRakip").textContent = M.rakip; $("vsO").innerHTML = $("vsB").innerHTML = ""; ekran("vs"); S.bos(); await bekle(60);
    await S.takimHazirla([M.kaleci, ...M.biz], [M.rk, ...M.onlar]); const m = M;
    const sira = (l, t) => l.map(id => `<div class="pul" style="${TR[t]}"><span class="f"><img src="${yuz(id, t)}" alt=""></span>${K[id].ad}</div>`).join("");
    $("vsO").innerHTML = sira([M.rk, ...M.onlar], "o"); $("vsB").innerHTML = sira([M.kaleci, ...M.biz], "b"); Ses.parla(); await bekle(2000); if (M !== m) return;
    Ses.duduk(); turBasla(); if (!D.nasil) nasil(true);
  }
  const zar = is => { let a = (M.net.tohum ^ Math.imul(M.tur * 31 + is, 2654435761)) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const suretut = sn => { M.sure = M.kalan = sn; M.bitis = performance.now() + sn * 1000; };
  function botKur() { // rakibin dizilisini bilgisayar yapar (arkadas macinda rakip dustuyse de)
    M.bot = Kurallar.botHamle(M.onlar, M.biz, M.lig ? M.e[1] : null, M.lig ? M.e[0] : null, M.zor, M.rg, GEL(), Math.random, M.olay); M.rKul = null;
    const dolu = [0, 1, 2].filter(i => M.bot[i]), bir = () => dolu[Math.floor(Math.random() * dolu.length)]; M.acik = M.net ? [] : [bir()]; M.rKaptan = M.lig && Math.random() < M.zor * AYAR.rakipKaptan ? bir() : null;
  }
  async function turNet() {
    const m = M; M.faz = "sira"; M.bot = [null, null, null]; M.acik = []; M.rKaptan = M.rKul = null; M.rHazir = false; ekran("mac"); S.bos(); macCiz(); $("sure").hidden = true;
    Ag.yolla({ t: "hazirim", tur: M.tur }); yaz(`${M.rakip} sahaya dönüyor...`); const t = await Ag.al(x => x.t === "tur" && x.tur === m.tur, 30000); if (M !== m) return; if (!t) { Ag.dus("rakip"); botKur(); }
    M.faz = "plan"; suretut(M.tur === 1 ? 40 : 25); macCiz(); if (!M.olay) yaz(M.tur === 1 ? "İkiniz de aynı anda diziyorsunuz. Kartlar birlikte açılacak." : "Rakibinin aklını oku, koridorlarını seç."); else olayYaz();
  }
  const olayYaz = () => yaz(`${M.olay.ad}! ${M.olay.koridor != null ? `${KOR[M.olay.koridor]} iki sayılır` : M.olay.is[0].toLocaleUpperCase("tr") + M.olay.is.slice(1)}.`);
  function turBasla(devam) {
    M.faz = "plan"; M.sec = null; suretut(R.hamleSuresi(M.zor, !M.lig));
    if (!devam) {
      M.d = [null, null, null]; M.kul = M.tsec = null; M.hiz = 1; M.olay = M.lig && M.tur > 1 ? R.olaySec(M.net ? zar(1) : Math.random, M.olayOnce) : null; M.olayOnce = M.olay?.id;
      M.e = M.e.map(x => Math.min(AYAR.enerjiAzami, x + AYAR.enerjiTur + (M.olay?.enerji || 0)));
      if (canli()) return turNet(); botKur();
    }
    ekran("mac"); S.bos(); macCiz();
    const ac = M.acik.find(i => M.bot[i]), yener = ac != null && Object.values(ROLLER).find(r => r.yener === K[M.bot[ac]].rol)?.ad;
    if (M.net) return M.olay ? olayYaz() : yaz("Rakibin yerine bilgisayar oynuyor."); if (M.olay) return olayYaz();
    yaz(M.lig && M.tur === 2 ? `Görev: ${R.GOREVLER[M.gorev].ad.toLocaleLowerCase("tr")}. Taktiklerin aşağıda, her biri bir kez.` : `${K[M.bot[ac]].ad} açık oynuyor. Karşısına ${yener} koyarsan +${AYAR.ustunluk} güç alırsın.`);
  }
  /* ---- sureler ---- mac saati hep akar: her tur 15 dakika; kart dizerken ayrica geri sayim vardir */
  const saatYaz = () => { const s = M.tur > AYAR.tur && M.dk >= 90 ? "90:00" : `${String(Math.floor(M.dk)).padStart(2, "0")}:${String(Math.floor(M.dk % 1 * 60)).padStart(2, "0")}`; document.querySelectorAll(".saat").forEach(x => { if (x.textContent !== s) x.textContent = s; x.classList.toggle("son", M.dk >= 75); }); };
  let saatT = performance.now();
  setInterval(() => {
    const t = performance.now(), dt = Math.min(.3, (t - saatT) / 1000); saatT = t; if (!M || M.faz === "vs" || M.faz === "son" || (document.hidden && !M.net)) return;
    const a = Math.min(90, (Math.min(M.tur, AYAR.tur) - 1) * AYAR.turDk), son = a + AYAR.turDk;
    if (M.tur > AYAR.tur) M.dk = 90; else if (M.faz === "ara") M.dk = Math.min(son, M.dk + dt * 14); else if (M.dk < a) M.dk = Math.min(a, M.dk + dt * 20);
    else if (M.faz === "plan" && !$("nasil").hidden && !M.net) return; else M.dk = Math.min(a + { sira: 0, bekle: 7, plan: 7, acil: 10, sut: 14.6 }[M.faz], M.dk + dt * (M.faz === "plan" || M.faz === "bekle" ? 7 / M.sure : .9));
    saatYaz(); if (M.faz !== "plan" && M.faz !== "bekle") return;
    const once = Math.ceil(M.kalan); M.kalan = M.net ? (M.bitis - t) / 1000 : M.kalan - dt; const sn = Math.max(0, Math.ceil(M.kalan)); $("sure").firstChild.style.width = Math.max(0, M.kalan / M.sure * 100) + "%"; $("sure").classList.toggle("az", sn <= 5);
    if (sn !== once) { hazirYazi(); if (sn <= 5 && sn > 0 && M.faz === "plan") Ses.tik(); } if (M.kalan <= 0 && M.faz === "plan") { sr?.el?.remove(); sr = null; hazir(true); }
  }, 100);
  const hazirYazi = () => { $("sure").hidden = M.faz !== "plan" && M.faz !== "bekle"; $("bHazir").innerHTML = M.faz === "bekle" || M.faz === "sira" ? "Bekleniyor" : M.faz === "plan" ? `Hazır<em class="${M.kalan <= 5 ? "az" : ""}">${Math.max(0, Math.ceil(M.kalan))}</em>` : "Hızlandır"; };
  async function duyuru(t, alt, ms = 1700) { const d = $("duyuru"); $("hukum").hidden = true; d.innerHTML = `<b>${t}</b>${alt || ""}`; d.hidden = false; await bekle(ms); d.hidden = true; }
  async function saatiBitir() { M.faz = "ara"; const son = Math.min(M.tur, AYAR.tur) * AYAR.turDk; while (M.dk < son - .01) await bekle(60); }
  // atakta oyalanma yok: sure dolunca bos doner
  function sureli(soz, sn) {
    const c = $("atakSure"); c.hidden = false; const an = c.firstChild.animate([{ width: "100%" }, { width: "0%" }], { duration: sn * 1000 }); let z;
    return Promise.race([soz, new Promise(r => z = setTimeout(() => r(null), sn * 1000))]).then(v => { clearTimeout(z); an.cancel(); c.hidden = true; if (v == null) { cozNisan = null; cek = null; S.nisanGoster(null); S.pasNisan(null); $("parmak").hidden = true; $("secim").hidden = true; } return v; });
  }
  const sureBitti = async () => { yazN("Rakibin süresi bitti!", true); de(""); Ses.duduk(); await buyuk("Süre bitti!", false); };
  const yaz = t => { $("macYazi").textContent = t; };
  const harcanan = () => M.d.reduce((t, x) => t + (x ? K[x].bedel : 0), 0);
  function skor() { $("sMac").textContent = $("sSut").textContent = $("sSon").textContent = `${M.g[0]} : ${M.g[1]}`; $("macTur").textContent = `${M.rakip}, ${M.tur > AYAR.tur ? "penaltılar" : `${M.tur}. tur / ${AYAR.tur}`}`; document.querySelectorAll(".cosku").forEach(c => { c.innerHTML = `${M.cosku > 2 ? "Süper vuruş hazır" : "Coşku"}${[0, 1, 2].map(i => `<i class="${i < M.cosku ? "d" : ""}"></i>`).join("")}`; }); }
  const karsiH = (a, b, kz) => `<b class="o ${kz < 0 ? "k" : ""}">${sayi(b)}</b><b class="b ${kz > 0 ? "k" : ""}">${sayi(a)}</b>`;
  function nasil(ac) {
    $("nasil").hidden = !ac; if (!ac) { D.nasil = 1; kaydet(); return; }
    $("nasilL").innerHTML = ["Her koridorda senin kartınla rakibin kartı karşılaşır.", "Kartın sol üstündeki sayı güçtür. Büyük olan koridoru alır.", "Daha çok koridor alan atağa çıkar. Eşitse toplam güce bakılır.", "Süre dolunca takım sahaya olduğu gibi çıkar."].map(x => `<li>${x}</li>`).join("");
    $("nasilD").innerHTML = ["tank", "golcu", "kurucu", "hizli", "tank"].map(r => `<b>${ROLLER[r].ad}</b>`).join("<i></i>"); $("nasilP").textContent = `Ok yönündeki rolü yenen oyuncu +${AYAR.ustunluk} güç alır. Pembe senin takımın, mavi rakip.`;
  }
  function macCiz() {
    skor(); const h = harcanan(), kalan = M.e[0] - h;
    $("rakipEl").innerHTML = M.onlar.map(id => `<span class="mini" title="${K[id].ad}, ${ROLLER[K[id].rol].ad}"><img src="${yuz(id, "o")}" alt="${K[id].ad}"><b>${R.deger(id, "guc", M.rg)}</b></span>`).join("") + (M.lig ? `<span>${M.rHazir && M.faz !== "acil" ? "Hazır!" : `${M.e[1]} enerji`}</span>` : "");
    const gor = [0, 1, 2].map(i => M.acik.includes(i) ? M.bot[i] : null), ek = { olay: M.olay, kaptan: M.kul?.tip === "kaptan" ? M.kul.k : null };
    const on = (i, id) => { const d = [...M.d]; if (id) { const e = d.indexOf(id); if (e >= 0) d[e] = null; d[i] = id; } return R.carpis(d, gor, GEL(), M.rg, ek).koridor[i]; };
    $("saha").innerHTML = [0, 1, 2].map(i => { const ac = M.acik.includes(i), k = ac && gor[i] && M.d[i] ? on(i) : null, t = M.sec && !M.d[i] && ac && gor[i] ? on(i, M.sec).kazanan : null;
      return `<div class="kor ${ek.kaptan === i ? "kaptanli" : ""} ${M.olay?.koridor === i ? "altin" : ""} ${M.tsec === "kaptan" ? "secilir" : ""}" data-k="${i}"><div class="yer a">${!ac ? '<div class="kapali"></div>' : gor[i] ? kart(gor[i], { enerji: M.lig, gel: M.rg, t: "o" }) : "Boş"}</div><div class="karsi">${k ? karsiH(k.a, k.b, k.kazanan) : ""}</div><div class="yer b ${M.sec && !M.d[i] ? "hedef" : ""}">${M.d[i] ? kart(M.d[i], { enerji: M.lig, t: "b" }) : t != null ? ["Geride", "Eşit", "Önde"][t + 1] : ["Sol", "Orta", "Sağ"][i]}</div></div>`; }).join("");
    $("olay").hidden = !M.olay || M.faz !== "plan"; if (M.olay) $("olay").textContent = M.olay.koridor != null ? `${KOR[M.olay.koridor]} x2` : `${M.olay.ad}: ${M.olay.is}`; $("hukum").hidden = true;
    $("taktik").hidden = !M.taktik; $("taktik").innerHTML = M.taktik ? Object.entries(R.TAKTIK).map(([t, x]) => `<button data-t="${t}" class="${M.kul?.tip === t ? "aktif" : M.tsec === t ? "sec" : !M.taktik[t] || M.kul ? "bitti" : ""}" aria-label="${x.ad}: ${x.is}"><svg viewBox="0 0 24 24" width="24" height="24">${IKON[t]}</svg>${x.ad}</button>`).join("") : "";
    $("enerji").innerHTML = M.lig ? `<span>Enerji ${kalan}</span>` + Array.from({ length: AYAR.enerjiAzami }, (_, i) => `<i class="${i < kalan ? "d" : i < M.e[0] ? "h" : ""}"></i>`).join("") : ""; $("enerji").hidden = !M.lig;
    $("el").innerHTML = M.biz.map(id => kart(id, { t: "b", enerji: M.lig, c: (M.sec === id ? "sec " : "") + (M.d.includes(id) || (M.lig && K[id].bedel > kalan) ? "soluk" : "") })).join("");
    hazirYazi(); $("bHazir").disabled = M.faz === "sira" || M.faz === "bekle" || M.faz === "plan" && !(M.lig ? h : M.d.every(Boolean));
    if (canli() && M.faz === "plan" && M.sonTas !== M.tur + M.d.join()) { M.sonTas = M.tur + M.d.join(); Ag.yolla({ t: "taslak", d: M.d }); }
  }
  function yerlestir(id, i) {
    const eski = M.d.indexOf(id), y = [...M.d]; if (eski >= 0) { y[eski] = y[i]; } y[i] = id;
    if (M.lig && y.reduce((t, x) => t + (x ? K[x].bedel : 0), 0) > M.e[0]) { yaz(`Enerjin yetmiyor: ${K[id].ad} ${K[id].bedel} enerji ister.`); M.sec = null; Ses.eyvah(); return macCiz(); }
    M.d = y; M.sec = null; Ses.koy(); const k = K[id], r = ROLLER[k.rol]; yaz(`${k.ad}, ${r.ad}: ${ROLLER[r.yener].ad} karşısında +${AYAR.ustunluk} güç alır.`); macCiz();
  }
  let sr = null;
  $("mac").addEventListener("pointerdown", e => {
    if (!M || M.faz !== "plan") return; const c = e.target.closest(".kart"), i = e.target.closest(".kor")?.dataset.k; if (e.target.closest("#nasil")) return;
    if (M.tsec === "kaptan" && i != null) { M.kul = { tip: "kaptan", k: +i }; M.taktik.kaptan = 0; M.tsec = null; Ses.koy(); yaz(`Kaptan ${KOR[i].toLocaleLowerCase("tr")}da: oyuncun +${R.TAKTIK.kaptan.ek} güç alır.`); return macCiz(); }
    if (c && c.closest(".a")) { const k = K[c.dataset.id]; return yaz(`Rakip ${k.ad}, ${ROLLER[k.rol].ad}. ${Object.values(ROLLER).find(r => r.yener === k.rol).ad} ona karşı üstün.`); }
    if (c) { sr = { id: c.dataset.id, x: e.clientX, y: e.clientY, i, el: null }; }
    else if (i != null && M.sec) yerlestir(M.sec, +i);
  });
  addEventListener("pointermove", e => { if (!sr) return; if (!sr.el && Math.hypot(e.clientX - sr.x, e.clientY - sr.y) > 9) { sr.el = document.createElement("div"); sr.el.className = "suruk"; sr.el.innerHTML = kart(sr.id, { t: "b", enerji: M.lig }); document.body.append(sr.el); } if (sr.el) { sr.el.style.left = e.clientX + "px"; sr.el.style.top = e.clientY + "px"; } });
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

  $("taktik").onclick = e => {
    const t = e.target.closest("[data-t]")?.dataset.t, x = R.TAKTIK[t]; if (!t || M.faz !== "plan") return; Ses.tik();
    if (M.kul) return yaz(`Bu tur taktiğini kullandın: ${R.TAKTIK[M.kul.tip].ad}.`); if (!M.taktik[t]) return yaz(`${x.ad} bu maçta kullanıldı.`);
    M.sec = null; if (M.net && t === "gozcu" && !canli()) return yaz("Gözcü artık gerekmiyor, rakip çıktı."); const is = M.net && t === "gozcu" ? "Bu tur rakibin dizilişini canlı görürsün." : x.is; if (M.tsec !== t) { M.tsec = t; yaz(`${x.ad}: ${is} ${t === "kaptan" ? "Koridora dokun." : "Kullanmak için tekrar dokun."}`); return macCiz(); }
    M.tsec = null; if (t === "kaptan") return macCiz(); M.kul = { tip: t }; M.taktik[t] = 0; Ses.parla();
    if (t === "gozcu") { M.acik = [0, 1, 2]; if (canli()) Ag.yolla({ t: "gozcu" }); yaz(M.net ? "Rakibin dizilişini canlı görüyorsun. O da gözcüden haberdar!" : "Rakibin bütün kartları açık!"); } if (t === "gazoz") { M.e[0] = Math.min(AYAR.enerjiAzami, M.e[0] + x.enerji); yaz("Buz gibi! +3 enerji."); } if (t === "ofsayt") yaz("Tuzak kuruldu. Rakip atağa çıkarsa bayrak kalkar."); macCiz();
  };
  $("bNasil").onclick = () => { Ses.tik(); nasil(true); }; $("bNasilK").onclick = () => { Ses.tik(); nasil(false); };

  // Carpisma adim adim: once ana guc, sonra eklenen her puan, sonra koridorun sahibi
  async function hazir(doldu) {
    if (M.faz === "acil") { M.hiz = .2; return; } if (M.faz !== "plan") return; M.sec = M.tsec = null; if (M.net && !await kartlariAc()) return; M.faz = "acil"; const ak = ms => bekle(ms * M.hiz); macCiz(); if (M.lig) { M.e[0] -= harcanan(); M.e[1] -= M.bot.reduce((t, x) => t + (x ? K[x].bedel : 0), 0); }
    const s = R.carpis(M.d, M.bot, GEL(), M.rg, { olay: M.olay, kaptan: M.kul?.tip === "kaptan" ? M.kul.k : null, rKaptan: M.rKaptan }), kor = [...document.querySelectorAll(".kor")]; yaz(doldu === true ? "Süre doldu! Takım böyle çıkıyor." : "Kartlar açılıyor..."); if (doldu === true) { Ses.duduk(); await ak(900); }
    for (let i = 0; i < 3; i++) {
      const k = s.koridor[i], a = kor[i].querySelector(".a"), b = kor[i].querySelector(".b"), o = kor[i].querySelector(".karsi"), g = [k.pa[0]?.[1] || 0, k.pb[0]?.[1] || 0], ben = M.d[i] && K[M.d[i]].ad, rak = M.bot[i] && K[M.bot[i]].ad; kor[i].classList.add("sira");
      await ak(300); a.innerHTML = M.bot[i] ? kart(M.bot[i], { enerji: M.lig, gel: M.rg, t: "o" }) : "Boş"; Ses.tik(); o.innerHTML = karsiH(g[0], g[1], 0); yaz(`${KOR[i]}: ${ben ? `${ben} ${sayi(g[0])}` : "sen yoksun"}, ${rak ? `${rak} ${sayi(g[1])}` : "rakip yok"}`); await ak(750);
      for (const [y, l] of [[0, k.pa], [1, k.pb]]) for (const [ad, v] of l.slice(1)) {
        const c = document.createElement("span"), r = K[(y ? M.bot : M.d)[i]].rol; c.className = "cip"; c.textContent = `+${sayi(v)} ${ad === "olay" ? M.olay.ad.toLocaleLowerCase("tr") : ad}`; const yer = y ? a : b; yer.querySelectorAll(".cip").forEach(x => x.remove()); yer.append(c);
        g[y] += v; o.innerHTML = karsiH(g[0], g[1], 0); Ses.koy(); yaz(`${y ? rak : ben} +${sayi(v)}: ${{ üstün: `${ROLLER[r].ad}, ${ROLLER[ROLLER[r].yener].ad} rolünü yener`, destek: "yanındaki kurucu destek verdi", olay: M.olay && `${M.olay.ad} etkisi`, kaptan: "kaptan sahneye çıktı", duvar: "Duvar ustalığı" }[ad]}`); await ak(900);
      }
      for (const [y, p] of [[a, "26px"], [b, "-26px"]]) { const c = y.querySelector(".kart"); if (c) { c.style.setProperty("--y", p); c.classList.add("git"); } }
      if (ben || rak) Ses.carp(); await ak(170); o.innerHTML = karsiH(k.a, k.b, k.kazanan); kor[i].classList.remove("sira"); kor[i].classList.add(k.kazanan > 0 ? "senin" : k.kazanan < 0 ? "onun" : "esit"); (k.kazanan > 0 ? a : k.kazanan < 0 ? b : null)?.querySelector(".kart")?.classList.add("soluk");
      yaz(`${KOR[i]} ${k.kazanan > 0 ? "senin" : k.kazanan < 0 ? "rakibin" : "berabere"}${k.kazanan && k.kat > 1 ? ", iki sayılır!" : "."}`); await ak(700);
    }
    const huk = $("hukum"), ofsayt = s.taraf < 0 && M.kul?.tip === "ofsayt" || s.taraf > 0 && M.rKul?.tip === "ofsayt"; huk.className = s.taraf > 0 !== ofsayt ? "b" : s.taraf ? "o" : ""; huk.innerHTML = `<span>Koridorlar<b><i>${s.sayi[0]}</i><i>${s.sayi[1]}</i></b></span>${ofsayt ? "Ofsayt! Atak iptal" : s.taraf > 0 ? "Atak senin!" : s.taraf ? "Atak rakibin" : "Atak yok"}`; huk.hidden = false; if (ofsayt) Ses.duduk(); else if (s.taraf > 0) Ses.parla();
    if (s.koridor.some(k => k.ustun > 0 && k.kazanan > 0)) coskuArt();
    const pz = s.taraf && !ofsayt ? R.pozisyon(s, s.taraf > 0 ? M.d : M.bot, s.taraf > 0 ? GEL() : M.rg, M.net ? zar(2) : Math.random) : null;
    yaz(ofsayt ? s.taraf > 0 ? "Rakip ofsayt tuzağı kurmuş, atağın durdu." : "Bayrak kalktı, rakibin atağı durdu." : !s.taraf ? "Tam eşitlik, kimse atağa çıkamadı." : s.esitlik ? `Koridorlar eşit, toplam gücü yüksek olan ${s.taraf > 0 ? "sensin" : "rakip"}!` : `${s.taraf > 0 ? "Atak senin" : "Atak rakibin"}: ${{ frikik: "serbest vuruş!", karsi: pz.depar ? `${K[pz.depar].ad} depar attı!` : "savunma dağıldı!", merkez: "ortadan geliniyor.", kanat: "kanattan geliniyor." }[pz.tip]}`); skor(); await bekle(1900);
    if (s.taraf > 0 && !ofsayt) { await atak(s, pz); atakBitti(); } else if (s.taraf && !ofsayt) await (canli() ? savunNet(s, pz) : savun(s, pz));
    if (M.tur === AYAR.tur / 2 || M.tur === AYAR.tur) { ekran("mac"); S.bos(); await saatiBitir(); Ses.duduk(); }
    if (M.tur >= AYAR.tur) { const es = M.g[0] === M.g[1]; await duyuru(es ? "90 dakika doldu" : "Maç bitti!", es ? "Skor eşit, penaltılara gidiyoruz" : `${M.g[0]} : ${M.g[1]}`, 2000); if (!es) return bitir(); M.tur++; return penaltilar(); }
    if (M.tur === AYAR.tur / 2) await duyuru("Devre arası", `${M.g[0]} : ${M.g[1]}`); M.tur++;
    turBasla();
  }
  async function penaltilar() {
    const sirala = (a, g) => [...a].sort((x, y) => R.deger(y, "sut", g) - R.deger(x, "sut", g)), a = sirala(M.biz, GEL()), b = sirala(M.onlar, M.rg);
    const ben = async i => { await sut(a[i % 4], "penalti"); atakBitti(); }, o = i => canli() ? savunNet(null, null, () => kurtar(b[i % 4], "penalti")) : kurtar(b[i % 4], "penalti"), ilk = !M.net || Ag.ben === 0;
    for (let i = 0; M.g[0] === M.g[1]; i++) { await (ilk ? ben(i) : o(i)); await (ilk ? o(i) : ben(i)); }
    bitir();
  }

  /* ---- atak ---- pozisyona gore karar: hemen vur ya da paslas */
  let cozNisan = null; const coskuArt = () => { M.cosku = Math.min(3, M.cosku + 1); };
  const kaos = () => .8 + M.zor * .75; // savunmanin hizi
  const de = t => { $("sutYazi").textContent = t; $("sutYazi").style.visibility = t ? "" : "hidden"; };
  function sahneAc(ad, biz = true) { app.dataset.atak = biz ? "b" : "o"; ad = `${biz ? "Senin atağın" : "Rakip atağı"}: ${ad}`; M.faz = "sut"; ekran("sut"); skor(); $("buyuk").className = ""; $("secim").hidden = true; $("parmak").hidden = true; $("sutAd").textContent = ad; }
  async function buyuk(t, iyi, ms = 1500) { const b = $("buyuk"); b.textContent = t; b.dataset.iyi = iyi ? 1 : 0; b.style.fontSize = t.length > 9 ? "clamp(34px,10vw,54px)" : ""; b.className = "v"; await bekle(ms); b.className = ""; }
  const sec2 = (...l) => new Promise(r => { $("secim").dataset.n = l.length; $("secim").innerHTML = l.map((x, i) => `<button class="${["koyu", "ana", "yan"][i]}">${x[0]}<small>${x[1]}</small></button>`).join(""); $("secim").hidden = false; [...$("secim").children].forEach((b, i) => b.onclick = () => { Ses.tik(); $("secim").hidden = true; r(i); }); });
  const kar4 = (l, n) => [...l].map(x => [sallan(), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  let karSav; const yazN = (y, iyi) => canli() && Ag.ilet({ a: "yazi", y, iyi });
  async function atak(s, pz) {
    if (pz.tip === "frikik") return sut(enIyi(M.biz, "sut"), "frikik", { yan: pz.yan });
    if (pz.tip === "karsi") return sut(pz.depar || s.vuran, "karsi");
    const kanat = pz.tip === "kanat", veren = kanat ? enIyi(s.alan.filter(i => i !== 1).map(i => M.d[i]), "pas") : enIyi(s.alan.map(i => M.d[i]), "pas"), solo = kanat ? "dar" : "uzak", vuran = kanat ? veren : s.vuran;
    sahneAc(kanat ? `${K[veren].ad} kanatta` : `${K[veren].ad} ortada`); S.sutSahnesi(vuran, M.rk, { biz: true, poz: solo, yan: pz.yan, sav: karSav = kar4(M.onlar, 2), hiz: kaos() });
    Ag.canli && M.net && Ag.ilet({ a: "karar", ad: kanat ? `${K[veren].ad} kanatta` : `${K[veren].ad} ortada`, vuran, poz: solo, yan: pz.yan, sav: karSav }); de("Atağı nasıl bitireceksin?");
    const digerleri = M.biz.filter(x => x !== veren), c = await sureli(sec2(["Kendin vur", kanat ? "Dar açıdan" : "Uzaktan"], kanat ? ["Orta aç", "Kafa vuruşu"] : ["Ara pası", "Arkadaşını kaçır"], ["Çalım at", "İki kişiyi geç"]), R.KARAR);
    if (c == null) { yazN("Top sende!", true); Ses.eyvah(); return buyuk("Topu kaptırdın!", false); }
    if (c === 2) return (canli() ? calimNet : calim)([...s.alan.map(i => M.d[i])].sort((a, b) => R.calimSuresi(b, M.zor, GEL()) - R.calimSuresi(a, M.zor, GEL()))[0]);
    if (!c) return sut(vuran, solo, { yan: pz.yan });
    if (kanat) return kafa(veren, enIyi(digerleri, "sut"), pz.yan);
    if (canli()) return pasNet(veren, digerleri);
    const alan = [...digerleri].sort((a, b) => bizde(b, "sut") - bizde(a, "sut")).slice(0, 2);
    sahneAc(`${K[veren].ad} pas veriyor`); S.pasSahnesi({ veren, alan, sav: kar4(M.onlar, M.zor > .55 ? 3 : 2), hiz: kaos(), bizim: true }); de("Toptan koşan arkadaşına doğru çek. Koştuğu yerin önüne at!");
    await bekle(500); parmak(); const n = await sureli(new Promise(r => cozNisan = { tip: "pas", r }), R.nisanSuresi(M.zor)); $("parmak").hidden = true; de(""); if (!n) return sureBitti();
    const y = await S.pasVer(n, R.pasSapma(bizde(veren, "pas"), yildiz(veren) && K[veren].rol === "kurucu"));
    if (y.tip !== "tamam") { Ses.eyvah(); return buyuk(y.tip === "kesildi" ? "Kesildi!" : "Pas kaçtı!", false); }
    Ses.parla(); await buyuk("Harika pas!", true, 700); return sut(y.id, "karsi", { asist: veren });
  }
  async function calim(id) {
    sahneAc(`${K[id].ad} çalımda`); de("Savunmacı kayınca öbür tarafa dokun!"); cozNisan = { tip: "calim" };
    const y = await S.calimSahnesi({ vuran: id, sav: kar4(M.onlar, 2), sure: R.calimSuresi(id, M.zor, GEL()) }); cozNisan = null; de("");
    if (y.tip === "gecti") { M.st.calim++; Ses.parla(); await buyuk("Geçti gitti!", true, 700); return sut(id, "karsi"); }
    if (sallan() < .35) { Ses.duduk(); await buyuk("Faul!", true, 1000); return y.no ? sut(enIyi(M.biz, "sut"), "penalti") : sut(enIyi(M.biz, "sut"), "frikik", { yan: sallan() < .5 ? -1 : 1 }); }
    Ses.eyvah(); return buyuk("Kaptırdın!", false);
  }
  const enIyi = (l, a) => [...l].sort((x, y) => bizde(y, a) - bizde(x, a))[0];
  function parmak() { const t = S.topEkran(), b = app.getBoundingClientRect(); $("parmak").style.left = t.x - b.left + "px"; $("parmak").style.top = t.y - b.top + "px"; $("parmak").hidden = false; }

  // Oyuncunun sutu: suruklenen yol = nisan + falso
  async function sut(vuran, poz, o = {}) {
    const p = R.POZ[poz], rf = R.deger(M.rk, "refleks", M.rg); sahneAc(`${K[vuran].ad}, ${p.ad.toLocaleLowerCase("tr")}`); const sav = kar4(M.onlar, p.sav); S.sutSahnesi(vuran, M.rk, { biz: true, poz, yan: o.yan, sav, hiz: kaos() }); if (canli()) Ag.ilet({ a: "sutHazir", vuran, poz, yan: o.yan, sav });
    const sup = M.cosku > 2; de((sup ? "Süper vuruş! " : "") + { penalti: "Toptan kaleye doğru çek, nişan aldığın yerde bırak.", uzak: "Savunmacıların arası açılınca vur!", dar: "Parmağını kavisli çek, top falso alsın.", karsi: "Kaleci açıldı, köşeyi bul!", frikik: "Barajın üstünden aşır ya da kavisle dolan." }[poz]);
    await bekle(650); parmak(); const n = await sureli(new Promise(r => cozNisan = { tip: "sut", r }), R.nisanSuresi(M.zor)); $("parmak").hidden = true; de(""); if (!n) return sureBitti();
    const top = R.sutSapma(n, bizde(vuran, "sut"), n.hiz, sup ? .1 : p.sapma * (yildiz(vuran) && K[vuran].rol === "golcu" ? .5 : 1)), dalis = R.botDalis(Math.max(0, rf - (sup ? 5 : 0)), top, n.hiz);
    if (sup) { M.cosku = 0; skor(); Ses.parla(); }
    if (canli()) {
      const b = S.blokHesap(top, n.egri), sure = R.topSuresi(bizde(vuran, "sut"), M.zor) * ({ karsi: .88, uzak: 1.12, frikik: 1.12 }[poz] || 1) * (1.14 - n.hiz * .24) * (sup ? .88 : 1);
      const no = Ag.ilet({ a: "sut", vuran, poz, top, egri: n.egri, sure, sup, ...b }); return bizimSonuc(await sutNet(no, top, n.egri, sure + .6, b.blok, false, () => R.kurtarir(rf, dalis, top, p.acik)), vuran, { ...o, sup });
    }
    const sonuc = await S.sutCek(top, n.egri, (sup ? .8 : 1) * (1 - n.hiz * .38) * (p.z > 9 ? 1.2 : 1), dalis, () => !R.isabet(top) ? "disari" : R.kurtarir(rf - (sup ? 3 : 0), dalis, top, p.acik) ? "kurtaris" : "gol");
    return bizimSonuc(sonuc, vuran, { ...o, sup });
  }
  async function bizimSonuc(sonuc, vuran, o) {
    if (sonuc !== "gol") {
      Ses.eyvah(); await buyuk({ kurtaris: "Kurtardı!", disari: "Dışarı!", blok: "Savunma!", iska: "Iska!", uzak: "Uzaklaştırdı!" }[sonuc], false); if (o.korner || M.tur > AYAR.tur || (sonuc !== "kurtaris" && sonuc !== "blok") || sallan() > .25) return;
      const veren = enIyi(M.biz, "pas"); await buyuk("Korner!", true, 900); return kafa(veren, enIyi(M.biz.filter(x => x !== veren), "sut"), sallan() < .5 ? -1 : 1, true);
    }
    M.g[0]++; M.golcu = vuran; M.st.gol++; if (o.asist) { M.st.asist++; coskuArt(); } if (o.sup) M.st.super++; skor(); Ses.gol(); await buyuk("Gol!", true, 1050);
    S.golSevinci(vuran); if (o.asist) de(`Asist: ${K[o.asist].ad}`); await bekle(2700); de("");
  }
  async function kafa(veren, vuran, yan, korner) {
    sahneAc(korner ? `korner, ${K[veren].ad}` : `${K[veren].ad} ortalıyor`); S.sutSahnesi(vuran, M.rk, { biz: true, poz: "kafa", yan, es: canli() ? enGuclu(M.onlar)[0] : null }); if (canli()) Ag.ilet({ a: "kafaHazir", veren, vuran, yan, korner }); de(`Halka kapanınca kaleye dokun, ${K[vuran].ad} oraya kafa atar.`); await bekle(1500);
    if (canli()) Ag.ilet({ a: "orta", yan }); const rf = R.deger(M.rk, "refleks", M.rg), iska = S.ortaAc(yan, 1.35 - M.zor * .35), n = await Promise.race([iska, new Promise(r => cozNisan = { tip: "kafa", r })]); cozNisan = null; de("");
    if (n === "iska" || Math.abs(n.hata) > .34) yazN("Iska!", true); if (n === "iska") return bizimSonuc("iska", vuran, { korner });
    const hata = Math.abs(n.hata) * (1.15 - bizde(veren, "pas") * .05); if (Math.abs(n.hata) > .34) return bizimSonuc("iska", vuran, {}); if (hata < .07) coskuArt();
    const top = R.sutSapma(n, bizde(vuran, "sut"), .6, 1 + hata * 9), dalis = R.botDalis(rf, top, .8 - hata);
    if (canli()) { const sure = R.topSuresi(bizde(vuran, "sut"), M.zor) * .85, no = Ag.ilet({ a: "kafa", vuran, yan, top, sure, hata: Math.abs(n.hata) }); return bizimSonuc(await sutNet(no, top, 0, sure + .8, null, true, () => R.kurtarir(rf, dalis, top, true)), vuran, { asist: veren, korner }); }
    return bizimSonuc(await S.sutCek(top, 0, .5, dalis, () => !R.isabet(top) ? "disari" : R.kurtarir(rf, dalis, top, true) ? "kurtaris" : "gol", true), vuran, { asist: veren, korner });
  }

  /* ---- savunma ---- rakip sut, pas, calim ya da ortayla gelir; once hucumu kes, olmazsa kaleciyi ucur */
  const kapti = async m => { M.st.kes++; coskuArt(); if (M.lig) M.e[0] = Math.min(AYAR.enerjiAzami, M.e[0] + 1); skor(); Ses.parla(); return buyuk(m, true); };
  async function savun(s, pz) {
    const yol = M.sonHucum = R.hucumSec(pz.tip, M.sonHucum), saha = M.d.filter(Boolean).length ? M.d.filter(Boolean) : M.biz, savci = [...saha].sort((a, b) => bizde(b, "guc") - bizde(a, "guc")), gelen = s.alan.map(i => M.bot[i]);
    if (yol === "pas") {
      const veren = [...gelen].sort((a, b) => K[b].pas - K[a].pas)[0], alan = M.onlar.filter(x => x !== veren), i = Math.floor(sallan() * 3);
      sahneAc(`${K[veren].ad} pas arıyor`, false); S.pasSahnesi({ veren, alan, sav: [savci[0]], bizim: false }); de("Pas kime gidiyor? Top ayaktan çıkınca o oyuncuya dokun!"); await bekle(1500 + sallan() * 900);
      const y0 = S.rakipPas(i, 1.15 - M.zor * .33 - R.deger(veren, "pas", M.rg) * .015); cozNisan = { tip: "kes" }; const y = await y0; cozNisan = null; de("");
      if (y.tip === "kesildi") return kapti("Pası kestin!"); await buyuk("Pas geçti!", false, 700);
      return sallan() < M.zor * .35 ? rakipCalim(y.id, savci.slice(0, 1)) : kurtar(y.id, "karsi");
    }
    if (yol === "calim") return rakipCalim(pz.depar || [...gelen].sort((a, b) => (K[b].rol === "hizli") - (K[a].rol === "hizli") || K[b].sut - K[a].sut)[0], pz.tip !== "karsi" && M.zor < .6 ? [...savci, ...M.biz.filter(x => !savci.includes(x))].slice(0, 2) : savci.slice(0, 1));
    if (yol === "orta") return rakipOrta(gelen, savci[0], pz.yan);
    return kurtar(pz.depar || s.vuran, { frikik: "frikik", karsi: "karsi", merkez: "uzak", kanat: "dar" }[pz.tip], pz.yan);
  }
  async function rakipCalim(id, sav) {
    sahneAc(`${K[id].ad} çalımla geliyor`, false); de(M.zor > .2 ? "Sahteye kanma! Hangi yana fırlarsa oraya dokun." : "Hangi yana fırlarsa oraya dokun, topu kap!"); cozNisan = { tip: "calim" };
    const y = await S.calimSahnesi({ vuran: id, sav, rakip: true, sure: R.mudahaleSuresi(sav[0], id, M.zor), sahte: R.sahte(M.zor) }); cozNisan = null; de("");
    if (y.tip === "kesildi") return kapti("Topu kaptın!");
    if (y.tip === "faul") { Ses.duduk(); await buyuk("Faul yaptın!", false, 1100); return y.no ? kurtar(id, "penalti") : kurtar(id, "frikik", sallan() < .5 ? -1 : 1); }
    await buyuk("Geçti!", false, 700); return kurtar(id, "karsi");
  }
  async function rakipOrta(gelen, sav, yan) {
    const veren = [...gelen].sort((a, b) => K[b].pas - K[a].pas)[0], vuran = M.onlar.filter(x => x !== veren).sort((a, b) => K[b].sut - K[a].sut)[0];
    sahneAc(`${K[veren].ad} ortalıyor`, false); S.sutSahnesi(vuran, M.kaleci, { poz: "kafa", yan, es: sav }); de("Halka tam kapanınca dokun, topu uzaklaştır!"); await bekle(1300);
    const iska = S.ortaAc(yan, 1.35 - M.zor * .35), n = await Promise.race([iska, new Promise(r => cozNisan = { tip: "uzak", r })]); cozNisan = null; de("");
    if (n !== "iska" && Math.abs(n) < R.ortaPay(M.zor)) { S.uzaklastir(yan); return kapti("Uzaklaştırdın!"); }
    return kurtar(vuran, "kafa", yan, true);
  }
  // hazirSahne: orta sahnesi zaten kurulu, kafa vurusu hemen gelir
  async function kurtar(vuran, poz, yan, hazirSahne) {
    const kl = M.kaleci, rf = bizde(kl, "refleks"), c = K[vuran].kose, sutu = R.deger(vuran, "sut", M.rg), p = R.POZ[poz];
    if (hazirSahne) de("Kafa vuruyor, köşeye uç!"); else { sahneAc(`${K[vuran].ad}, ${p.ad.toLocaleLowerCase("tr")}`, false); S.sutSahnesi(vuran, kl, { poz, yan, sav: p.duvar ? kar4(M.biz, 3) : [] });
      de(`Top havadayken gittiği yere dokun! ${K[vuran].ad} en çok ${["sol", "orta", "sağ"][c[0] + 1]} ${c[1] ? "üst" : "alt"} köşeyi sever.`); await bekle(1900 + sallan() * 900); }
    let top = R.sutSapma(R.botNisan(vuran), sutu, .6, .8), dalis = null; if (p.duvar) top.y = Math.max(1.75, top.y);
    const egri = hazirSahne ? 0 : (sallan() - .5) * (1.5 + M.zor * 3), sure = R.topSuresi(sutu, M.zor) * ({ karsi: .88, kafa: .85, uzak: 1.12, frikik: 1.12 }[poz] || 1);
    return kurtarUcus({ vuran, top, egri, sure, kafa: hazirSahne });
  }
  // top havada: dokunulan yere kaleci ucar. no: arkadas macinda sonucu bekleyen atisin numarasi
  async function kurtarUcus({ vuran, top, egri, sure, kafa, sup, blok, no }) {
    const kl = M.kaleci, rf = bizde(kl, "refleks") - (sup ? 3 : 0); let dalis = null; const cevap = m => no && canli() && Ag.ilet({ p: 1, no, ...m });
    const bitti = S.sutCek(top, egri, sure, null, () => !R.isabet(top) ? "disari" : dalis && R.kurtarir(rf, dalis, top, false) ? "kurtaris" : "gol", kafa, no ? { blok } : {}); S.ipucu(.12 + M.zor * .55);
    cozNisan = { tip: "dal", r: h => { const d = S.dalisYap(h); if (d) { dalis = R.dalisUlas(rf, yildiz(kl), d.bas, h, d.kalan); cevap({ dal: dalis }); } } };
    const sonuc = await bitti; cozNisan = null; de(""); cevap({ son: sonuc });
    if (sonuc === "gol") { M.g[1]++; M.rGolcu = vuran; skor(); Ses.eyvah(); await buyuk(dalis ? "Gol yedin!" : "Uçmadın!", false, 1700); if (no && canli()) { S.golSevinci(vuran, "o"); await bekle(1800); } return; }
    if (sonuc === "kurtaris") { M.st.kurtaris++; coskuArt(); skor(); Ses.parla(); } return buyuk({ kurtaris: "Kurtardın!", blok: "Savunman kesti!" }[sonuc] || "Dışarı!", true);
  }

  /* ---- arkadas maci ---- atak yapan yonetir (Ag.ilet), savunan ayni ani kendi telefonunda oynar ve sonucu soyler */
  let parcaF = null; const CEVAP = 12000;
  // karsinin cevabi: ara hareketler f'ye, son sonuc geri doner; gelmezse null
  const yanit = (no, f) => new Promise(r => { const bit = v => { clearTimeout(z); clearInterval(c); parcaF = null; r(v); }, z = setTimeout(() => { Ag.dus("rakip"); bit(null); }, CEVAP), c = setInterval(() => canli() || bit(null), 200); parcaF = m => { if (m.no !== no) return; f(m); if (m.son) bit(m.son); }; });
  const rakipEnerji = () => { M.e[1] = Math.min(AYAR.enerjiAzami, M.e[1] + 1); };
  function atakBitti() { if (canli()) Ag.ilet({ a: "bitti", g: M.g }); }
  async function sutNet(no, top, egri, sure, blok, kafa, kurtarirMi) {
    let son = null; const u = S.sutCek(top, egri, sure, null, () => son, kafa, { bekle: true, blok });
    yanit(no, m => { if (m.dal) S.kaleciDal(m.dal); if (m.son === "uzak") { rakipEnerji(); S.ucusKes("uzak"); } }).then(v => son = v || (!R.isabet(top) ? "disari" : kurtarirMi() ? "kurtaris" : "gol")); return u;
  }
  async function calimNet(id) {
    const sav = enGuclu(M.bot.filter(Boolean).length ? M.bot.filter(Boolean) : M.onlar)[0], sure = R.mudahaleSuresi(sav, id, .55); sahneAc(`${K[id].ad} çalımda`); de("Bir yana dokun ve fırla! İstersen bir kez yön değiştir, rakibini kandır.");
    const no = Ag.ilet({ a: "calim", id, sav, sure }), ag = { atak: true, yon: (y, t) => Ag.ilet({ p: 1, yon: y, t, no }) }; cozNisan = { tip: "calim" };
    yanit(no, m => { if (m.kay) S.calimKay(m.kay); }).then(v => ag.son = v || (sallan() < .5 ? "gecti" : "kesildi")); const y = await S.calimSahnesi({ vuran: id, sav: [sav], sure, ag }); cozNisan = null; de("");
    if (y.tip === "gecti") { M.st.calim++; Ses.parla(); await buyuk("Geçti gitti!", true, 700); return sut(id, "karsi"); }
    if (y.tip === "faul") { Ses.duduk(); await buyuk("Faul!", true, 1000); return sut(enIyi(M.biz, "sut"), "penalti"); }
    rakipEnerji(); Ses.eyvah(); return buyuk("Kaptırdın!", false);
  }
  async function pasNet(veren, alan) {
    const sav = enGuclu(M.bot.filter(Boolean).length ? M.bot.filter(Boolean) : M.onlar)[0]; sahneAc(`${K[veren].ad} pas veriyor`); S.pasSahnesi({ veren, alan, sav: [sav], bizim: true, ag: true }); Ag.ilet({ a: "pasHazir", veren, alan, sav });
    de("Üç arkadaşından birine doğru çek. Rakip kime attığını görünce araya girmeye çalışır!"); await bekle(500); parmak(); const n = await sureli(new Promise(r => cozNisan = { tip: "pas", r }), R.nisanSuresi(M.zor)); $("parmak").hidden = true; de(""); if (!n) return sureBitti();
    const i = S.pasHedef(n), sure = 1.12 - M.zor * .33 - bizde(veren, "pas") * .015; let y;
    if (canli()) { const no = Ag.ilet({ a: "pas", i, sure }), u = S.rakipPas(i, sure + .45, true); yanit(no, m => { if (m.kes != null) S.pasKay(m.kes); }).then(v => S.pasSon(v || "tamam")); y = await u; } else y = await S.rakipPas(i, sure);
    if (y.tip === "kesildi") { rakipEnerji(); Ses.eyvah(); return buyuk("Kesildi!", false); }
    Ses.parla(); await buyuk("Harika pas!", true, 700); return sut(y.id, "karsi", { asist: veren });
  }
  async function savunNet(s, pz, yerine) {
    let ilk = true, yan = 1, ortaH = "iska";
    for (;;) {
      const m = await Ag.al(x => x.t === "ilet", 25000), biz = id => M.biz.includes(id) ? id : M.biz[0], on = id => M.onlar.includes(id) ? id : M.onlar[0], savlar = l => (l || []).map(biz);
      if (!m) { Ag.dus("rakip"); cozNisan = null; de(""); return ilk ? yerine ? yerine() : savun(s, pz) : undefined; }
      if (m.a !== "karar") ilk = false; const P = R.POZ[m.poz];
      if (m.a === "bitti") { M.g = [+m.g[1] || 0, +m.g[0] || 0]; skor(); return; }
      if (m.a === "yazi") { de(""); (m.iyi ? Ses.parla : Ses.eyvah)(); await buyuk(String(m.y), !!m.iyi, 1200); }
      if (m.a === "karar") { sahneAc(`${m.poz === "dar" ? K[on(m.vuran)].ad + " kanatta" : m.ad}`, false); S.sutSahnesi(on(m.vuran), M.kaleci, { poz: m.poz, yan: m.yan, sav: savlar(m.sav), hiz: kaos() }); de(`${M.rakip} atağa karar veriyor. Hazır ol!`); }
      if (m.a === "sutHazir") { const c = K[on(m.vuran)]; sahneAc(`${c.ad}, ${P.ad.toLocaleLowerCase("tr")}`, false); S.sutSahnesi(on(m.vuran), M.kaleci, { poz: m.poz, yan: m.yan, sav: savlar(m.sav), hiz: kaos() }); de(`${M.rakip} nişan alıyor. Top havalanınca gittiği yere dokun!`); }
      if (m.a === "sut") { S.savDiz(m.s); if (m.sup) buyuk("Süper vuruş!", false, 600); await kurtarUcus({ ...m, vuran: on(m.vuran), no: m.n }); }
      if (m.a === "kafaHazir") { yan = m.yan; ortaH = "iska"; sahneAc(m.korner ? `korner, ${K[on(m.veren)].ad}` : `${K[on(m.veren)].ad} ortalıyor`, false); S.sutSahnesi(on(m.vuran), M.kaleci, { poz: "kafa", yan, es: enGuclu(M.biz)[0] }); de("Halka tam kapanınca dokun, topu uzaklaştır!"); }
      if (m.a === "orta") { ortaH = await Promise.race([S.ortaAc(yan, 1.35 - M.zor * .35), new Promise(r => cozNisan = { tip: "uzak", r })]); cozNisan = null; de(""); }
      if (m.a === "kafa") { // topa daha iyi zamanlayan ulasir
        if (ortaH !== "iska" && Math.abs(ortaH) < R.ortaPay(M.zor) && Math.abs(ortaH) <= m.hata + .03) { Ag.ilet({ p: 1, no: m.n, son: "uzak" }); S.uzaklastir(yan); await kapti("Uzaklaştırdın!"); }
        else { de("Kafa vuruyor, köşeye uç!"); await kurtarUcus({ ...m, vuran: on(m.vuran), egri: 0, kafa: true, blok: null, no: m.n }); } }
      if (m.a === "pasHazir") { sahneAc(`${K[on(m.veren)].ad} pas arıyor`, false); S.pasSahnesi({ veren: on(m.veren), alan: m.alan.map(on), sav: [biz(m.sav)], bizim: false }); de("Pas kime gidiyor? Top ayaktan çıkınca o oyuncuya dokun!"); }
      if (m.a === "pas") { const p = S.rakipPas(Math.min(2, Math.max(0, m.i | 0)), m.sure); cozNisan = { tip: "kes", r: i => Ag.ilet({ p: 1, no: m.n, kes: i }) }; const y = await p; cozNisan = null; de(""); Ag.ilet({ p: 1, no: m.n, son: y.tip }); if (y.tip === "kesildi") await kapti("Pası kestin!"); else await buyuk("Pas geçti!", false, 600); }
      if (m.a === "calim") {
        M.yonler = M.yonler.filter(x => x.no === m.n); sahneAc(`${K[on(m.id)].ad} çalımla geliyor`, false); de("Sahteye kanma! Son fırladığı yana dokun, topu kap."); cozNisan = { tip: "calim" };
        const y = await S.calimSahnesi({ vuran: on(m.id), sav: [biz(m.sav)], sure: m.sure, rakip: true, ag: { yonler: M.yonler, kay: k => Ag.ilet({ p: 1, no: m.n, kay: k }), karar: t => Ag.ilet({ p: 1, no: m.n, son: t }) } }); cozNisan = null; de("");
        if (y.tip === "kesildi") await kapti("Topu kaptın!"); else if (y.tip === "faul") { Ses.duduk(); await buyuk("Faul yaptın!", false, 1000); } else await buyuk("Geçti!", false, 600);
      }
    }
  }
  // kartlarini yollar, rakibinki gelince ikisi birden acilir; rakip dustuyse bilgisayar dizer
  async function kartlariAc() {
    const m = M; if (canli()) {
      M.faz = "bekle"; Ag.yolla({ t: "kart", tur: M.tur, d: M.d, kul: M.kul }); macCiz(); yaz(M.rHazir ? "Kartlar açılıyor..." : `${M.rakip} kartlarını seçiyor...`);
      const c = await Ag.al(x => x.t === "kart" && x.tur === m.tur, Math.max(0, M.kalan) * 1000 + 15000); if (M !== m) return false;
      if (c) { let e = 0; const gor = new Set(); M.rKul = c.kul; if (c.kul?.tip === "gazoz") M.e[1] = Math.min(AYAR.enerjiAzami, M.e[1] + R.TAKTIK.gazoz.enerji); M.bot = c.d.map(id => { if (!M.onlar.includes(id) || gor.has(id) || (e += K[id].bedel) > M.e[1]) return null; gor.add(id); return id; }); M.rKaptan = c.kul?.tip === "kaptan" ? c.kul.k : null; }
      else { Ag.dus("rakip"); botKur(); }
    } else if (!M.bot.some(Boolean)) botKur();
    M.acik = []; return true;
  }
  let bagT;
  Ag.dinle((t, m) => {
    const b = $("baglanti");
    if (t === "sayac") { clearTimeout(bagT); b.hidden = !m; if (m) b.textContent = m.kim === "rakip" ? `Rakibinin bağlantısı koptu, bekleniyor: ${m.n}` : `Bağlantın koptu, yeniden bağlanılıyor: ${m.n}`; return; }
    if (t === "parca") { if (m.yon) { if (M) M.yonler.push({ y: m.yon < 0 ? -1 : 1, t: +m.t || 0, no: m.no }); } else parcaF?.(m); return; }
    if (t === "basla") return netBasla(m);
    if (app.dataset.ekran === "oda") { if (t === "girdi") return Ag.ben === 0 && odaCiz("bekle"); if (t === "yok") return odaCiz("ana", "Bu kodla açık oda yok. Kodu kontrol et."); if (t === "dolu") return odaCiz("ana", "Bu odada maç başlamış."); if (t === "dustu") return odaCiz("ana", "Bağlantı kurulamadı. Tekrar dene."); return; }
    if (!M?.net) return;
    if (t === "dustu") { if (M.faz === "son") { $("bTekrar").disabled = false; $("bTekrar").textContent = "Yeni maç"; $("sonYazi").textContent = "Arkadaşın odadan çıktı."; return; } b.hidden = false; b.textContent = m === "ben" ? "Bağlantın gitti. Maça bilgisayarla devam ediyorsun." : "Rakibin çıktı. Yerine bilgisayar oynuyor."; bagT = setTimeout(() => b.hidden = true, 5000); if (M.faz === "plan") { botKur(); macCiz(); } }
    if (t === "tekrar" && M.faz === "son") $("sonYazi").textContent = `${M.rakip} rövanş istiyor!`;
    if (m?.tur !== M.tur) return;
    if (t === "hazir") { M.rHazir = true; if (M.faz === "plan") { macCiz(); yaz(`${M.rakip} hazır, seni bekliyor.`); Ses.koy(); } }
    if (t === "gozcu" && M.faz === "plan") { yaz(`${M.rakip} gözcü yolladı, dizilişini görüyor! Son anda değiştir.`); Ses.duduk(); }
    if (t === "taslak" && M.kul?.tip === "gozcu" && M.faz === "plan") { M.bot = m.d.map(id => M.onlar.includes(id) ? id : null); macCiz(); }
  });
  function netBasla(m) {
    const gecerli = l => Array.isArray(l) && l.length === 5 && new Set(l).size === 5 && l.every(id => K[id]) && l.filter(id => K[id].rol === "kaleci").length === 1; if (!gecerli(m.rakip.kadro)) return Ag.dus("rakip");
    Ag.temizle(); parcaF = null; $("bTekrar").disabled = false; M = null; macKur({ tohum: m.tohum, rakip: m.rakip, kadro: netKadro });
  }

  /* ---- oda ekrani ---- */
  let netKadro = null; const ODA = new URLSearchParams(location.search).get("oda");
  function odaCiz(hal, uyari = "") {
    const ilk = app.dataset.ekran !== "oda"; if (ilk) ekran("oda");
    const kod = Ag.kod, s = $("odaSayfa");
    s.innerHTML = hal === "bekle" ? `<div class="kurdele">Oda hazır</div><p>Arkadaşına linki yolla ya da bu kodu söyle.</p><output class="kod">${kod}</output><button class="ana" data-is="paylas">Linki paylaş</button><p id="odaYazi" aria-live="polite">Arkadaşın bekleniyor...</p><button class="yan" data-is="vazgec">Vazgeç</button>`
      : `<div class="kurdele">Arkadaş maçı</div><label>Adın<input id="odaAd" maxlength="12" autocomplete="off" placeholder="Takma ad"></label><label>Oda kodu<input id="odaKod" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Arkadaşının kodu"></label><p id="odaYazi" aria-live="polite">${uyari || "Kodun yoksa oda kur, arkadaşını çağır."}</p><div class="iki"><button class="yan" data-is="kur">Oda kur</button><button class="ana" data-is="katil">Katıl</button></div><button class="duz" data-is="vazgec">Geri</button>`;
    if (hal !== "bekle") { $("odaAd").value = D.ad || ""; $("odaKod").value = /^\d{4}$/.test(ODA || "") ? ODA : ""; }
    ilk ? S.ev(D.kadro.find(id => K[id]?.rol !== "kaleci") || "kobra") : S.yerles();
  }
  $("odaSayfa").onclick = async e => {
    const is = e.target.closest("[data-is]")?.dataset.is; if (!is) return; Ses.tik(); if (is === "vazgec") return ev();
    if (is === "paylas") { const link = `${location.origin}${location.pathname}?oda=${Ag.kod}`; try { if (navigator.share) await navigator.share({ title: "Kapak Ligi", text: `Kapak Ligi'nde maç yapalım! Oda kodu: ${Ag.kod}`, url: link }); else { await navigator.clipboard.writeText(link); $("odaYazi").textContent = "Link kopyalandı. Arkadaşına yapıştır."; } } catch (x) { if (x.name !== "AbortError") $("odaYazi").textContent = link; } return; }
    D.ad = $("odaAd").value.trim().slice(0, 12); kaydet(); let kod = $("odaKod").value.trim(); const dug = [...$("odaSayfa").querySelectorAll("button")];
    if (is === "katil" && !/^\d{4}$/.test(kod)) { $("odaYazi").textContent = "Dört haneli oda kodunu yaz."; return $("odaKod").focus(); }
    dug.forEach(b => b.disabled = b.dataset.is !== "vazgec"); $("odaYazi").textContent = is === "kur" ? "Oda kuruluyor..." : "Odaya giriliyor...";
    netKadro = tamla() ? [...D.kadro] : Kurallar.paket(true); // kutusu olmayana bu mac icin hazir takim
    try { if (is === "kur") kod = await Ag.kur(); if (app.dataset.ekran === "oda") Ag.gir(kod, { ad: D.ad || "Oyuncu", kadro: netKadro }); } catch { odaCiz("ana", "Sunucuya ulaşılamadı. İnternetini kontrol et."); }
  };

  let cek = null;
  $("sut").addEventListener("pointerdown", e => {
    if (!cozNisan || e.target.closest("button")) return; const tip = cozNisan.tip;
    if (tip === "sut" || tip === "pas") { $("parmak").hidden = true; cek = { n: [[e.clientX, e.clientY, e.timeStamp]] }; return; }
    if (tip === "calim") { S.calimYon(e.clientX); return; }
    if (tip === "uzak") { const h = S.ortaVur(); if (h == null) return; const c = cozNisan; cozNisan = null; Ses.tik(); return c.r(h); }
    if (tip === "kes") { const o = S.pasKesen(); if (S.pasKes(e.clientX, e.clientY)) Ses.tik(); if (o == null && S.pasKesen() != null) cozNisan.r?.(S.pasKesen()); return; }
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

  function bitirNet() {
    const iyi = M.g[0] > M.g[1], t = (iyi ? ODUL.galibiyet : ODUL.maglubiyet) + M.st.gol * ODUL.gol; D.kapak += t; kaydet(); M.faz = "son"; const v = canli();
    $("sonBas").textContent = iyi ? "Kazandın!" : "Kaybettin"; $("sonOdul").innerHTML = `<li><span>${iyi ? "Galibiyet" : "Maç"}</span><b>+${iyi ? ODUL.galibiyet : ODUL.maglubiyet}</b></li>${M.st.gol ? `<li><span>${M.st.gol} gol</span><b>+${M.st.gol * ODUL.gol}</b></li>` : ""}<li class="top"><span>Toplam ${D.kapak} kapağın var</span><b>+${t}</b></li>`;
    $("sonYazi").textContent = v ? `${M.rakip} ile rövanşa var mısın?` : "Arkadaşın maçtan çıktı."; $("bTekrar").textContent = v ? "Rövanş" : "Yeni maç"; saatYaz(); skor(); ekran("son"); S.macSonu(iyi ? M.golcu || M.biz[0] : M.kaleci, iyi); iyi ? Ses.gol() : Ses.eyvah();
  }
  function bitir() {
    if (M.net) return bitirNet(); $("bTekrar").textContent = "Yeni maç";
    const iyi = M.g[0] > M.g[1], gorev = R.GOREVLER[M.gorev], tamam = gorev.ok(M), son = D.lig >= R.RAKIPLER.length - 1, l = [[iyi ? "Galibiyet" : "Maç", iyi ? ODUL.galibiyet + D.lig * ODUL.basamak : ODUL.maglubiyet]];
    if (M.st.gol) l.push([`${M.st.gol} gol`, M.st.gol * ODUL.gol]); if (M.st.asist) l.push([`${M.st.asist} asist`, M.st.asist * ODUL.asist]); l.push([gorev.ad, tamam ? ODUL.gorev : 0]);
    const t = l.reduce((a, x) => a + x[1], 0); D.kapak += t; if (iyi) { D.gal = (D.gal || 0) + 1; if (M.lig && !son) D.lig++; } D.mac++; kaydet(); M.faz = "son";
    $("sonBas").textContent = iyi ? "Kazandın!" : "Kaybettin";
    $("sonOdul").innerHTML = l.map(([a, v]) => `<li class="${v ? "" : "yok"}"><span>${a}</span><b>${v ? "+" + v : "Olmadı"}</b></li>`).join("") + `<li class="top"><span>Toplam ${D.kapak} kapağın var</span><b>+${t}</b></li>`;
    $("sonYazi").textContent = iyi && M.lig && son ? "Ligin zirvesindesin. Efsaneler rövanş istiyor!" : `Sıradaki rakip: ${R.rakip(D.lig).ad}. ${iyi ? "Daha zorlu geliyorlar." : "Kapaklarınla oyuncularını geliştir."}`;
    saatYaz(); skor(); ekran("son"); S.macSonu(iyi ? M.golcu || M.biz[0] : M.kaleci, iyi); iyi ? Ses.gol() : Ses.eyvah();
  }

  /* ---- dugmeler ---- */
  const bas = (i, f) => $(i).addEventListener("click", () => { Ses.tik(); f(); });
  bas("bOkut", () => ar(true)); bas("bEtiketKapat", ev); bas("bDevam", () => kadro()); bas("bEvMac", () => macKur()); bas("bArCik", ev); bas("bDesteAc", desteAc); bas("bHazir", hazir); bas("bTekrar", () => { if (!canli()) return D.kadro.length === 5 ? macKur() : ev(); Ag.yolla({ t: "tekrar" }); $("bTekrar").disabled = true; $("sonYazi").textContent = "Rakibin onayı bekleniyor..."; }); bas("bKadroya", () => { Ag.kapat(); $("bTekrar").disabled = false; D.kadro.length === 5 ? kadro() : ev(); }); bas("bArkadas", () => odaCiz("ana"));
  const sesCiz = () => { $("bSes").classList.toggle("kapali", !D.ses); $("bSes").setAttribute("aria-label", D.ses ? "Sesi kapat" : "Sesi aç"); };
  $("bSes").onclick = () => { D.ses = !D.ses; kaydet(); sesCiz(); }; sesCiz();

  window.claude?.hot?.snapshot?.(() => ({ D, M: M && M.faz === "plan" ? M : null }));
  async function basla(d) {
    try {
      await Promise.race([Promise.all(['600 40px "Baloo 2"', '700 40px "Baloo 2"', '800 40px "Baloo 2"', '400 40px "Titan One"'].map(f => document.fonts.load(f, "Kğş"))), bekle(2500)]);
      await S.kur($("gl"), p => { $("yuk").style.width = 4 + p * 96 + "%"; });
      if (d?.D) D = d.D; if (d?.M) { M = d.M; turBasla(true); } else if (/[?&]etiket\b/.test(location.search)) etiketAc(); else { ev(); if (ODA && Ag.var) odaCiz("ana", "Adını yaz, Katıl'a bas."); } // etiket sayfasi yalnizca ?etiket adresinde
    } catch (e) { console.error(e); $("yukYazi").textContent = "Oyun açılamadı. Bağlantını kontrol edip sayfayı yenile."; }
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(basla) : basla(window.claude?.hot?.data);
  window.__oyun = { get M() { return M; }, get D() { return D; } };
}
