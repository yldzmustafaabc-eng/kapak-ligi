// Arkadas maci baglantisi: oda kurma, mesaj sirasi, kopunca yeniden baglanma. Oyun kurali bilmez.
(function (g) {
  const YEREL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), YAYIN = "https://kapak-ligi.kapak-ligi-sunucu.workers.dev"; // yayindaki oda sunucusu
  const ADRES = YEREL ? "http://localhost:8787" : YAYIN, BEKLE = 20; // kopan oyuncu icin taninan saniye
  let ws = null, kod, ben, anahtar, giris, gs, atis = 0, gelen, giden, kuyruk, bek, canli = false, bagli = false, karsi = true, son = 0, geri = null, dinle = () => {}, tekrarT;
  const say = (kim, bit) => { clearInterval(geri); let n = BEKLE; dinle("sayac", { kim, n }); geri = setInterval(() => { if (--n > 0) return dinle("sayac", { kim, n }); clearInterval(geri); bit(); }, 1000); };
  const sus = () => { clearInterval(geri); geri = null; dinle("sayac", null); };
  function dagit(m) { const b = bek.find(x => x.uy(m)); if (b) { bek.splice(bek.indexOf(b), 1); clearTimeout(b.z); b.r(m); return; } kuyruk.push(m); }
  // karsi taraf artik yok: bekleyen herkes bos doner, maci bilgisayar surdurur
  function dus(neden) { if (!canli) return; canli = false; sus(); clearTimeout(tekrarT); const w = ws; ws = null; if (w?.readyState === 1) { try { w.send(JSON.stringify({ n: ++gs, t: "ayril" })); } catch {} w.close(4002); } bek.splice(0).forEach(b => { clearTimeout(b.z); b.r(null); }); dinle("dustu", neden); }
  function baglan() {
    if (!canli) return; const w = ws = new WebSocket(ADRES.replace("http", "ws") + "/oda/" + kod); son = Date.now();
    w.onopen = () => w.send(JSON.stringify({ t: "gir", anahtar, ...giris, son: gelen }));
    w.onmessage = e => {
      if (w !== ws) return; son = Date.now(); if (e.data === "pong") return; let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.n) { if (m.n <= gelen) return; gelen = m.n; }
      if (m.t === "girdi") { bagli = true; ben = m.ben; giden = giden.filter(x => x.n > m.gelen); giden.forEach(x => w.send(JSON.stringify(x))); karsi = true; sus(); return dinle("girdi"); }
      if (m.t === "yok" || m.t === "dolu") { canli = false; sus(); ws = null; bek.splice(0).forEach(b => b.r(null)); return dinle(m.t); }
      if (m.t === "koptu") { karsi = false; return say("rakip", () => dus("rakip")); } if (m.t === "dondu") { karsi = true; return sus(); } if (m.t === "ayrildi") return dus("rakip");
      if (["basla", "hazir", "taslak", "gozcu", "tekrar"].includes(m.t)) return dinle(m.t, m); if (m.t === "ilet") { if (m.m.p) return dinle("parca", m.m); return dagit({ ...m.m, t: "ilet", n: m.m.k }); } dagit(m);
    };
    w.onclose = () => { if (w !== ws || !canli) return; if (bagli) { bagli = false; say("ben", () => dus("ben")); } else if (geri == null) say("ben", () => dus("ben")); tekrarT = setTimeout(baglan, 1200); };
  }
  const yenile = () => { const w = ws; ws = null; try { w.close(4005); } catch {} if (bagli) { bagli = false; say("ben", () => dus("ben")); } clearTimeout(tekrarT); baglan(); };
  setInterval(() => { if (!canli || !ws) return; if (Date.now() - son > 20000) return yenile(); if (ws.readyState === 1) ws.send("ping"); }, 7000);
  addEventListener("online", () => canli && ws && yenile()); document.addEventListener("visibilitychange", () => { if (!document.hidden && canli && ws && Date.now() - son > 9000) yenile(); }); // telefon uykudan dondu
  addEventListener("pagehide", e => { if (canli && !e.persisted) ws?.close(4002); });
  const yolla = m => { if (!canli) return 0; m = { n: ++gs, ...m }; giden.push(m); if (giden.length > 120) giden.shift(); if (bagli && ws?.readyState === 1) ws.send(JSON.stringify(m)); return m.n; };
  g.Ag = {
    get var() { return !!ADRES; }, get canli() { return canli; }, get kod() { return kod; }, get ben() { return ben; }, dinle(f) { dinle = f; },
    async kur() { const c = await fetch(ADRES + "/oda", { method: "POST" }), j = await c.json(); if (!j.kod) throw Error("oda yok"); return j.kod; },
    gir(k, bilgi) { this.kapat(); kod = k; giris = bilgi; anahtar = crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, "0")).join(""); gs = gelen = 0; giden = []; kuyruk = []; bek = []; canli = true; bagli = false; geri = null; baglan(); },
    yolla, ilet(m) { const no = ++atis; yolla({ t: "ilet", m: { ...m, k: no } }); return no; }, temizle() { kuyruk = []; },
    // uygun ilk mesaji bekler; sure dolarsa ya da karsi taraf giderse null
    al(uy, ms) { const i = kuyruk?.findIndex(uy) ?? -1; if (i >= 0) return Promise.resolve(kuyruk.splice(i, 1)[0]); if (!canli) return Promise.resolve(null); return new Promise(r => { const b = { uy, r }; b.z = setTimeout(() => { bek.splice(bek.indexOf(b), 1); r(null); }, ms); bek.push(b); }); },
    dus, kapat() { if (!canli) return; const f = dinle; dinle = () => {}; dus(); dinle = f; },
  };
})(window);
