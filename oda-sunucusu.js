// Kapak Ligi mac odasi. Iki oyuncuyu bulusturur, kartlari ikisi de hazir olunca acar, hareketleri iletir.
// Hamle aralarinda uyur (WebSocket hibernation); bu yuzden butun durum depoda tutulur.
import { DurableObject } from "cloudflare:workers";

const IZIN = /^https:\/\/yldzmustafaabc-eng\.github\.io$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const DK = 60e3, SAKLA = 80, AZAMI = 4096;
const json = (o, kaynak, durum = 200) => new Response(JSON.stringify(o), { status: durum, headers: { "content-type": "application/json", "access-control-allow-origin": kaynak, vary: "origin" } });

export default {
  async fetch(istek, ortam) {
    const u = new URL(istek.url), kaynak = istek.headers.get("origin") || "";
    if (!IZIN.test(kaynak)) return new Response("Kapak Ligi", { status: 403 });
    if (u.pathname === "/oda" && istek.method === "POST") {
      for (let i = 0; i < 12; i++) {
        const kod = String(1000 + crypto.getRandomValues(new Uint16Array(1))[0] % 9000);
        if (await ortam.ODA.get(ortam.ODA.idFromName(kod)).ac()) return json({ kod }, kaynak);
      }
      return json({ hata: "dolu" }, kaynak, 503);
    }
    const m = u.pathname.match(/^\/oda\/(\d{4})$/);
    if (m && istek.headers.get("upgrade") === "websocket") return ortam.ODA.get(ortam.ODA.idFromName(m[1])).fetch(istek);
    return new Response("Yok", { status: 404 });
  },
};

const temizAd = s => String(s ?? "").replace(/[^\p{L}\p{N} _.-]/gu, "").trim().slice(0, 12) || "Oyuncu";
const kimlik = s => typeof s === "string" && /^[a-z]{2,12}$/.test(s);
const dizi = d => Array.isArray(d) && d.length === 3 && d.every(x => x === null || kimlik(x)) ? d : [null, null, null];

