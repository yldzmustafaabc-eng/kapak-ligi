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
  const MZ = 10, SIRA = 10, R0 = 15.2, DR = .82, Y0 = 1.25, DY = .46, ACI = .92;
  const yay = (p, m, a = ACI, seg = 48) => { const o = new T.Mesh(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), seg, Math.PI - a, 2 * a), m); o.position.z = MZ; return o; };
  function tribun(k) {
    const beton = new T.MeshStandardMaterial({ color: rk(0x7d8da3), roughness: .9, flatShading: true, side: T.DoubleSide, envMapIntensity: .35 }), koltuk = new T.MeshStandardMaterial({ color: rk(0x9c1540), roughness: .7, flatShading: true, side: T.DoubleSide, envMapIntensity: .3 }), beyaz = new T.MeshStandardMaterial({ color: rk(0xf3f6fa), roughness: .6, side: T.DoubleSide, envMapIntensity: .5 });
    const p = [[R0 - .55, 0], [R0 - .55, Y0 + .32], [R0 - .47, Y0 + .32], [R0 - .47, Y0]]; for (let i = 0; i < SIRA; i++) p.push([R0 + i * DR + DR * .6, Y0 + i * DY], [R0 + i * DR + DR * .6, Y0 + (i + 1) * DY]);
    k.add(yay(p, beton)); for (let i = 0; i < SIRA; i++) { const r = R0 + i * DR + DR * .5, y = Y0 + i * DY; k.add(yay([[r - .3, y + .2], [r, y + .2], [r + .06, y + .52]], koltuk)); }
    const rs = R0 + SIRA * DR + .5, ys = Y0 + SIRA * DY; k.add(yay([[rs, 0], [rs, ys + 2.5]], beton));
    k.add(yay([[rs + .4, ys + 2.7], [R0 + 2.6, ys + 1.95], [R0 + 2.6, ys + 1.6], [rs, ys + 2.4]], beyaz));
    k.add(yay([[R0 + 2.58, ys + 2.0], [R0 + 2.55, ys + 1.5]], new T.MeshBasicMaterial({ color: rk(0xc21a4d), side: T.DoubleSide })));
    for (const a of [-.78, -.47, -.16, .16, .47, .78]) { const d = new T.Mesh(new T.CylinderGeometry(.09, .09, 2.6, 8), beyaz), r = R0 + SIRA * DR - .6; d.position.set(Math.sin(a) * r, ys + 1.0, MZ - Math.cos(a) * r); k.add(d); }
    // arka duvarda taraftar pankartlari
    const f = getComputedStyle(document.body).fontFamily; [["Haydi!", "#d81e5b", "#fff"], ["Kapak Ligi", "#fff", "#d81e5b"], ["Gol gol gol", "#ffcf33", "#1d1a19"], ["Topla, oyna", "#fff", "#1d1a19"]].forEach(([yazi, a, b], i) => {
      const ac = [-.34, 0, .34, .66][i] - .08, r = rs - .12, m = new T.Mesh(new T.PlaneGeometry(4.6, 1.15), new T.MeshLambertMaterial({ map: doku(tuval(768, 192, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; x.font = `800 100px ${f}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(yazi, w / 2, h * .53, w - 40); })) }));
      m.position.set(Math.sin(ac) * r, ys + 1.3, MZ - Math.cos(ac) * r); m.rotation.y = -ac; k.add(m); });
    return ys;
  }
  function seyirci(k) {
    const yer = [], bol = [-.31, .31]; // merdiven bosluklari
    for (let i = 0; i < SIRA; i++) { const r = R0 + i * DR + .22, n = Math.floor(2 * (ACI - .08) * r / .66); for (let j = 0; j < n; j++) { const a = -ACI + .08 + 2 * (ACI - .08) * (j + .5) / n + (rast() - .5) * .012; if (bol.some(b => Math.abs(a - b) < .032) || rast() < .07) continue; yer.push([a, r, Y0 + i * DY]); } }
    const kipir = m => { m.onBeforeCompile = s => { s.uniforms.zaman = zaman; s.uniforms.cosku = cosku; s.vertexShader = "uniform float zaman, cosku;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float fz = instanceMatrix[3].x * 7.3 + instanceMatrix[3].y * 13.1; transformed.y += abs(sin(zaman * (2.2 + 4. * cosku) + fz)) * (.035 + .34 * cosku); transformed.x += sin(zaman * 1.7 + fz) * .025;"); }; return m; };
    const n = yer.length, mt = () => kipir(new T.MeshLambertMaterial({ color: rk(0xffffff) })), kure = (r, a, b, ...y) => { const q = new T.SphereGeometry(r, a, b, ...y); return q; };
    const gov = kure(.27, 8, 6); gov.scale(1, 1.35, .75); gov.translate(0, .55, 0);
    const kol = new T.CylinderGeometry(.055, .075, .5, 5); kol.rotateZ(-.45); kol.translate(.3, 1.02, .02); const kol2 = new T.CylinderGeometry(.055, .075, .5, 5); kol2.rotateZ(.45); kol2.translate(-.3, 1.02, .02);
    const kafa = kure(.215, 9, 7); kafa.translate(0, 1.08, 0); const sac = kure(.235, 9, 5, 0, Math.PI * 2, 0, Math.PI * .5); sac.rotateX(-.42); sac.translate(0, 1.11, -.01);
    const B = new T.InstancedMesh(gov, mt(), n), K = new T.InstancedMesh(kafa, mt(), n), S = new T.InstancedMesh(sac, mt(), n), A1 = new T.InstancedMesh(kol, mt(), n), A2 = new T.InstancedMesh(kol2, mt(), n);
    const o = new T.Object3D(), ten = ["#f3c9a5", "#e2ab80", "#c68a5e", "#8d5a3b", "#f0bd95"], tel = ["#2a1a14", "#4a2c1c", "#15110f", "#a8692f", "#d9b25a", "#c21a4d", "#f4f4f4"], ust = ["#d81e5b", "#d81e5b", "#d81e5b", "#ffffff", "#ffffff", "#ffcf33", "#2f7de0", "#26b36a", "#ff8a2a"]; let ka = 0;
    yer.forEach(([a, r, y], i) => {
      const s = .92 + rast() * .2, g_ = .60 - .028 * (y - Y0) / DY; o.position.set(Math.sin(a) * r, y, MZ - Math.cos(a) * r); o.rotation.set(0, -a + (rast() - .5) * .5, 0); o.scale.setScalar(s); o.updateMatrix();
      const t = rk(sec(ust)), d = rk(sec(ten)), h = rk(sec(tel)); [t, d, h].forEach(q => q.multiplyScalar(g_)); B.setMatrixAt(i, o.matrix); B.setColorAt(i, t); K.setMatrixAt(i, o.matrix); K.setColorAt(i, d); S.setMatrixAt(i, o.matrix); S.setColorAt(i, h);
      if (rast() < .34) { A1.setMatrixAt(ka, o.matrix); A1.setColorAt(ka, d); A2.setMatrixAt(ka, o.matrix); A2.setColorAt(ka, d); ka++; }
    });
    A1.count = A2.count = ka; for (const m of [B, K, S, A1, A2]) { m.frustumCulled = false; k.add(m); }
  }
  function panolar(k, an) {
    const f = getComputedStyle(document.body).fontFamily, W = 4096, H = 176, c = tuval(W, H, (x, w, h) => {
      const n = 8, l = [["#d81e5b", "#fff"], ["#fff", "#1d1a19"], ["#1d1a19", "#ffcf33"], ["#ffcf33", "#1d1a19"]]; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 80px ${f}`;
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
  async function kur(k, an) { try { await document.fonts.load("800 104px Sora", "Kapak Ligi"); } catch {} k.add(gokyuzu(), cim(an)); const ys = tribun(k); seyirci(k); panolar(k, an); projektor(k, ys); }
  g.Stadyum = { kur, kare(dt) { zaman.value += dt; cosku.value += -cosku.value * Math.min(1, dt * .55); }, cos(v = 1) { cosku.value = v; } };
})(window);
