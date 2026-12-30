// Mac ortami: gokyuzu, cim, kavisli tribun, seyirci, reklam panolari ve projektorler.
(function (g) {
  const T = THREE;
  let zaman = { value: 0 }, cosku = { value: 0 };
  let tohum = 11; const rast = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647, sec = l => l[Math.floor(rast() * l.length)];
  const tuval = (w, h, ciz) => { const c = document.createElement("canvas"); c.width = w; c.height = h; ciz(c.getContext("2d"), w, h); return c; };
  const rk = h => new T.Color(h).convertSRGBToLinear(); // renkler sRGB verilir
  const doku = (c, an = 8) => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = an; return t; };

  function gokyuzu() {
    const c = tuval(1024, 512, (x, w, h) => {
      const q = x.createLinearGradient(0, 0, 0, h * .52); q.addColorStop(0, "#1f7fd6"); q.addColorStop(.55, "#5cb4f0"); q.addColorStop(1, "#d8f0ff"); x.fillStyle = q; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const X = rast() * w, Y = h * (.24 + rast() * .2), r = 14 + rast() * 22;
        for (let k = 0; k < 9; k++) { const a = X + (rast() - .5) * r * 5, b = Y + (rast() - .6) * r * .7, s = r * (.5 + rast() * .7), d = x.createRadialGradient(a, b, 0, a, b, s); d.addColorStop(0, "rgba(255,255,255,.5)"); d.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = d; x.fillRect(a - s, b - s, s * 2, s * 2); } }
    });
    const m = new T.Mesh(new T.SphereGeometry(62, 32, 20), new T.MeshBasicMaterial({ map: doku(c, 1), side: T.BackSide, depthWrite: false })); m.position.set(0, -4, 8); m.renderOrder = -9; return m;
  }

  // 44 x 34 m, kale cizgisi z = 0
  function cim(an) {
    const N = 2048, c = tuval(N, N, (x, w, h) => {
      const px = w / 44, pz = h / 34, cx = w / 2, cy = 9 * pz;
      for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? "#4c9a3a" : "#3f8a33"; x.fillRect(0, i * h / 16, w, h / 16 + 1); }
      for (let i = 0; i < 500; i++) { const X = rast() * w, Y = rast() * h, r = 20 + rast() * 90, d = x.createRadialGradient(X, Y, 0, X, Y, r), k = rast() < .5; d.addColorStop(0, k ? "rgba(150,205,70,.10)" : "rgba(20,80,30,.10)"); d.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = d; x.fillRect(X - r, Y - r, r * 2, r * 2); }
      for (const [X, Z, r, a] of [[0, .5, 2.6, .30], [0, 7.2, .8, .22]]) { x.save(); x.translate(cx + X * px, cy + Z * pz); x.scale(1, .45); const d = x.createRadialGradient(0, 0, 0, 0, 0, r * px); d.addColorStop(0, `rgba(150,130,70,${a})`); d.addColorStop(1, "rgba(150,130,70,0)"); x.fillStyle = d; x.fillRect(-r * px, -r * px, 2 * r * px, 2 * r * px); x.restore(); }
      x.strokeStyle = "rgba(255,255,255,.93)"; x.lineWidth = .11 * px;
      x.strokeRect(-20, cy, w + 40, h * 2); x.strokeRect(cx - 4.6 * px, cy, 9.2 * px, 3.6 * pz); x.strokeRect(cx - 9.5 * px, cy, 19 * px, 10 * pz);
      x.fillStyle = "#fff"; x.beginPath(); x.ellipse(cx, cy + 7 * pz, .10 * px, .10 * pz, 0, 0, 7); x.fill();
      x.save(); x.beginPath(); x.rect(0, cy + 10 * pz, w, h); x.clip(); x.beginPath(); x.ellipse(cx, cy + 7 * pz, 5 * px, 5 * pz, 0, 0, 7); x.stroke(); x.restore();
    });
    // cim telleri: yakinda gorunen ince doku
    const d = new T.CanvasTexture(tuval(512, 512, (x, w, h) => {
      x.fillStyle = "#808080"; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const X = rast() * w, Y = rast() * h, u = 7 + rast() * 13, v = Math.floor(70 + rast() * 130); x.strokeStyle = `rgba(${v},${v},${v},.55)`; x.lineWidth = 1 + rast() * 1.4; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (rast() - .5) * 7, Y - u); x.stroke(); }
    })); d.wrapS = d.wrapT = T.RepeatWrapping; d.anisotropy = an;
    const m = new T.MeshLambertMaterial({ map: doku(c, an) });
    m.onBeforeCompile = s => { s.uniforms.tel = { value: d }; s.fragmentShader = "uniform sampler2D tel;\n" + s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n float ct = texture2D(tel, vUv * vec2(24., 18.5)).r, cb = texture2D(tel, vUv * vec2(5.3, 4.1) + .37).r; diffuseColor.rgb *= .52 + .72 * ct + .24 * cb;"); };
    const o = new T.Mesh(new T.PlaneGeometry(44, 34), m); o.rotation.x = -Math.PI / 2; o.position.set(0, -.012, 8); o.receiveShadow = true; o.renderOrder = -2; return o;
  }

  // Kavis merkezi z = 10; aci 0 kalenin tam arkasi
  const MZ = 10, SIRA = 10, R0 = 15.2, DR = .82, Y0 = 1.25, DY = .46, ACI = .92, SINIR = .13; // SINIR: solu senin tribunun (pembe), sagi rakip (mavi)
  const yay = (p, m, a = ACI, seg = 48) => { const o = new T.Mesh(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), seg, Math.PI - a, 2 * a), m); o.position.z = MZ; return o; };
  function tribun(k) {
    const beton = new T.MeshStandardMaterial({ color: rk(0x7d8da3), roughness: .9, flatShading: true, side: T.DoubleSide, envMapIntensity: .35 }), koltuk = [0xa30f43, 0x0f3f96].map(q => new T.MeshStandardMaterial({ color: rk(q), roughness: .7, flatShading: true, side: T.DoubleSide, envMapIntensity: .3 })), beyaz = new T.MeshStandardMaterial({ color: rk(0xf3f6fa), roughness: .6, side: T.DoubleSide, envMapIntensity: .5 });
    const p = [[R0 - .55, 0], [R0 - .55, Y0 + .32], [R0 - .47, Y0 + .32], [R0 - .47, Y0]]; for (let i = 0; i < SIRA; i++) p.push([R0 + i * DR + DR * .6, Y0 + i * DY], [R0 + i * DR + DR * .6, Y0 + (i + 1) * DY]);
    k.add(yay(p, beton)); for (let i = 0; i < SIRA; i++) { const r = R0 + i * DR + DR * .5, y = Y0 + i * DY; [[Math.PI - SINIR, ACI + SINIR], [Math.PI - ACI, ACI - SINIR]].forEach(([bas, boy], t) => { const o = new T.Mesh(new T.LatheGeometry([[r - .3, y + .2], [r, y + .2], [r + .06, y + .52]].map(q => new T.Vector2(...q)), 30, bas, boy), koltuk[t]); o.position.z = MZ; k.add(o); }); }
    const rs = R0 + SIRA * DR + .5, ys = Y0 + SIRA * DY; k.add(yay([[rs, 0], [rs, ys + 2.5]], beton));
    k.add(yay([[rs + .4, ys + 2.7], [R0 + 2.6, ys + 1.95], [R0 + 2.6, ys + 1.6], [rs, ys + 2.4]], beyaz));
    k.add(yay([[R0 + 2.58, ys + 2.0], [R0 + 2.55, ys + 1.5]], new T.MeshBasicMaterial({ color: rk(0x14284f), side: T.DoubleSide })));
    for (const a of [-.78, -.47, -.16, .16, .47, .78]) { const d = new T.Mesh(new T.CylinderGeometry(.09, .09, 2.6, 8), beyaz), r = R0 + SIRA * DR - .6; d.position.set(Math.sin(a) * r, ys + 1.0, MZ - Math.cos(a) * r); k.add(d); }
    // arka duvarda taraftar pankartlari
    const f = getComputedStyle(document.body).fontFamily; [["Haydi!", "#ff2f72", "#fff"], ["Gol gol gol", "#1668e0", "#fff"], ["Topla, oyna", "#fff", "#1660cf"]].forEach(([yazi, a, b], i) => {
      const ac = [-.42, .42, .74][i], r = rs - .12, m = new T.Mesh(new T.PlaneGeometry(4.6, 1.15), new T.MeshLambertMaterial({ map: doku(tuval(768, 192, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; x.font = `800 100px ${f}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(yazi, w / 2, h * .53, w - 40); })) }));
      m.position.set(Math.sin(ac) * r, ys + 1.6, MZ - Math.cos(ac) * r); m.rotation.y = -ac; k.add(m); });
    return ys;
  }
  // Taraftarlar: oyuncular gibi iri kafali; yuz, atki, bere ve bayrak ayri ornekli aglar
  function seyirci(k) {
    const yer = [], bol = [-.31, SINIR, .52]; // merdiven bosluklari
    for (let i = 0; i < SIRA; i++) { const r = R0 + i * DR + .22, n = Math.floor(2 * (ACI - .07) * r / .74); for (let j = 0; j < n; j++) { const a = -ACI + .07 + 2 * (ACI - .07) * (j + (i % 2 ? .75 : .25)) / n; if (bol.some(b => Math.abs(a - b) < .034) || rast() < .04) continue; yer.push([a, r, Y0 + i * DY]); } }
    const kipir = (m, dalga) => { m.onBeforeCompile = s => { s.uniforms.zaman = zaman; s.uniforms.cosku = cosku; s.vertexShader = "uniform float zaman, cosku;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
 float fz = instanceMatrix[3].x * 7.3 + instanceMatrix[3].y * 13.1; ${dalga ? "float kn = position.x - .42; transformed.z += sin(zaman * 5. + kn * 7. + fz) * .13 * kn;" : ""} transformed.y += abs(sin(zaman * (2.2 + 4. * cosku) + fz)) * (.03 + .30 * cosku); transformed.x += sin(zaman * 1.7 + fz) * .03 * position.y;`); }; m.customProgramCacheKey = () => "seyirci" + (dalga ? 1 : 0); return m; };
    const agL = [], n = yer.length, ag = (geo, o = {}, dalga) => { const m = new T.InstancedMesh(geo, kipir(new T.MeshLambertMaterial(o), dalga), n); m.ad = 0; m.frustumCulled = false; agL.push(m); k.add(m); return m; };
    const kure = (r, a, b, ...y) => new T.SphereGeometry(r, a, b, ...y), it = (q, x, y, z) => { q.translate(x, y, z); return q; }, lat = (p, a = 10) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), a);
    // forma: omuzdan bele, ortasinda beyaz kusak
    const formaD = doku(tuval(16, 64, x => { x.fillStyle = "#fff"; x.fillRect(0, 0, 16, 64); }), 1), gov = lat([[.20, .18], [.25, .34], [.28, .52], [.25, .66], [.12, .74], [.001, .75]], 12); gov.scale(1.08, 1, .8);
    const kusak = lat([[.262, .40], [.286, .46], [.288, .53], [.283, .56]], 12); kusak.scale(1.09, 1, .82);
    const atki = new T.TorusGeometry(.165, .062, 6, 14); atki.rotateX(Math.PI / 2); atki.scale(1.1, 1, 1); it(atki, 0, .755, .01);
    const kolG = yon => { const q = lat([[.001, -.05], [.075, 0], [.070, .24], [.056, .40], [.078, .46], [.080, .53], [.001, .60]], 7); q.rotateZ(-.42 * yon); return it(q, .25 * yon, .60, .02); };
    const kafa = kure(.30, 16, 12); kafa.scale(1, .97, .95); it(kafa, 0, 1.06, 0); const kulak = [1, -1].map(y => it(kure(.075, 7, 5), .295 * y, 1.03, 0));
    const sacK = kure(.325, 14, 7, 0, 7, 0, 1.5); sacK.rotateX(-.44); it(sacK, 0, 1.085, -.02); const sacA = kure(.40, 12, 9); sacA.scale(1.04, .95, .9); it(sacA, 0, 1.19, -.12); const topuz = kure(.13, 8, 6); it(topuz, 0, 1.44, -.12);
    const bere = lat([[.325, -.03], [.345, .02], [.335, .09], [.30, .19], [.20, .29], [.001, .33]], 14); bere.rotateX(-.20); it(bere, 0, 1.15, -.01); const bant = lat([[.338, -.05], [.362, -.04], [.362, .05], [.338, .06]], 14); bant.rotateX(-.20); it(bant, 0, 1.15, -.01); const ponpon = it(kure(.085, 7, 5), 0, 1.50, -.08);
    // yuz: kafanin onune oturan seffaf yama; uc ayri ifade
    const yuzG = kure(.304, 14, 10, Math.PI / 2 - .85, 1.7, .95, 1.25); yuzG.scale(1, .97, .95); it(yuzG, 0, 1.06, 0);
    const yuzD = tip => doku(tuval(128, 96, x => {
      x.lineCap = "round"; const goz = (X, kapali) => { if (kapali) { x.strokeStyle = "#22160f"; x.lineWidth = 6; x.beginPath(); x.arc(X, 43, 10, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); return; } x.fillStyle = "#fff"; x.beginPath(); x.ellipse(X, 36, 12, 13, 0, 0, 7); x.fill(); x.fillStyle = "#22160f"; x.beginPath(); x.ellipse(X, 37, 7, 8.5, 0, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(X + 2.5, 33, 2.6, 0, 7); x.fill(); };
      goz(37, tip === 2); goz(91, tip === 2); x.strokeStyle = "#2c1a12"; x.lineWidth = 6; for (const y of [-1, 1]) { x.beginPath(); x.moveTo(64 + y * 15, tip === 1 ? 16 : 18); x.lineTo(64 + y * 39, tip === 1 ? 13 : 15); x.stroke(); }
      x.fillStyle = "#7c1f26"; x.beginPath(); if (tip === 1) x.ellipse(64, 74, 13, 15, 0, 0, 7); else { x.moveTo(42, 64); x.quadraticCurveTo(64, 68, 86, 64); x.quadraticCurveTo(80, 90, 64, 90); x.quadraticCurveTo(48, 90, 42, 64); } x.fill(); x.fillStyle = "#fff"; x.beginPath(); if (tip === 1) x.ellipse(64, 64, 9, 4, 0, 0, 7); else { x.moveTo(45, 66); x.quadraticCurveTo(64, 70, 83, 66); x.lineTo(80, 73); x.quadraticCurveTo(64, 77, 48, 73); } x.fill();
    }), 4);
    const bez = new T.PlaneGeometry(.95, .58, 8, 2); it(bez, .42 + .475, 1.78, .03); const sopa = it(new T.CylinderGeometry(.02, .02, 1.1, 5), .42, 1.55, .03);
    const beyaz = 0xffffff, L = { gov: ag(gov, { map: formaD }), kusak: ag(kusak), atki: ag(atki), k1: ag(kolG(1)), k2: ag(kolG(-1)), kafa: ag(kafa), u1: ag(kulak[0]), u2: ag(kulak[1]), sacK: ag(sacK), sacA: ag(sacA), topuz: ag(topuz), bere: ag(bere), bant: ag(bant), ponpon: ag(ponpon), bez: ag(bez, { side: T.DoubleSide }, true), sopa: ag(sopa) }, Y = [0, 1, 2].map(t => ag(yuzG, { map: yuzD(t), alphaTest: .45 }));
    const o = new T.Object3D(), ten = ["#ffd9b8", "#f3c09a", "#dba077", "#a86c46", "#7d4c31"], tel = ["#2a1a14", "#4a2c1c", "#1b1512", "#a35a26", "#e0b04e"], PEMBE = ["#ff2f72", "#ff2f72", "#e01a5c", "#ff6a9b"], MAVI = ["#1668e0", "#1668e0", "#0c4fb8", "#4f9bff"];
    yer.forEach(([a, r, y]) => {
      const sira = (y - Y0) / DY, g_ = .86 - .030 * sira, mavi = a > SINIR, tk = rk(sec(mavi ? MAVI : PEMBE)), ana = rk(mavi ? MAVI[0] : PEMBE[0]), be = rk(beyaz), koyu = rk(mavi ? "#0c2f78" : "#a30f43"), d = rk(sec(ten)), h = rk(sec(tel));
      o.position.set(Math.sin(a) * r, y, MZ - Math.cos(a) * r); o.rotation.set(0, -a + (rast() - .5) * .35, 0); o.scale.setScalar(.95 + rast() * .14); o.updateMatrix();
      const koy = (m, c) => { m.setMatrixAt(m.ad, o.matrix); m.setColorAt(m.ad++, c.clone().multiplyScalar(g_)); }, ters = rast() < .22;
      koy(L.gov, ters ? be : tk); koy(L.kusak, ters ? ana : be); koy(L.kafa, d); koy(L.u1, d); koy(L.u2, d); koy(Y[Math.floor(rast() * 3)], be); if (rast() < .4) koy(L.atki, ters ? ana : be);
      const q = rast(); if (q < .28) { koy(L.bere, ana); koy(L.bant, koyu); if (rast() < .5) koy(L.ponpon, koyu); } else if (q < .42) koy(L.sacA, h); else { koy(L.sacK, h); if (q > .84) koy(L.topuz, h); }
      const bayrak = sira > 1 && rast() < .07; if (bayrak || rast() < .42) { koy(L.k1, d); if (!bayrak) koy(L.k2, d); } if (bayrak) { koy(L.sopa, be); koy(L.bez, ana); }
    });
    for (const m of agL) m.count = m.ad;
  }
  function panolar(k, an) {
    const f = getComputedStyle(document.body).fontFamily, W = 4096, H = 176, c = tuval(W, H, (x, w, h) => {
      const n = 8, l = [["#ff2f72", "#fff"], ["#fff", "#14284f"], ["#14284f", "#ffcf33"], ["#ffcf33", "#14284f"]]; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 80px ${f}`;
      for (let i = 0; i < n; i++) { const [a, b] = l[i % 4]; x.fillStyle = a; x.fillRect(i * w / n, 0, w / n + 1, h); x.fillStyle = b; x.fillText(i % 2 ? "Okut, topla" : "Kapak Ligi", (i + .5) * w / n, h * .53, w / n - 40); }
      x.fillStyle = "rgba(255,255,255,.16)"; x.fillRect(0, 0, w, h * .1);
    });
    const t = doku(c, an); t.wrapS = T.RepeatWrapping; t.repeat.x = -1; const a = .84;
    const p = new T.Mesh(new T.CylinderGeometry(12.75, 12.75, .92, 64, 1, true, Math.PI - a, 2 * a), new T.MeshBasicMaterial({ map: t, side: T.BackSide })); p.position.set(0, .47, MZ); k.add(p);
    const arka = yay([[12.8, 0], [12.8, .95], [12.95, .95], [12.95, 0]], new T.MeshLambertMaterial({ color: rk(0x2a2d33), side: T.DoubleSide }), a); arka.position.y = .005; k.add(arka);
  }
  function projektor(k, ys) {
    const isik = doku(tuval(128, 128, (x) => { const q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(.22, "rgba(255,250,225,.6)"); q.addColorStop(1, "rgba(255,245,210,0)"); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }), 1), metal = new T.MeshLambertMaterial({ color: rk(0xdfe6ee) }), lamba = new T.MeshBasicMaterial({ color: rk(0xffffff) });
    for (const a of [-.5, .5]) { const r = R0 + SIRA * DR + 2, X = Math.sin(a) * r, Z = MZ - Math.cos(a) * r, d = new T.Mesh(new T.CylinderGeometry(.16, .22, 8, 8), metal); d.position.set(X, ys + 3, Z); k.add(d);
      const kafa = new T.Group(); kafa.position.set(X, ys + 7.2, Z); kafa.lookAt(0, 0, 6); const pl = new T.Mesh(new T.BoxGeometry(3.2, 1.8, .2), metal); kafa.add(pl); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const l = new T.Mesh(new T.CircleGeometry(.3, 14), lamba); l.position.set(-1.14 + i * .76, -.42 + j * .84, .12); kafa.add(l); } k.add(kafa);
      const s = new T.Sprite(new T.SpriteMaterial({ map: isik, transparent: true, opacity: .8, depthWrite: false })); s.scale.set(7.5, 5, 1); s.position.set(X * .98, ys + 7.2, Z + .8); k.add(s); }
  }
  async function kur(k, an) { try { await document.fonts.load('800 104px "Baloo 2"', "Kapak Ligi"); } catch {} k.add(gokyuzu(), cim(an)); const ys = tribun(k); seyirci(k); panolar(k, an); projektor(k, ys); }
  g.Stadyum = { kur, kare(dt) { zaman.value += dt; cosku.value += -cosku.value * Math.min(1, dt * .55); }, cos(v = 1) { cosku.value = v; } };
})(window);