export class Oda extends DurableObject {
  constructor(ctx, ortam) {
    super(ctx, ortam);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    ctx.blockConcurrencyWhile(async () => { this.d = await ctx.storage.get("d"); });
  }
  kaydet() { return this.ctx.storage.put("d", this.d); }
  async ac() { // bos odayi ayirir
    if (this.d) return false;
    this.d = { o: [], tur: 0, acilis: Date.now() }; await this.kaydet(); await this.ctx.storage.setAlarm(Date.now() + 15 * DK); return true;
  }
  async fetch() {
    const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b); return new Response(null, { status: 101, webSocket: a });
  }
  soket(i) { return this.ctx.getWebSockets().find(w => w.readyState === 1 && w.deserializeAttachment()?.i === i); }
  ham(i, m) { try { this.soket(i)?.send(JSON.stringify(m)); } catch {} }
  // numarali mesaj: baglanti koparsa donuste kaldigi yerden yeniden yollanir
  yolla(i, m) { const o = this.d.o[i]; if (!o) return; m = { n: ++o.cikan, ...m }; o.kuyruk.push(m); if (o.kuyruk.length > SAKLA) o.kuyruk.shift(); this.ham(i, m); }
  basla() {
    const d = this.d; d.tohum = crypto.getRandomValues(new Uint32Array(1))[0]; this.turSifirla(0);
    d.o.forEach(o => o.tekrar = false); d.o.forEach((_, i) => this.yolla(i, { t: "basla", ben: i, tohum: d.tohum, rakip: { ad: d.o[1 - i].ad, kadro: d.o[1 - i].kadro } }));
  }
  turSifirla(tur) { Object.assign(this.d, { tur, geldi: [0, 0], kart: [null, null], taslak: [null, null], gozcu: [0, 0] }); }

  async webSocketMessage(ws, veri) {
    if (typeof veri !== "string" || veri.length > AZAMI) return ws.close(1009, "buyuk");
    let m; try { m = JSON.parse(veri); } catch { return; } if (!m || typeof m !== "object") return;
    if (m.t === "gir") return this.gir(ws, m);
    const i = ws.deserializeAttachment()?.i, d = this.d, o = d?.o[i]; if (!o || d.bitti) return;
    if (m.n !== o.gelen + 1) return; o.gelen = m.n; // yinelenen mesaj sayilmaz
    const k = 1 - i;
    if (m.t === "hazirim" && Number.isInteger(m.tur) && m.tur === d.tur + 1) { d.geldi[i] = 1; if (d.geldi[k]) { this.turSifirla(m.tur); for (const x of [0, 1]) this.yolla(x, { t: "tur", tur: m.tur }); } }
    else if (m.t === "taslak" && !d.kart[i]) { d.taslak[i] = dizi(m.d); if (d.gozcu[k]) this.yolla(k, { t: "taslak", tur: d.tur, d: d.taslak[i] }); }
    else if (m.t === "gozcu" && !d.gozcu[i]) { d.gozcu[i] = 1; this.yolla(i, { t: "taslak", tur: d.tur, d: d.kart[k]?.d || d.taslak[k] || [null, null, null] }); this.yolla(k, { t: "gozcu", tur: d.tur }); }
    else if (m.t === "kart" && m.tur === d.tur && !d.kart[i]) {
      const kul = m.kul && ["kaptan", "gozcu", "ofsayt", "gazoz"].includes(m.kul.tip) ? { tip: m.kul.tip, k: [0, 1, 2].includes(m.kul.k) ? m.kul.k : null } : null;
      d.kart[i] = { d: dizi(m.d), kul }; if (d.gozcu[k]) this.yolla(k, { t: "taslak", tur: d.tur, d: d.kart[i].d });
      if (d.kart[k]) for (const x of [0, 1]) this.yolla(x, { t: "kart", tur: d.tur, ...d.kart[1 - x] }); else this.yolla(k, { t: "hazir", tur: d.tur });
    }
    else if (m.t === "ilet" && m.m && typeof m.m === "object") this.yolla(k, { t: "ilet", m: m.m });
    else if (m.t === "tekrar") { o.tekrar = true; if (d.o[k]?.tekrar) this.basla(); else this.yolla(k, { t: "tekrar" }); }
    else if (m.t === "ayril") return this.ayril(i);
    await this.kaydet();
  }
  async gir(ws, m) {
    const d = this.d, reddet = t => { ws.send(JSON.stringify({ t })); ws.close(4000, t); };
    if (!d || d.bitti) return reddet("yok"); if (typeof m.anahtar !== "string" || m.anahtar.length < 16 || m.anahtar.length > 64) return reddet("yok");
    let i = d.o.findIndex(o => o.anahtar === m.anahtar); const yeni = i < 0;
    if (yeni) {
      if (d.o.length > 1) return reddet("dolu"); if (!Array.isArray(m.kadro) || m.kadro.length !== 5 || !m.kadro.every(kimlik)) return reddet("yok");
      i = d.o.push({ anahtar: m.anahtar, ad: temizAd(m.ad), kadro: m.kadro, cikan: 0, gelen: 0, kuyruk: [], tekrar: false }) - 1;
    } else for (const w of this.ctx.getWebSockets()) if (w !== ws && w.deserializeAttachment()?.i === i) { w.serializeAttachment(null); w.close(4001, "yeni"); }
    ws.serializeAttachment({ i }); const o = d.o[i], son = Number(m.son) || 0;
    ws.send(JSON.stringify({ t: "girdi", ben: i, gelen: o.gelen })); o.kuyruk = o.kuyruk.filter(x => x.n > son); o.kuyruk.forEach(x => ws.send(JSON.stringify(x)));
    if (!yeni) this.ham(1 - i, { t: "dondu" }); else if (d.o.length === 2) { this.basla(); await this.ctx.storage.setAlarm(Date.now() + 30 * DK); }
    if (!this.soket(1 - i) && d.o.length === 2) this.ham(i, { t: "koptu" });
    await this.kaydet();
  }
  async ayril(i) { this.ham(1 - i, { t: "ayrildi" }); this.d.bitti = true; await this.kaydet(); await this.ctx.storage.setAlarm(Date.now() + 2000); }
  async webSocketClose(ws, kod) {
    try { ws.close(kod >= 3000 || kod === 1000 ? kod : 1000); } catch {} // kapanisi onayla, yoksa telefon koptugunu gec anlar
    const i = ws.deserializeAttachment()?.i; if (i == null || !this.d || this.d.bitti) return; ws.serializeAttachment(null);
    if (kod === 4002 || this.d.o.length < 2 && kod === 1000) return this.ayril(i); // sayfa kapandi ya da odadan vazgecildi
    this.ham(1 - i, { t: "koptu" }); if (!this.soket(1 - i)) await this.ctx.storage.setAlarm(Date.now() + 2 * DK);
  }
  webSocketError(ws) { return this.webSocketClose(ws, 1006); }
  async alarm() { // bos ya da bitmis odayi siler; suren mac varsa biraz daha bekler
    const d = this.d; if (d && !d.bitti && d.o.length === 2 && (this.soket(0) || this.soket(1)) && Date.now() - d.acilis < 180 * DK) return this.ctx.storage.setAlarm(Date.now() + 30 * DK);
    for (const w of this.ctx.getWebSockets()) try { w.close(4000, "bitti"); } catch {} this.d = undefined; await this.ctx.storage.deleteAll();
  }
}
