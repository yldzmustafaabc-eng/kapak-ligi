// Denge benzetimi: node test-denge.js [satir 0-4 | ozet]   (insan becerisi 0..1; satirlari ayri ayri paralel calistir)
require("./kurallar.js"); const R = Kurallar, { K, AYAR } = R, r = Math.random, gs = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
function sut(id, gel, poz, rk, rg, b, sup, ek = 1) {
  const p = R.POZ[poz], rf = R.deger(rk, "refleks", rg), hiz = .55 + r() * .3, n = { x: (r() < .5 ? -1 : 1) * (2.05 + gs() * (.45 - .3 * b)), y: r() < .5 ? .5 : 1.95 };
  if (p.sav && r() < (poz === "frikik" ? .45 - .3 * b : poz === "uzak" ? .5 - .3 * b : .35 - .2 * b)) return 0; // savunmaya takilma
  const t = R.sutSapma(n, R.deger(id, "sut", gel), hiz, sup ? .1 : p.sapma * ek), d = R.botDalis(Math.max(0, rf - (sup ? 5 : 0)), t, hiz);
  return R.isabet(t) && !R.kurtarir(rf - (sup ? 3 : 0), d, t, p.acik) ? 1 : 0;
}
function kurtar(v, kl, gel, rg, poz, zor, b) {
  const rf = R.deger(kl, "refleks", gel), s = R.deger(v, "sut", rg), t = R.sutSapma(R.botNisan(v), s, .6, .8), sure = R.topSuresi(s, zor) * ({ karsi: .88, kafa: .85, uzak: 1.12, frikik: 1.12 }[poz] || 1);
  if (!R.isabet(t)) return 0; const tep = (.95 - .4 * b) + gs() * .1, h = { x: t.x + gs() * (.55 - .3 * b), y: t.y + gs() * .3 };
  if (tep > sure) return 1; return R.kurtarir(rf, R.dalisUlas(rf, R.usta(kl, gel), { x: 0, y: 1.1 }, h, sure - tep), t, false) ? 0 : 1;
}
function mac(rakip, b, gel, lig = 1) {
  const p = R.paket(), q = R.paket(), A = { k: p[1], o: [p[0], p[2], p[3], p[4]] }, B = { k: q[1], o: [q[0], q[2], q[3], q[4]] }, rg = R.rakipGel(rakip), z = rakip.zor, G = Object.fromEntries(Object.keys(K).map(i => [i, gel]));
  let g = [0, 0], e = [0, 0], c = 0, say = {}, t = 0, son = null, hc = null; const tk = { kaptan: 1, gozcu: 1, ofsayt: 1, gazoz: 1 };
  for (; t < AYAR.tur; t++) {
    e = e.map(x => Math.min(AYAR.enerjiAzami, x + AYAR.enerjiTur)); const olay = t ? R.olaySec(r, son) : null; son = olay?.id; if (olay?.enerji) e = e.map(q => Math.min(AYAR.enerjiAzami, q + olay.enerji));
    let kul = null; if (r() < .6) { const l = Object.keys(tk).filter(q => tk[q]); kul = l[Math.floor(r() * l.length)] || null; if (kul) tk[kul] = 0; } if (kul === "gazoz") e[0] = Math.min(AYAR.enerjiAzami, e[0] + 3);
    const y = R.botHamle(B.o, A.o, lig ? e[1] : null, lig ? e[0] : null, z, rg, G, r, olay), dolu = [0, 1, 2].filter(i => y[i]), gor = kul === "gozcu" ? dolu : dolu.length ? [dolu[Math.floor(r() * dolu.length)]] : [];
    const x = R.botHamle(A.o, B.o, lig ? e[0] : null, lig ? e[1] : null, b * .8, G, rg, r, olay, Object.fromEntries(gor.map(i => [i, y[i]])));
    const ek = { olay, kaptan: kul === "kaptan" ? [0, 1, 2].filter(i => x[i])[0] : null, rKaptan: r() < z * R.AYAR.rakipKaptan ? dolu[Math.floor(r() * dolu.length)] : null };
    [x, y].forEach((d, i) => d.forEach(k => k && (e[i] -= K[k].bedel))); const s = R.carpis(x, y, G, rg, ek); if (!s.taraf) { say.bos = (say.bos || 0) + 1; continue; }
    if (s.taraf < 0 && kul === "ofsayt") { say.ofsayt = (say.ofsayt || 0) + 1; continue; } const pz = R.pozisyon(s, s.taraf > 0 ? x : y, s.taraf > 0 ? G : rg); say[(s.taraf > 0 ? "+" : "-") + pz.tip] = (say[(s.taraf > 0 ? "+" : "-") + pz.tip] || 0) + 1;
    if (s.taraf > 0) { const sup = c > 2; if (sup) c = 0; if (s.koridor.some(k => k.ustun > 0 && k.kazanan > 0)) c++;
      if (pz.tip === "frikik" || pz.tip === "karsi") g[0] += sut(s.vuran, G, pz.tip, B.k, rg, b, sup);
      else if (pz.tip === "merkez") { { const calim = r() < .35, sans = calim ? (.55 + .4 * b - z * .12) ** 2 : .5 + .4 * b - z * .2; if (r() < sans) { const v = sut(s.vuran, G, "karsi", B.k, rg, b, sup); g[0] += v; if (!calim) c += v; if (!v && r() < .25) g[0] += r() < .55 + .4 * b ? sut(s.vuran, G, "kafa", B.k, rg, b, false, 1.9 - b * .6) : 0; } else if (calim && r() < .35) g[0] += sut(s.vuran, G, "penalti", B.k, rg, b, false); } }
      else if (r() < .55 + .4 * b) { const v = sut(s.vuran, G, "kafa", B.k, rg, b, false, 1.9 - b * .6); g[0] += v; c += v; } }
    else { let poz = { merkez: "uzak", kanat: "dar" }[pz.tip] || pz.tip, h = hc = R.hucumSec(pz.tip, hc), ek = 1; say["r" + h] = (say["r" + h] || 0) + 1;
      if (h === "pas") { if (r() < .35 + .45 * b - z * .2) { c++; continue; } poz = "karsi"; if (r() < z * .35) h = "calim"; }
      if (h === "calim") { let kes = 0; for (let j = 0, n = pz.tip !== "karsi" && z < .6 ? 2 : 1; j < n && !kes; j++) { const sure = R.mudahaleSuresi(A.o[j], s.vuran, z), kandi = r() < R.sahte(z) * (.45 - .35 * b); kes = !kandi && .60 - .20 * b + gs() * .09 < sure - .07; } if (kes) { c++; continue; } poz = "karsi"; }
      if (h === "orta") { if (Math.abs(gs() * (.24 - .14 * b)) < R.ortaPay(z)) { c++; continue; } poz = "kafa"; }
      const v = kurtar(s.vuran, A.k, G, rg, poz, z, b); g[1] += v; c += !v; }
  }
  return { g, say, t };
}
const SEC = process.argv[2], T = { guc: 0 }, O = { guc: 1, sut: 1, pas: 1, refleks: 1 }, U = { guc: 2, sut: 3, pas: 3, refleks: 3 };
for (const [ad, b, gel] of [["acemi", .2, T], ["orta", .5, T], ["orta+1", .5, O], ["iyi", .85, T], ["iyi+tam", .85, U]].filter((_, i) => SEC == null || +SEC === i)) console.log(ad.padEnd(8), R.RAKIPLER.map((k, i) => { let w = 0, l = 0, N = 400; for (let j = 0; j < N; j++) { const m = mac(k, b, gel); w += m.g[0] > m.g[1]; l += m.g[0] < m.g[1]; } return `${i + 1}:${(w / N * 100).toFixed(0)}/${(l / N * 100).toFixed(0)}`; }).join("  "));
if (SEC != null && SEC !== 'ozet') process.exit(); const say = {}; let N = 500, gol = [0, 0], tt = 0; for (let j = 0; j < N; j++) { const m = mac(R.RAKIPLER[3], .5, T); gol[0] += m.g[0]; gol[1] += m.g[1]; tt += m.t; for (const k in m.say) say[k] = (say[k] || 0) + m.say[k]; }
console.log("mac basina", Object.fromEntries(Object.entries(say).map(([k, v]) => [k, +(v / N).toFixed(2)])), "gol", gol.map(x => (x / N).toFixed(1)).join("-"), "tur", (tt / N).toFixed(1));
