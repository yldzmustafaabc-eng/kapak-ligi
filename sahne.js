// 3D sahne: karakterler, animasyonlar, kutu, kale, kamera (AR) ve portreler.
(function (g) {
  const T = THREE, { AYAR } = Kurallar, D = Math.PI / 180;
  let R, sc, cam, tuval, gunes, gok, dolgu, modeller = {}, kutu, kale, zemin, konfeti, top, mod = "", sahnedekiler = [], zaman = 0, ucus = null, sars = 0;
  const az = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let oran = 1; const enNet = () => Math.min(devicePixelRatio || 1, 2.5);
  const portre = {}, kamH = { p: new T.Vector3(0, 1.4, 6), b: new T.Vector3(0, 1.1, 0) }, bak = new T.Vector3(0, 1.1, 0);
  const yum = (a, b, t) => a + (b - a) * t, sik = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), eas = t => t * t * (3 - 2 * t);

  async function kur(el, ilerle) {
    tuval = el;
    R = new T.WebGLRenderer({ canvas: el, antialias: true, alpha: true });
    R.outputEncoding = T.sRGBEncoding; oran = enNet(); R.setPixelRatio(oran);
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    sc = new T.Scene(); cam = new T.PerspectiveCamera(35, 1, .1, 80);
    gok = new T.HemisphereLight(0xf4f8ff, 0xe8bfa0, .46); sc.add(gok); dolgu = new T.DirectionalLight(0xfff1e2, .26); dolgu.position.set(1.5, .6, 8); sc.add(dolgu);
    gunes = new T.DirectionalLight(0xffe9c8, .92); gunes.position.set(-3.5, 7, 6); gunes.castShadow = true;
    Object.assign(gunes.shadow.camera, { left: -5, right: 5, top: 6, bottom: -3, near: 1, far: 26 });
    gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.bias = -.0005; gunes.shadow.normalBias = .03; sc.add(gunes, gunes.target);
    // yansima ortami: tepede ve yanlarda projektor panelleri olan karanlik stadyum
    { const s = new T.Scene(), pan = (x, y, z, w, h, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
      s.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: 0x6f7f92, side: T.BackSide })));
      pan(0, -9, 0, 40, 40, 0xb98a68, .7); pan(-9, 9, 8, 9, 6, 0xffefd6, 5); pan(9, 7, 7, 5, 5, 0xffe2bd, 3); pan(12, 5, -8, 6, 9, 0xffd9a0, 7); pan(-12, 5, -8, 6, 9, 0xcfe6ff, 6);
      const pm = new T.PMREMGenerator(R); sc.environment = pm.fromScene(s, .03).texture; pm.dispose(); }
    // stadyum projektorleri: iki yandan kenar isigi
    for (const [x, renk, guc] of [[5, 0xffe2b0, .95], [-5, 0xbfe6ff, .7]]) { const p = new T.DirectionalLight(renk, guc); p.position.set(x, 4, -4.5); sc.add(p); }
    // karakterler ve top burada kodla uretilir; arada sayfaya nefes payi birakilir
    try { await Promise.race([document.fonts.load('800 90px "Baloo 2"', "KAPAK LİGİ"), new Promise(r => setTimeout(r, 4000))]); } catch {}
    const adlar = Object.keys(Karakterler.K); for (let i = 0; i < adlar.length; i++) { modeller[adlar[i]] = Karakterler.yap(adlar[i]); ilerle((i + 1) / adlar.length); await new Promise(r => setTimeout(r)); }
    top = Karakterler.top();
    portreler(); esya();
    new ResizeObserver(boyut).observe(el.parentElement); boyut();
    let once = performance.now();
    (function dongu(s) { requestAnimationFrame(dongu); const dt = sik((s - once) / 1000 || 0, 0, .05); once = s; if (!document.hidden) kare(dt); })(once);
  }
  function boyut() {
    const p = tuval.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); cam.aspect = w / h; bakis();
  }
  // Dar telefonda da sahnenin eni sigsin
  let enAci = 26, boyAci = 30, kayma = 0; // kayma: alttaki panel kadar sahneyi yukari al
let otur = null, kaymaX = 0; // otur: { y0, y1, en } bu aralik ustteki baslikla alttaki sayfa arasina sigar, ayaklar sayfanin ustune basar
  function bakis() {
    const w = tuval.clientWidth || 1, h = tuval.clientHeight || 1; let ky = kayma;
    if (otur) { const a = Sahne.alan(), d = kamH.p.distanceTo(kamH.b), t = Math.max(h * (otur.y1 - otur.y0) / (2 * d * Math.max(120, h - a.ust - a.alt)), otur.en / 2 / d / cam.aspect); cam.fov = 2 * Math.atan(t) / D; ky = ((kamH.b.y - otur.y0) * h / (2 * d * t) + a.alt - h / 2) / h; }
    else cam.fov = Math.max(boyAci, 2 * Math.atan(Math.tan(enAci * D / 2) / cam.aspect) / D);
    cam.setViewOffset(w, h, -w * kaymaX, h * ky, w, h);
  }

  /* ---- karakter ---- */
  function kisi(id, t) {
    const m = t ? id + "|" + t : id; if (!modeller[m]) modeller[m] = Karakterler.yap(id, t);
    const o = modeller[m].clone(true), n = {}; o.position.set(0, 0, 0);
    o.traverse(x => { n[x.name.replace(id + "_", "").split("_")[0]] = x; });
    const k = { id, o: new T.Group(), ic: o, n, y0: n.hips.position.y, klip: "bekle", t: Math.random() * 3, hiz: 1, dalis: null };
    k.o.add(o); if (t && R.shadowMap.enabled) k.o.add(halka(RENK[t])); return k;
  }
  const dn = (x, a = 0, b = 0, c = 0) => x && x.rotation.set(a, b, c);
  function poz(k, dt) {
    k.t += dt; const { n, t } = k, s = Math.sin, y0 = k.y0;
    let hy = 0, hip = [0, 0, 0], ne = [0, 0, 0], aL = [0, 0, .16], aR = [0, 0, -.16], fL = [-.25, 0, 0], fR = [-.25, 0, 0], lL = [0, 0, .03], lR = [0, 0, -.03], sL = 0, sR = 0, ic = [0, 0, 0], iy = 0;
    const kl = k.klip;
    if (kl === "bekle") {
      const b = s(t * 2.2); hy = -.012 + b * .012; ne = [b * .02, s(t * .7) * .22, s(t * 1.1) * .04]; aL = [.12, 0, .42 + b * .04]; aR = [.12, 0, -.42 - b * .04]; fL = [-.75, 0, -.25]; fR = [-.75, 0, .25]; lL = [-.06, 0, .13]; lR = [.06, 0, -.13]; hip = [.03, b * .05, 0];
    } else if (kl === "hazir") { // kaleci hazir durus
      const b = s(t * 5); hy = -.09 + Math.abs(b) * .04; ic = [0, 0, b * .03]; lL = [-.45, 0, .22]; lR = [-.45, 0, -.22]; sL = sR = .75; hip = [.12, 0, 0];
      aL = [-.5, 0, .75 + b * .08]; aR = [-.5, 0, -.75 + b * .08]; fL = fR = [-.7, 0, 0];
    } else if (kl === "kos") {
      const a = s(t * 13); hy = Math.abs(s(t * 13)) * .06; hip = [.16, 0, 0]; lL = [a * .95, 0, 0]; lR = [-a * .95, 0, 0]; sL = Math.max(0, a) * 1.2 + .2; sR = Math.max(0, -a) * 1.2 + .2;
      aL = [-a * .9, 0, .2]; aR = [a * .9, 0, -.2]; fL = fR = [-1.3, 0, 0];
    } else if (kl === "vur") { // 0-.35 geril, sonra vur
      const u = sik(t / .3), v = eas(sik((t - .3) / .14)), w = eas(sik((t - .55) / .4));
      const a = (yum(0, 1.15, eas(u)) + yum(0, -2.5, v)) * (1 - w); lR = [a, 0, -.05]; sR = sik(yum(0, 1.3, u) - 1.3 * v, 0, 2) * (1 - w);
      hip = [yum(0, -.15, v) * (1 - w), a * .15, 0]; aL = [a * .7, 0, .7]; aR = [-a * .6, 0, -.5]; lL = [.06, 0, .08];
    } else if (kl === "dal") {
      const u = eas(sik(t / .42)), d = k.dalis || { x: 0, y: 1 }, yan = sik(d.x / 2.2, -1, 1), q = Math.abs(yan);
      ic = [0, 0, -yan * 1.35 * u]; k.o.position.x = d.x * .14 * u; iy = Math.max(0, (d.y - .9 + q * .5)) * .62 * Math.sin(Math.min(1, t / .5) * 1.75); iy = Math.max(q * .28 * u, iy);
      aL = [-.1, 0, yum(.7, 2.85, u)]; aR = [-.1, 0, yum(-.7, -2.85, u)]; fL = fR = [-.1, 0, 0]; lL = [-.3 * u, 0, .3]; lR = [.25 * u, 0, -.2]; sL = .5 * u; sR = .7 * u; ne = [0, 0, yan * .3 * u];
    } else if (kl === "kafa") { // yuksel ve kafayla vur
      const u = sik(t / .55), z = Math.sin(u * Math.PI), v = eas(sik((t - .2) / .12)); iy = z * .5; ne = [yum(-.45, .6, v) * z, 0, 0]; hip = [yum(-.2, .3, v) * z, 0, 0]; aL = [.3 * z, 0, 1.1 * z + .2]; aR = [.3 * z, 0, -1.1 * z - .2]; lL = [.5 * z, 0, .1]; lR = [.7 * z, 0, -.1]; sL = sR = 1.1 * z;
    } else if (kl === "duvar") { // baraj: elleri onde, sut cekilince zipla
      const z = k.zipla ? Math.sin(sik((t - .3) / .6) * Math.PI) : 0; iy = z * .34; aL = [-.5, 0, .02]; aR = [-.5, 0, -.02]; fL = [-.5, 0, -.5]; fR = [-.5, 0, .5]; ne = [0, s(t * 1.3) * .12, 0];
    } else if (kl === "kay") { // kayarak mudahale
      const u = eas(sik(t / .3)); hip = [-1.05 * u, 0, 0]; hy = -.42 * u; lL = [-.5 * u, 0, .1]; lR = [-.1 * u, 0, -.25]; sR = 1.1 * u; aL = [.7 * u, 0, .8]; aR = [.7 * u, 0, -.8]; ne = [.7 * u, 0, 0];
    } else if (kl === "uzgun") {
      ne = [.5, s(t * 1.6) * .28, 0]; hip = [.14, 0, 0]; aL = [.05, 0, .1]; aR = [.05, 0, -.1]; hy = -.03;
    } else if (kl === "dogus") { // desteden firla
      const u = sik(t / .55), z = 1 - Math.pow(1 - u, 3); iy = Math.sin(u * Math.PI) * .42; ic = [0, z * Math.PI * 4, 0]; k.o.scale.setScalar((k.olc || 1) * Math.max(.01, Math.min(1, z * 1.25)));
      aL = [0, 0, 2.6 * (1 - u) + .2]; aR = [0, 0, -2.6 * (1 - u) - .2]; lL = [-.7 * (1 - u), 0, .1]; sL = 1.2 * (1 - u);
      if (u >= 1) { k.klip = k.sonra || "sevinc"; k.t = 0; }
    } else if (kl === "sevinc") {
      const v = k.sv ?? Kurallar.K[k.id].sevinc;
      if (v === 0) { const c = t % .7 / .7, z = Math.sin(c * Math.PI); iy = z * .5; aR = [0, 0, -2.9 + s(t * 18) * .1]; fR = [0, 0, 0]; aL = [0, 0, 2.3]; lL = [-.9 * z, 0, .05]; sL = 1.4 * z; lR = [.3 * z, 0, 0]; sR = 1.1 * z; ne = [-.2, 0, 0]; }
      if (v === 1) { const a = s(t * 12); aL = [0, 0, 1.5 + s(t * 3) * .28]; aR = [0, 0, -1.5 + s(t * 3) * .28]; fL = fR = [0, 0, 0]; ic = [.12, s(t * 1.5) * .7, s(t * 3) * .16]; lL = [a * .8, 0, 0]; lR = [-a * .8, 0, 0]; sL = Math.max(0, a) + .2; sR = Math.max(0, -a) + .2; hy = Math.abs(a) * .06; }
      if (v === 2) { const c = t % 2.1; if (c < .85) { const u = c / .85; iy = Math.sin(u * Math.PI) * 1.25; ic = [-eas(u) * Math.PI * 2, 0, 0]; const q = Math.sin(u * Math.PI); lL = lR = [-1.2 * q, 0, 0]; sL = sR = 1.8 * q; aL = [-1.6 * q, 0, .3]; aR = [-1.6 * q, 0, -.3]; } else { const b = s(t * 9) * .1; aL = [0, 0, 2.5 + b]; aR = [0, 0, -2.5 + b]; lL = [0, 0, .28]; lR = [0, 0, -.28]; hy = -.02; ne = [-.15, 0, b]; } }
      if (v === 3) { const a = s(t * 7.5), b = s(t * 3.75); hy = -.05 - Math.abs(a) * .05; hip = [0, b * .35, a * .13]; aL = [-1.3 - a * .8, 0, .5]; aR = [-1.3 + a * .8, 0, -.5]; fL = fR = [-1.2, 0, 0]; lL = [-.25 - a * .2, 0, .16]; lR = [-.25 + a * .2, 0, -.16]; sL = .5 + a * .3; sR = .5 - a * .3; ne = [a * .12, 0, -a * .12]; }
      if (v === 4) { const b = s(t * 2), p = eas(sik(s(t * 1.25) * 3)); hip = [0, .28, 0]; aL = [.35, 0, .95]; fL = [0, 0, -1.7]; aR = [yum(.35, -1.5, p), 0, yum(-.95, -.35, p)]; fR = [yum(0, -.35, p), 0, yum(1.7, 0, p)]; lL = [0, 0, .16]; lR = [-.18, 0, -.2]; ne = [-.1 + b * .04, -.22, -.1]; hy = -.01 + b * .01; }
    }
    n.hips.position.y = y0 + hy; dn(n.hips, ...hip); dn(n.neck, ...ne); dn(n.armL, ...aL); dn(n.armR, ...aR); dn(n.foreL, ...fL); dn(n.foreR, ...fR); dn(n.legL, ...lL); dn(n.legR, ...lR); dn(n.shinL, sL); dn(n.shinR, sR);
    const m = k.y0 * (kl === "sevinc" && Math.abs(ic[0]) > .5 ? 1 : 0); // takla govdenin ortasindan doner
    dn(k.ic, ...ic); k.ic.position.set(0, iy + m * (1 - Math.cos(ic[0])), -m * Math.sin(ic[0]));
  }
  const oynat = (k, klip, sonra) => { k.klip = klip; k.t = 0; k.sonra = sonra; };

  const RENK = { b: 0xff2f72, o: 0x2f8bff };
  // Mac formali modeller ve kart resimleri. Yeni macta eskiler birakilir, bellek dolmaz.
  async function takimHazirla(biz, onlar) {
    const ist = [...biz.map(i => i + "|b"), ...onlar.map(i => i + "|o")];
    for (const k of Object.keys(modeller)) if (k.includes("|") && !ist.includes(k)) { modeller[k].traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.userData.tek) o.material.map.dispose(); } }); delete modeller[k]; delete portre[k]; }
    for (const k of ist) { if (portre[k]) continue; const [id, t] = k.split("|"); modeller[k] = Karakterler.yap(id, t); await new Promise(r => setTimeout(r)); }
    const yeni = ist.filter(k => !portre[k]); if (yeni.length) { portreler(yeni); boyut(); }
  }
  function portreler(l) {
    const w = 260, h = 300; R.setPixelRatio(1); R.setSize(w, h, false); R.shadowMap.enabled = false;
    const c = new T.PerspectiveCamera(24, w / h, .1, 20);
    (l || Kurallar.KARAKTERLER.map(k => k.id)).forEach(ad => {
      const [id, t] = ad.split("|"), p = kisi(id, t); p.klip = "sevinc"; p.sv = 4; p.t = 3.6; poz(p, 0); p.o.rotation.y = .3; sc.add(p.o); p.o.updateMatrixWorld(true);
      const b = new T.Vector3(); p.n.head.getWorldPosition(b);
      c.position.set(b.x, b.y + .06, 4.35); c.lookAt(b.x, b.y + .02, 0); R.setClearColor(0, 0); R.render(sc, c);
      portre[ad] = tuval.toDataURL("image/png"); sc.remove(p.o);
    });
    R.shadowMap.enabled = true; R.setPixelRatio(oran);
  }

  /* ---- dekor ---- */
  const doku = (w, h, ciz) => { const c = document.createElement("canvas"); c.width = w; c.height = h; ciz(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  function qrCiz(x, link, X, Y, B) {
    const q = qrcode(0, "L"); q.addData(link); q.make(); const n = q.getModuleCount(), m = B / (n + 6);
    x.fillStyle = "#fff"; x.fillRect(X, Y, B, B); x.fillStyle = "#111";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(X + (j + 3) * m, Y + (i + 3) * m, m + .6, m + .6);
  }
  function etiket(x, w, h, link) { // acilmis kutu etiketi: ortasi on yuz
    const c = w / 2, y = getComputedStyle(document.body).fontFamily;
    x.fillStyle = "#ff6a13"; x.fillRect(0, 0, w, h);
    x.textAlign = "center"; x.fillStyle = "#fff";
    x.font = `800 ${h * .13}px ${y}`; 
    for (const [s, yy] of [["Kapak", .26], ["Ligi", .385]]) { x.fillText(s, c, h * yy); }
    x.font = `700 ${h * .034}px ${y}`; x.fillStyle = "#1d1a19"; x.fillText("Portakallı gazoz", c, h * .465);
    qrCiz(x, link, c - h * .155, h * .488, h * .31);
    x.fillStyle = "#fff"; x.font = `700 ${h * .034}px ${y}`; x.fillText("Okut, 5 oyuncunu çıkar", c, h * .885);
  }
  function esya() {
    // kutu
    kutu = new T.Group(); const e = doku(1536, 1024, (x, w, h) => etiket(x, w, h, g.OYUN_LINKI));
    const metal = new T.MeshStandardMaterial({ color: 0xdfe6ea, roughness: .3, metalness: .35, envMapIntensity: .4 }), r = .52;
    const boru = new T.Mesh(new T.CylinderGeometry(r, r, 1.62, 48, 1, true), new T.MeshStandardMaterial({ map: e, roughness: .36, metalness: .08, envMapIntensity: .4 }));
    boru.position.y = .96; boru.rotation.y = Math.PI; // etiketin ortasi +z
    const lat = p => new T.Mesh(new T.LatheGeometry(p.map(a => new T.Vector2(...a)), 48), metal);
    const ust = lat([[r, 1.77], [.45, 1.9], [.45, 1.93], [.425, 1.93], [.41, 1.88], [0, 1.88]]), alt = lat([[0, .06], [.36, .0], [.42, .02], [r, .15]]);
    ust.material.side = T.DoubleSide; const halka = new T.Mesh(new T.TorusGeometry(.1, .025, 8, 20), metal); halka.scale.set(1, 1.5, 1); halka.rotation.x = Math.PI / 2; halka.position.set(0, 1.91, .1);
    kutu.add(boru, ust, alt, halka); kutu.traverse(o => { if (o.isMesh) o.castShadow = true; });
    // golge alan zemin
    zemin = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .24 })); zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; sc.add(zemin);
    // kale ve saha
    kale = new T.Group(); const W = AYAR.kaleYarim, H = AYAR.kaleBoy, bz = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .4 });
    const direk = (a, b, rr = .085) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), m = new T.Mesh(new T.CylinderGeometry(rr, rr, A.distanceTo(B), 14), bz); m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.castShadow = true; kale.add(m); };
    direk([-W, 0, 0], [-W, H, 0]); direk([W, 0, 0], [W, H, 0]); direk([-W - .08, H, 0], [W + .08, H, 0]); direk([-W, 0, -1.5], [W, 0, -1.5], .04); direk([-W, H, 0], [-W, H, -.7], .04); direk([W, H, 0], [W, H, -.7], .04); direk([-W, H, -.7], [-W, 0, -1.5], .04); direk([W, H, -.7], [W, 0, -1.5], .04);
    const ag = [], cz = (a, b) => ag.push(...a, ...b), N = 22, M = 11;
    for (let i = 0; i <= N; i++) { const x = -W + 2 * W * i / N; cz([x, H, 0], [x, H, -.7]); cz([x, H, -.7], [x, 0, -1.5]); }
    for (let i = 0; i <= M; i++) { const q = i / M; cz([-W, H * (1 - q), -.7 - .8 * q], [W, H * (1 - q), -.7 - .8 * q]); for (const s of [-W, W]) cz([s, H * (1 - q), 0], [s, H * (1 - q), -.7 - .8 * q]); }
    kale.add(new T.LineSegments(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(ag, 3)), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 })));
    Stadyum.kur(kale, R.capabilities.getMaxAnisotropy());
    // konfeti
    const n = 220, ko = new Float32Array(n * 3), kr = new Float32Array(n * 3), rl = ["#ff3d7f", "#ffd02e", "#2f9bff", "#5fd02a", "#ffffff"].map(c => new T.Color(c));
    for (let i = 0; i < n; i++) rl[i % 5].toArray(kr, i * 3);
    const kg = new T.BufferGeometry(); kg.setAttribute("position", new T.BufferAttribute(ko, 3)); kg.setAttribute("color", new T.BufferAttribute(kr, 3));
    konfeti = new T.Points(kg, new T.PointsMaterial({ size: .1, vertexColors: true })); konfeti.frustumCulled = false; konfeti.v = Array.from({ length: n }, () => new T.Vector3()); konfeti.t = 9;
  }
  function patlat(x, y, z, genis = 1) {
    if (az) return; const p = konfeti.geometry.attributes.position; konfeti.t = 0; sc.add(konfeti);
    konfeti.v.forEach((v, i) => { p.setXYZ(i, x, y, z); v.set((Math.random() - .5) * 6 * genis, 2 + Math.random() * 5, (Math.random() - .5) * 4); });
  }

  /* ---- sahneler ---- */
  // mac: gunes yuksek, golge alani oyuncularin ustunde; studyo: eski duzen
  function isik(mac, z = 5) {
    gok.color.setHex(mac ? 0xe4f3ff : 0xf4f8ff); gok.groundColor.setHex(mac ? 0xa9c98a : 0xe8bfa0); gok.intensity = mac ? .50 : .46; gunes.intensity = mac ? .95 : .92; const c = gunes.shadow.camera, q = mac ? 9 : 5;
    gunes.target.position.set(0, 0, mac ? z : 0); gunes.position.set(mac ? -5 : -3.5, mac ? 11 : 7, (mac ? z : 0) + 6); Object.assign(c, { left: -q, right: q, top: mac ? 9 : 6, bottom: mac ? -9 : -3 }); c.updateProjectionMatrix();
  }
  function temizle() { sahnedekiler.forEach(k => sc.remove(k.o)); sahnedekiler = []; ucus = orta = pasD = calimD = null; savunma = []; sc.remove(nisan, iz); nisan.scale.setScalar(1); nisan.quaternion.identity(); sc.remove(kutu, kale, top, konfeti, arKok); zemin.visible = true; kale.position.z = 0; isik(false); top.scale.setScalar(1); arKok.clear(); }
  const ekle = (k, kok = sc) => { sahnedekiler.push(k); kok.add(k.o); return k; };
  const sig = (y0, y1, en, kx = 0) => { kam([0, 1.5, 9], [0, 1.2, 0], 20, 20, true); otur = { y0, y1, en }; kaymaX = kx; bakis(); };
  const kam = (p, b, en, boy, ani, ky = 0) => { kayma = ky; otur = null; kaymaX = 0; kamH.p.set(...p); kamH.b.set(...b); enAci = en; boyAci = boy; if (ani) { cam.position.copy(kamH.p); bak.copy(kamH.b); } bakis(); };
  // menuler de stadyumda: karakter ceza sahasinda durur, arkasinda kale ve tribun
  const sahada = (c = .12) => { sc.add(kale); kale.position.z = -8.5; zemin.visible = false; isik(true, 0); Stadyum.cos(c); };
  const arKok = new T.Group();

  // studyo durusu: her rol kendi pozunda
  const durus = (a) => { const r = Kurallar.K[a.id].rol; a.klip = r === "kaleci" ? "hazir" : r === "hizli" ? "kos" : "sevinc"; a.sv = 4; a.don = r === "hizli" ? .75 : .12; a.o.rotation.y = a.don; return a; };
  function ev(id) { temizle(); mod = "ev"; sahada(.3); durus(ekle(kisi(id))); sig(-.1, 2.72, 2.35); }
  function vitrin(id) { temizle(); mod = "vitrin"; sahada(); durus(ekle(kisi(id))); sig(-.1, 2.72, 2.4); }
  function kart(id, ilk = true) {
    temizle(); mod = "kart"; sahada(.8); const a = ekle(kisi(id)); if (ilk && !az) { oynat(a, "dogus"); a.o.scale.setScalar(.01); setTimeout(() => mod === "kart" && patlat(0, 1, .4), 260); } else oynat(a, "sevinc");
    sig(-.1, 2.9, 2.1);
  }
  function kadroGoster(idler) {
    temizle(); mod = "kadro"; sahada(1); idler.forEach((id, i) => { const a = ekle(kisi(id)), x = [0, -.86, .86, -1.62, 1.62][i]; a.o.position.set(x, 0, i ? (i < 3 ? -.5 : -1.1) : .5); a.o.rotation.y = -x * .12; a.klip = "sevinc"; a.sv = i ? [0, 3, 4, 3, 4][i] : undefined; });
    sig(-.3, 2.8, 4); patlat(0, 1.2, .5, 1.4);
  }

  /* Sut ani */
  const TOP0 = new T.Vector3(0, .17, 7.2); let kaleci, vuran, isin = new T.Raycaster(), duzlem = new T.Plane(new T.Vector3(0, 0, 1), 0);
  const nisan = new T.Mesh(new T.RingGeometry(.2, .29, 28), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, depthTest: false })); nisan.renderOrder = 5;
  const iz = new T.Line(new T.BufferGeometry(), new T.LineDashedMaterial({ color: 0xffffff, dashSize: .22, gapSize: .14, depthTest: false, transparent: true, opacity: .9 }));
  let savunma = [], yon = new T.Vector3(0, 0, 1), sag = new T.Vector3(1, 0, 0), kalkis = 0;
  // o: { poz, yan, sav: [id], hiz } topun yeri Kurallar.POZ'dan gelir, kamera topun arkasina gecer
  function sutSahnesi(vuranId, kaleciId, o = {}) {
    const p = Kurallar.POZ[o.poz || "penalti"], kafa = o.poz === "kafa"; temizle(); mod = "sut"; sc.add(kale); zemin.visible = false; isik(true, p.z * .5); TOP0.set(p.x * (o.yan || 1), kafa ? 2 : .17, p.z); kalkis = p.duvar ? 2.6 : 0;
    yon.set(TOP0.x, 0, TOP0.z).normalize(); sag.set(yon.z, 0, -yon.x); const a = Math.atan2(yon.x, yon.z);
    top.position.copy(TOP0); sc.add(top); const bz = o.biz ? "b" : "o", ot = o.biz ? "o" : "b"; vuran = ekle(kisi(vuranId, bz)); vuran.o.position.set(TOP0.x, 0, TOP0.z).addScaledVector(sag, kafa ? 0 : -.82).addScaledVector(yon, kafa ? .25 : .05); if (!kafa) vuran.o.scale.setScalar(.88); vuran.o.rotation.y = Math.PI + a - (kafa ? 0 : .75); vuran.klip = "bekle";
    kaleci = ekle(kisi(kaleciId, ot)); kaleci.o.position.set(0, 0, o.poz === "karsi" ? .9 : .35); kaleci.klip = "hazir";
    savunma = (o.sav || []).slice(0, p.sav).map((id, i) => {
      const k = ekle(kisi(id, ot)); k.o.rotation.y = a; k.klip = p.duvar ? "duvar" : "hazir"; k.o.scale.setScalar(.9);
      const d = { k, u: p.duvar ? .58 : [.52, .72][i], s0: p.duvar ? (i - 1) * .86 - .35 * (o.yan || 1) : 0, a: p.duvar ? 0 : 1.25, w: (o.hiz || 1) * [1.25, 1.7][i % 2], f: i * 2.2, boy: p.duvar ? 2.45 : 2.2 }; return d;
    });
    if (kafa && o.es) { const k = ekle(kisi(o.es, ot)); k.klip = "hazir"; k.o.scale.setScalar(.9); k.o.rotation.y = a; savunma = [{ k, u: .74, s0: -.9 * (o.yan || 1), a: .1, w: 1, f: 0, boy: 0 }]; }
    savun(); const m = Math.max(7, 13.8 - Math.hypot(TOP0.x, TOP0.z)), c = new T.Vector3(TOP0.x, 2.7, TOP0.z).addScaledVector(yon, m).addScaledVector(sag, .75);
    kam([c.x, c.y, c.z], [.02, 1.25, 0], p.z > 9 ? 22 : 26, p.z > 9 ? 21 : 24, true); cam.position.addScaledVector(yon, 2.5); cam.position.y += 1;
  }
  function savun() { for (const d of savunma) { const q = d.s0 + d.a * Math.sin(zaman * d.w + d.f); d.s = q; d.k.o.position.set(TOP0.x * d.u, 0, TOP0.z * d.u).addScaledVector(sag, q); } }
  function kaledeNokta(cx, cy) {
    const b = tuval.getBoundingClientRect(); isin.setFromCamera({ x: (cx - b.left) / b.width * 2 - 1, y: 1 - (cy - b.top) / b.height * 2 }, cam);
    const p = new T.Vector3(); return isin.ray.intersectPlane(duzlem, p) ? { x: p.x, y: p.y } : null;
  }
  const kontrol = (h, egri) => new T.Vector3((TOP0.x + h.x) / 2 + egri, Math.max(1.1, h.y * .9 + .5) + kalkis * sik((h.y - 1) / .8), TOP0.z / 2);
  const beze = (a, c, b, t, o) => o.set(0, 0, 0).addScaledVector(a, (1 - t) ** 2).addScaledVector(c, 2 * t * (1 - t)).addScaledVector(b, t * t);
  function nisanGoster(h, egri = 0, renk = 0xffffff) {
    if (!h) { sc.remove(nisan, iz); return; }
    nisan.position.set(h.x, h.y, .05); nisan.material.color.setHex(renk); sc.add(nisan);
    if (egri === null) { sc.remove(iz); return; }
    const c = kontrol(h, egri), b = new T.Vector3(h.x, h.y, 0), pts = Array.from({ length: 24 }, (_, i) => beze(TOP0, c, b, i / 23, new T.Vector3()));
    iz.geometry.setFromPoints(pts); iz.computeLineDistances(); sc.add(iz);
  }
  // sonucF() top kaleye varinca cagrilir: "gol" | "kurtaris" | "disari"; yolda savunmaya carparsa "blok"
  function sutCek(h, egri, sure, dalis, sonucF, kafa, ag = {}) { // ag: { blok } sonuc karsi telefondan gelir, blok onceden bellidir
    nisanGoster(null); oynat(vuran, kafa ? "kafa" : "vur"); savunma.forEach(d => { if (d.k.klip === "duvar") { d.k.zipla = true; d.k.t = 0; } });
    return new Promise(bitti => { ucus = { t: kafa ? -.24 : -.38, sure, a: TOP0.clone(), c: kafa ? new T.Vector3((TOP0.x + h.x) / 2, (TOP0.y + h.y) / 2 + .15, TOP0.z / 2) : kontrol(h, egri), b: new T.Vector3(h.x, h.y, 0), dalis, sonucF, h, bitti, ...ag }; });
  }
  // canli kurtaris: top havadayken dokun
  function dalisYap(p) { const u = ucus; if (!u || u.dalindi || u.t > u.sure) return null; u.dalindi = true; kaleci.dalis = p; const bas = { x: kaleci.o.position.x, y: 1.1 }; oynat(kaleci, "dal"); return { bas, kalan: u.sure - u.t }; }
  // atis aninda savunmacilari dondurur, topun hangisine carpacagini hesaplar
  function blokHesap(h, egri) {
    savunma.forEach(d => { d.a = 0; d.s0 = d.s; }); const a = TOP0.clone(), c = kontrol(h, egri), b = new T.Vector3(h.x, h.y, 0), p = new T.Vector3(); let once = a.dot(yon), blok = null;
    for (let t = 0; t <= 1 && blok == null; t += .005) { beze(a, c, b, t, p); const z1 = p.dot(yon); savunma.forEach((d, i) => { const k = d.k.o.position, z = k.dot(yon); if (blok == null && once > z && z1 <= z && Math.abs(p.dot(sag) - k.dot(sag)) < .5 && p.y < d.boy) blok = i; }); once = z1; }
    return { blok, s: savunma.map(d => +d.s.toFixed(3)) };
  }
  const savDiz = s => savunma.forEach((d, i) => { d.a = 0; if (Number.isFinite(s?.[i])) d.s0 = s[i]; });
  function kaleciDal(p) { if (!ucus || ucus.v || kaleci.klip === "dal") return; kaleci.dalis = p; oynat(kaleci, "dal"); }
  function ucusKes(tip) { if (ucus && !ucus.v) { sc.remove(nisan); sonlan(ucus, "blok", tip); } }
  function sonlan(u, sonuc, ad) {
    u.v = 1; u.sonuc = sonuc; u.hz = sonuc === "blok" ? yon.clone().multiplyScalar(4).add(new T.Vector3((Math.random() - .5) * 4, 2.5, 0)) : new T.Vector3(sonuc === "kurtaris" ? (u.h.x || .3) * 1.1 : sonuc === "gol" ? 0 : (u.h.x - u.c.x) * 1.5, 1.2, sonuc === "kurtaris" ? 3.2 : sonuc === "gol" ? -2.6 : -9);
    sars = az ? 0 : .16; Stadyum.cos(sonuc === "gol" ? 1 : .35); if (sonuc === "gol") patlat(u.h.x, u.h.y, .4); u.bitti(ad || sonuc);
  }
  function ucusKare(dt) {
    const u = ucus; u.t += dt; const q = u.t / u.sure;
    if (q > .22 && !u.d && u.dalis) { u.d = 1; kaleci.dalis = u.dalis; oynat(kaleci, "dal"); }
    if (u.ipucu != null && q > u.ipucu && !u.v) { nisan.position.set(u.h.x, u.h.y, .05); nisan.material.color.setHex(0xffffff); nisan.scale.setScalar(1 + 1.6 * (1 - Math.min(1, q))); if (!nisan.parent) sc.add(nisan); }
    if (q > 0 && !u.v) {
      if (!u.s) { u.s = 1; g.Ses.vur(); } const once = top.position.dot(yon); beze(u.a, u.c, u.b, Math.min(1, q), top.position); top.rotation.x -= dt * 16; const simdi = top.position.dot(yon);
      for (const [i, d] of savunma.entries()) { const p = d.k.o.position, z = p.dot(yon); if (once > z && simdi <= z && (u.blok !== undefined ? u.blok === i : Math.abs(top.position.dot(sag) - p.dot(sag)) < .5 && top.position.y < d.boy)) { sonlan(u, "blok"); break; } }
      if (q >= .985 && !u.v && u.bekle && !u.sonucF()) u.t = u.sure * .985; // cevap gelene kadar cizgide bekler
      else if (q >= 1 && !u.v) { sc.remove(nisan); nisan.scale.setScalar(1); sonlan(u, u.sonucF()); }
    }
    if (u.v) {
      u.hz.y -= 9 * dt; top.position.addScaledVector(u.hz, dt); if (top.position.y < .17) { top.position.y = .17; u.hz.y *= -.45; u.hz.x *= .8; u.hz.z *= .8; }
      if (u.sonuc === "gol" && top.position.z < -.95) { top.position.z = -.95; u.hz.z = 0; u.hz.x = 0; }
    }
  }

  /* Orta ve kafa: top kanattan gelir, halka kapaninca kaleye dokun */
  let orta = null;
  function ortaAc(yan, sure) { return new Promise(r => { orta = { t: 0, sure, yan, a: new T.Vector3(yan * 5.2, .3, 5.4), c: new T.Vector3(yan * 2.6, 4.6, 4.4), r }; nisan.scale.setScalar(4); nisan.position.copy(TOP0); sc.add(nisan); g.Ses.vur(); }); }
  // dokunma aninin hatasi (saniye); erken/gec
  function ortaVur() { if (!orta) return null; const h = orta.t - orta.sure; sc.remove(nisan); nisan.scale.setScalar(1); nisan.quaternion.identity(); orta = null; top.position.copy(TOP0); return h; }
  function ortaKare(dt) {
    const o = orta; o.t += dt; const q = o.t / o.sure; beze(o.a, o.c, TOP0, Math.min(1.18, q), top.position); top.rotation.x += dt * 12;
    const k = Math.max(.55, 1 + 3 * (1 - q)); nisan.scale.setScalar(k); nisan.quaternion.copy(cam.quaternion); nisan.material.color.setHex(Math.abs(o.t - o.sure) < .11 ? 0xffd52e : 0xffffff);
    if (o.t > o.sure + .26) { ortaVur(); o.r("iska"); }
  }

  /* Pas: topu kosan arkadasa yerden ver, savunmacilar arada dolasir */
  let pasD = null; const duzY = new T.Plane(new T.Vector3(0, 1, 0), 0), PAS0 = new T.Vector3(0, .17, 12.6);
  const halka = renk => { const m = new T.Mesh(new T.RingGeometry(.46, .6, 36), new T.MeshBasicMaterial({ color: renk, transparent: true, opacity: .95 })); m.rotation.x = -Math.PI / 2; m.position.y = .015; return m; };
  // o: { veren, alan: [id], sav: [id], hiz, bizim }
  function pasSahnesi(o) {
    temizle(); mod = "pas"; sc.add(kale); zemin.visible = false; isik(true, 9); top.position.copy(PAS0); sc.add(top); TOP0.copy(PAS0); const biz = "b", ote = "o";
    vuran = ekle(kisi(o.veren, o.bizim ? biz : ote)); vuran.o.position.set(-.7, 0, 13); vuran.o.rotation.y = Math.PI - .6;
    const kos = (id, i, l, c) => { const k = ekle(kisi(id, c)); k.klip = "kos"; return { k, id, ...l[i] }; };
    const h = o.hiz || 1; pasD = { o, topHiz: 0, alan: o.alan.map((id, i) => kos(id, i, o.alan.length > 2 ? [{ x: -2.1, z: 6.2, a: .25, w: 1.2, f: 0 }, { x: 0, z: 5, a: .25, w: 1.2, f: 2 }, { x: 2.1, z: 6.2, a: .25, w: 1.2, f: 4 }] : [{ x: -1.35, z: 5.6, a: 1.05, w: 1.15 * h, f: 0 }, { x: 1.35, z: 6.8, a: 1.05, w: 1.35 * h, f: 1.7 }], o.bizim ? biz : ote)),
      sav: o.sav.map((id, i) => kos(id, i, o.bizim && !o.ag ? [{ x: -.7, z: 9.3, a: 1.5, w: 1.25 * h, f: 2.4 }, { x: .8, z: 8.1, a: 1.6, w: 1.0 * h, f: .6 }, { x: 0, z: 7.4, a: 2.0, w: 1.5 * h, f: 4 }] : [{ x: 0, z: 8.6, a: .5, w: 1, f: 0 }], o.bizim ? ote : biz)) };
    pasYer(); kam([0, 6.6, 20.6], [0, .2, 7.6], 25, 27, true); cam.position.z += 2; cam.position.y += 1;
  }
  function pasYer() {
    for (const l of [pasD.alan, pasD.sav]) for (const d of l) { if (d.dur) continue; const f = zaman * d.w + d.f, v = Math.cos(f); d.k.o.position.set(d.x + d.a * Math.sin(f), 0, d.z); d.k.o.rotation.y = l === pasD.sav ? v * 1.2 : Math.PI - v * 1.2; }
  }
  function yerdeNokta(cx, cy) { const b = tuval.getBoundingClientRect(), p = new T.Vector3(); isin.setFromCamera({ x: (cx - b.left) / b.width * 2 - 1, y: 1 - (cy - b.top) / b.height * 2 }, cam); return isin.ray.intersectPlane(duzY, p) ? { x: p.x, z: p.z } : null; }
  function pasNisan(p) { if (!p) return sc.remove(iz); const d = new T.Vector3(p.x - PAS0.x, 0, p.z - PAS0.z).setLength(9.5); iz.geometry.setFromPoints([PAS0.clone(), PAS0.clone().add(d)]); iz.computeLineDistances(); sc.add(iz); }
  // aci sapmasi radyan; sonuc: { tip: "tamam" | "kesildi" | "kacti", id }
  function pasVer(p, sapma, hiz = 11) {
    pasNisan(null); oynat(vuran, "vur"); const d = new T.Vector3(p.x - PAS0.x, 0, p.z - PAS0.z).normalize().applyAxisAngle(new T.Vector3(0, 1, 0), sapma);
    return new Promise(r => { pasD.top = { t: -.36, v: d.multiplyScalar(hiz), r }; });
  }
  // rakip pasi: hedefi secer, oyuncu kime gittigini gorup dokunur
  function pasHedef(p) { const a = Math.atan2(p.x - PAS0.x, PAS0.z - p.z), f = d => Math.abs(Math.atan2(d.k.o.position.x - PAS0.x, PAS0.z - d.k.o.position.z) - a); return pasD.alan.indexOf([...pasD.alan].sort((x, y) => f(x) - f(y))[0]); }
  function rakipPas(i, sure, bekle) { const h = pasD.alan[i]; h.dur = true; h.k.klip = "bekle"; oynat(vuran, "vur"); vuran.o.rotation.y = Math.PI - (h.k.o.position.x - vuran.o.position.x) * .12; return new Promise(r => { pasD.top = { t: -.36, hedef: h, a: PAS0.clone(), sure, r, bekle }; }); }
  function pasKay(i) { const t = pasD?.top, y = pasD?.alan[i], s = pasD?.sav[0]; if (!t || !y || !s || t.kesen || t.bit) return; s.dur = true; t.kesen = y; t.kas = s.k.o.position.clone(); t.kt = Math.max(0, t.t); oynat(s.k, "kay"); }
  const pasSon = tip => { if (pasD?.top) pasD.top.son = tip; }, pasKesen = () => pasD?.top?.kesen ? pasD.alan.indexOf(pasD.top.kesen) : null;
  function pasKes(cx, cy) {
    const t = pasD?.top, p = yerdeNokta(cx, cy); if (!t || !p || t.kesen || t.bit) return false; const y = [...pasD.alan].sort((a, b) => a.k.o.position.distanceTo(p) - b.k.o.position.distanceTo(p))[0], s = pasD.sav[0]; s.dur = true; t.kesen = y; t.kas = s.k.o.position.clone(); t.kt = Math.max(0, t.t); oynat(s.k, "kay"); return y === t.hedef;
  }
  function pasKare(dt) {
    pasYer(); const t = pasD.top; if (!t) return; t.t += dt; if (t.t < 0) return; if (!t.s) { t.s = 1; g.Ses.vur(); }
    top.rotation.x -= dt * 14; const bit = (tip, id, d) => { t.bit = 1; if (d) { d.dur = true; d.k.klip = "bekle"; } t.r({ tip, id }); };
    if (t.hedef) { // rakip pasi
      if (t.bit) return; if (t.bekle && !t.son && t.t > t.sure * .86) t.t = t.sure * .86; const q = Math.min(1, t.t / t.sure), h = t.hedef.k.o.position; top.position.lerpVectors(t.a, new T.Vector3(h.x, .17, h.z + .5), q);
      if (t.kesen) { const y = t.kesen.k.o.position, s = pasD.sav[0].k.o; s.position.lerpVectors(t.kas, new T.Vector3(y.x, 0, y.z + 1.1), eas(sik((t.t - t.kt) / .25))); s.rotation.y = Math.atan2(y.x - t.kas.x, y.z - t.kas.z); }
      const kes = t.bekle ? t.son === "kesildi" : t.kesen === t.hedef; if (q >= (kes ? .86 : 1)) bit(kes ? "kesildi" : "tamam", t.hedef.id); return;
    }
    if (t.bit) return; top.position.addScaledVector(t.v, dt); const yakin = (d, m) => Math.hypot(d.k.o.position.x - top.position.x, d.k.o.position.z - top.position.z) < m;
    for (const d of pasD.sav) if (yakin(d, .56)) return bit("kesildi", d.id, d);
    for (const d of pasD.alan) if (yakin(d, .72)) return bit("tamam", d.id, d);
    if (top.position.z < 3.6 || Math.abs(top.position.x) > 6 || t.t > 2) bit("kacti");
  }

  /* Calim: oyuncu kaleye kosar, savunmacilar sirayla cikar. Savunmaci bir yana atilinca obur yana dokun. */
  let calimD = null;
  function calimSahnesi(o) { // { vuran, sav: [id, id], sure, rakip, sahte }  rakip: hucum eden rakip, savunmaciyi sen oynatirsin
    temizle(); mod = "calim"; sc.add(kale); zemin.visible = false; isik(true, 11);
    const zl = o.sav.length > 1 ? [12.6, 7.4] : [11]; vuran = ekle(kisi(o.vuran, o.rakip ? "o" : "b")); vuran.klip = "kos"; vuran.o.rotation.y = Math.PI; vuran.o.position.set(0, 0, 18.5); sc.add(top);
    calimD = { z: 18.5, x: 0, hx: 0, sure: o.sure, bit: 0, rakip: o.rakip, ag: o.ag, gt: 0, dok: 0, sav: o.sav.map((id, i) => { const k = ekle(kisi(id, o.rakip ? "b" : "o")); k.klip = "hazir"; k.o.position.set(0, 0, zl[i]); const yon = Math.random() < .5 ? -1 : 1; return { k, z: zl[i], yan: 0, yon, sahte: Math.random() < (o.sahte || 0) ? (Math.random() < .7 ? -yon : yon) : 0 }; }) };
    kam([0, 6.4, 25.5], [0, .2, 13.5], 27, 30, true); calimKare(0);
    return new Promise(r => calimD.r = r);
  }
  const calimHiz = 3.9;
  function calimYon(cx) { const d = calimD; if (!d || d.bit) return false; const b = tuval.getBoundingClientRect(); const y = cx < b.left + b.width / 2 ? -1 : 1; if (d.ag?.atak) { if ((d.z - d.sav[0].z) / calimHiz < d.sure || d.dok > 1 || d.hx === y) return false; d.dok++; d.hx = y; g.Ses.tik(); d.ag.yon(y, d.gt); return true; } if (d.rakip) { const s = d.sav.find(q => !q.gec); if (!s || s.yan || s.bak) return false; s.yan = y; oynat(s.k, "kay"); s.k.o.rotation.y = y * .5; g.Ses.carp(); d.ag?.kay(y); return true; } d.hx = y; g.Ses.tik(); return true; }
  function calimKare(dt) {
    const d = calimD; if (!d) return; if (d.bit) return; if (d.ag) dt = calimAg(d, dt); d.gt += dt; d.z -= calimHiz * dt; d.x += (d.hx * 1.15 - d.x) * Math.min(1, dt * 9);
    vuran.o.position.set(d.x, 0, d.z); vuran.o.rotation.y = Math.PI + (d.x - d.hx * 1.15) * .5; top.position.set(d.x + .46, .17, d.z - .30 - Math.abs(Math.sin(zaman * 9)) * .16); top.rotation.x -= dt * 12;
    kamH.p.set(0, 6.4, d.z + 7); kamH.b.set(0, .2, d.z - 4.2);
    const s = d.sav.find(q => !q.gec); if (!s) { d.bit = 1; d.r({ tip: "gecti" }); return; }
    const m = (d.z - s.z) / calimHiz; // carpismaya kalan saniye
    if (d.ag) return calimAgSon(d, s, m, dt); if (d.rakip) return rakipCalim(d, s, m, dt);
    if (!s.yan && m < d.sure) { s.yan = d.hx || (Math.random() < .5 ? -1 : 1); if (d.hx && Math.random() < .25) s.yan *= -1; oynat(s.k, "kay"); s.k.o.rotation.y = s.yan * .5; g.Ses.carp(); }
    if (s.yan) s.k.o.position.x += (s.yan * 1.05 - s.k.o.position.x) * Math.min(1, dt * 9);
    if (m <= .06 && !s.bak) { s.bak = 1; if (Math.abs(d.x - s.k.o.position.x) < 1.6) { d.bit = 1; oynat(vuran, "uzgun"); sars = az ? 0 : .16; d.r({ tip: "kesildi", no: d.sav.indexOf(s) }); return; } g.Ses.parla(); Stadyum.cos(.7); }
    if (m < -.18) { s.gec = 1; d.hx = 0; }
  }
  /* Iki oyunculu calim. ag: { atak, yon(y, t), kay(y), karar(tip), yonler: [{ y, t }], son }  sonucu savunanin telefonu belirler */
  function calimAg(d, dt) {
    const m = (d.z - d.sav[0].z) / calimHiz; if (!d.ag.atak) { while (d.ag.yonler.length && d.ag.yonler[0].t <= d.gt + dt) d.hx = d.ag.yonler.shift().y; return dt; }
    if (d.ag.son) return dt; if (m < .07) return 0; return m < d.sure ? dt * .72 : dt; // cevap yoldayken agir cekim
  }
  function calimAgSon(d, s, m, dt) {
    if (s.yan) s.k.o.position.x += (s.yan * 1.05 - s.k.o.position.x) * Math.min(1, dt * 15);
    if (!s.bak && (d.ag.atak ? d.ag.son : m <= .06)) { s.bak = 1; const tip = d.ag.atak ? d.ag.son : Math.abs(d.x - s.k.o.position.x) < .72 ? "kesildi" : s.yan && Math.random() < .2 ? "faul" : "gecti";
      if (!d.ag.atak) d.ag.karar(tip); if (tip !== "gecti") { d.bit = 1; oynat(vuran, "uzgun"); sars = az ? 0 : .16; if (tip === "kesildi") top.position.x += (s.yan || 1) * 1.2; Stadyum.cos(.8); d.r({ tip }); return; } g.Ses.parla(); Stadyum.cos(.7); }
    if (m < -.18) s.gec = 1;
  }
  function calimKay(y) { const s = calimD?.sav[0]; if (!s || s.yan || calimD.bit) return; s.yan = y; oynat(s.k, "kay"); s.k.o.rotation.y = y * .5; g.Ses.carp(); }
  // rakip once bir yana sahte yapar, sonra gercekten firlar; dogru yana zamaninda kayan savunmaci topu alir
  function rakipCalim(d, s, m, dt) {
    if (m < d.sure && !s.f) { s.f = 1; g.Ses.tik(); } d.hx = s.f ? s.yon : s.sahte && m < d.sure + .46 && m > d.sure + .20 ? s.sahte * .42 : 0;
    if (s.yan) s.k.o.position.x += (s.yan * 1.05 - s.k.o.position.x) * Math.min(1, dt * 15);
    if (m <= .06 && !s.bak) {
      s.bak = 1; if (Math.abs(d.x - s.k.o.position.x) < .72) { d.bit = 1; oynat(vuran, "uzgun"); sars = az ? 0 : .16; top.position.x += s.yan * 1.2; Stadyum.cos(.8); d.r({ tip: "kesildi" }); return; }
      if (s.yan && s.yan !== s.yon && Math.random() < .2) { d.bit = 1; oynat(vuran, "uzgun"); d.r({ tip: "faul", no: d.sav.length > 1 ? d.sav.indexOf(s) : 1 }); return; }
    }
    if (m < -.18) { s.gec = 1; d.hx = 0; }
  }
  // orta uzaklastirildi: kaleci cikar, top yana gider
  function uzaklastir(yan) { oynat(kaleci, "kafa"); if (savunma[0]) oynat(savunma[0].k, "kafa"); ucus = { t: 9, sure: 1, v: 1, sonuc: "blok", h: { x: 0, y: 0 }, hz: new T.Vector3(yan * 4.5, 3.6, 3) }; sars = az ? 0 : .12; Stadyum.cos(.7); g.Ses.vur(); }
  function golSevinci(id, t = "b") {
    temizle(); mod = "gol"; sc.add(kale); zemin.visible = false; isik(true, 3); Stadyum.cos(1); const a = ekle(kisi(id, t)); a.o.position.set(0, 0, 3.4); oynat(a, "sevinc");
    top.position.set(.95, .17, 4); sc.add(top); kam([.9, 1.35, 9.6], [0, 1.25, 3.4], 21, 24, true); cam.position.set(-3.4, 3, 12); patlat(0, .4, 3.2, 1.3);
  }
  function macSonu(id, iyi) { temizle(); mod = "son"; sahada(iyi ? 1 : 0); const a = ekle(kisi(id, "b")); oynat(a, iyi ? "sevinc" : "uzgun"); sig(-.1, 2.8, 2.1); if (iyi) patlat(0, 1, .4, 1.5); }

  /* ---- AR ----  Etiketteki QR isaretci olarak izlenir; karakter kutunun saginda durur. */
  let akis = null, video = null, arD = null; const okuC = document.createElement("canvas"), okuX = okuC.getContext("2d", { willReadFrequently: true });
  async function arAc(v) {
    if (!navigator.mediaDevices?.getUserMedia) throw Error("yok");
    akis = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } } });
    video = v; v.srcObject = akis; await v.play();
  }
  function arKapat() { akis?.getTracks().forEach(t => t.stop()); akis = null; if (video) video.srcObject = null; video = null; }
  function arSahne(gercek, bulundu) {
    temizle(); mod = "ar"; arD = { gercek, bulundu, goruldu: false, son: 0, oku: 0, x: 0, y: 0, o: .5, a: 0 }; zemin.visible = !gercek;
    if (gercek) { sc.add(arKok); arKok.visible = false; kam([0, 0, 10], [0, 0, 0], 20, 20, true); }
    else { sahada(); kutu.scale.setScalar(1); kutu.position.set(-.62, 0, 0); kutu.rotation.y = .1; sc.add(kutu); kam([0, 2.5, 8.2], [0, .95, 0], 23, 24, true); cam.position.set(-1.8, 3.6, 10); setTimeout(() => mod === "ar" && belir(), 1300); }
  }
  function belir() {
    if (arD.goruldu) return; arD.goruldu = true; const a = kisi("alev");
    if (arD.gercek) { ekle(a, arKok); const d = new T.Mesh(new T.CircleGeometry(.62, 32), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28 })); d.rotation.x = -Math.PI / 2 + .25; d.position.y = .01; arKok.add(d); arKok.visible = true; }
    else { ekle(a); a.o.position.set(.68, 0, .3); a.o.rotation.y = -.15; }
    a.o.scale.setScalar(.01); oynat(a, "dogus"); if (!arD.gercek) patlat(.68, .8, .5); g.Ses.parla(); arD.bulundu();
  }
  function ekrandan(px, py) { // ekran pikseli -> z=0 duzlemi
    const b = tuval.getBoundingClientRect(), y = Math.tan(cam.fov * D / 2) * 10; return { x: (px / b.width * 2 - 1) * y * cam.aspect, y: (1 - py / b.height * 2) * y, birim: 2 * y / b.height };
  }
  function arKoy(px, py, boyPx, aci = 0) { const p = ekrandan(px, py), o = boyPx * p.birim / 2.3; Object.assign(arD, { hx: p.x, hy: p.y, ho: o, ha: aci }); if (!arD.goruldu) { Object.assign(arD, { x: p.x, y: p.y, o, a: aci }); belir(); } }
  function arDokun(cx, cy) { if (mod !== "ar" || !arD.gercek || performance.now() - arD.son < 1200) return; const b = tuval.getBoundingClientRect(); arD.elle = true; arKoy(cx - b.left, cy - b.top, b.height * .38); }
  // QR yoksa tum goruntu, bulununca yalnizca cevresi taranir: uzaktan da okur, takip hizli kalir
  let bd; try { bd = "BarcodeDetector" in g ? new BarcodeDetector({ formats: ["qr_code"] }) : null; } catch { bd = null; }
  async function arOku() {
    const v = video, vw = v.videoWidth, vh = v.videoHeight; if (!vw) return;
    let k4 = null;
    if (bd) try { const l = await bd.detect(v); if (l[0]) k4 = l[0].cornerPoints; } catch { bd = null; }
    if (!bd && g.jsQR) {
      const yakin = arD.kutu && performance.now() - arD.son < 700 ? arD.kutu : null;
      const x0 = yakin ? Math.max(0, yakin.x - yakin.b * 1.6) : 0, y0 = yakin ? Math.max(0, yakin.y - yakin.b * 1.6) : 0;
      const gw = yakin ? Math.min(vw - x0, yakin.b * 3.2) : vw, gh = yakin ? Math.min(vh - y0, yakin.b * 3.2) : vh;
      const s = Math.min(1, (yakin ? 360 : 960) / Math.max(gw, gh)), w = okuC.width = Math.round(gw * s), h = okuC.height = Math.round(gh * s);
      okuX.drawImage(v, x0, y0, gw, gh, 0, 0, w, h);
      const q = jsQR(okuX.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" });
      if (q) k4 = [q.location.topLeftCorner, q.location.topRightCorner, q.location.bottomRightCorner, q.location.bottomLeftCorner].map(p => ({ x: p.x / s + x0, y: p.y / s + y0 }));
    }
    if (!k4 || mod !== "ar" || !video) return;
    arD.kutu = { x: (k4[0].x + k4[2].x) / 2, y: (k4[0].y + k4[2].y) / 2, b: Math.hypot(k4[0].x - k4[1].x, k4[0].y - k4[1].y) };
    const b = tuval.getBoundingClientRect(), k = Math.max(b.width / vw, b.height / vh), ox = (b.width - vw * k) / 2, oy = (b.height - vh * k) / 2;
    const [tl, tr, br, bl] = k4.map(p => ({ x: p.x * k + ox, y: p.y * k + oy }));
    const mx = (tl.x + tr.x + bl.x + br.x) / 4, my = (tl.y + tr.y + bl.y + br.y) / 4, boy = (Math.hypot(tl.x - bl.x, tl.y - bl.y) + Math.hypot(tr.x - br.x, tr.y - br.y)) / 2, aci = Math.atan2(br.y - bl.y, br.x - bl.x);
    // etikette QR'in kenari 1 birimse: kutu tabani 1.35 asagida, karakter 2.5 sagda
    const c = Math.cos(aci), n = Math.sin(aci), dx = 2.5 * boy, dy = 1.45 * boy; arD.son = performance.now(); arD.elle = false;
    arKoy(mx + dx * c - dy * n, my + dx * n + dy * c, boy * 4.6, -aci);
  }

  // Yavas telefonda cozunurlugu dusur, hiz yerine gelince geri yukselt. Tek bir takilma netligi bozmaz.
  let kn = 0, kt = 0, yavas = 0, hizli = 0, dusus = 0;
  function olcum(dt) {
    kn++; kt += dt; if (kn < 60) return; const fps = kn / kt, tavan = enNet(), taban = Math.min(tavan, 1.25); kn = kt = 0; yavas = fps < 38 ? yavas + 1 : 0; hizli = fps > 54 ? hizli + 1 : 0; let y = oran;
    if (yavas >= 2 && oran > taban) { y = Math.max(taban, oran * .85); dusus++; } else if (hizli >= 4 * Math.max(1, dusus) && oran < tavan) y = Math.min(tavan, oran * 1.18);
    if (y !== oran) { oran = y; yavas = hizli = 0; R.setPixelRatio(oran); boyut(); }
  }
  function kare(dt) {
    zaman += dt; Stadyum.kare(dt); sahnedekiler.forEach(k => poz(k, dt));
    if (mod === "sut") { if (!ucus || (ucus.t < 0 && !savunma[0]?.k.zipla)) savun(); if (ucus) ucusKare(dt); else if (kaleci.klip === "hazir") kaleci.o.position.x = Math.sin(zaman * 1.4) * .35; if (orta) ortaKare(dt); }
    if (mod === "pas") pasKare(dt); if (mod === "calim") calimKare(dt);
    if (mod === "kart" || mod === "son") sahnedekiler[0].o.rotation.y = Math.sin(zaman * .6) * .3;
    if ((mod === "ev" || mod === "vitrin") && !az) sahnedekiler[0].o.rotation.y = sahnedekiler[0].don + Math.sin(zaman * .5) * .16;
    if (mod === "ar" && arD.gercek) {
      if (video && !arD.mesgul && performance.now() - arD.oku > (arD.kutu ? 70 : 170)) { const d = arD; d.mesgul = true; arOku().catch(() => {}).then(() => { d.mesgul = false; d.oku = performance.now(); }); }
      if (arD.goruldu) { const f = 1 - Math.pow(.0004, dt); for (const q of ["x", "y", "o", "a"]) arD[q] = yum(arD[q], arD["h" + q], f); arKok.position.set(arD.x, arD.y, 0); arKok.scale.setScalar(arD.o); arKok.rotation.z = arD.a; }
    }
    if (konfeti.t < 3.2) { konfeti.t += dt; const p = konfeti.geometry.attributes.position; konfeti.v.forEach((v, i) => { v.y -= 7 * dt; v.multiplyScalar(1 - .9 * dt); p.setXYZ(i, p.getX(i) + v.x * dt, p.getY(i) + v.y * dt, p.getZ(i) + v.z * dt); }); p.needsUpdate = true; if (konfeti.t >= 3.2) sc.remove(konfeti); }
    Sahne.sayac++; const f = az ? 1 : 1 - Math.pow(.03, dt); cam.position.lerp(kamH.p, f); bak.lerp(kamH.b, f); cam.lookAt(bak);
    if (sars > .002) { cam.position.x += (Math.random() - .5) * sars; cam.position.y += (Math.random() - .5) * sars; sars *= .86; }
    if (mod) { R.render(sc, cam); olcum(dt); }
  }
  g.Sahne = { sayac: 0, blokHesap, savDiz, kaleciDal, ucusKes, pasHedef, pasKay, pasSon, pasKesen, calimKay, kutla: () => patlat(.4, 1.2, .5, 1.4), alan: () => ({ ust: 0, alt: 0 }), yerles: bakis, kur, ev, vitrin, kart, kadroGoster, sutSahnesi, kaledeNokta, nisanGoster, sutCek, dalisYap, ipucu(q) { if (ucus) ucus.ipucu = q; }, ortaAc, ortaVur, takimHazirla, calimSahnesi, calimYon, uzaklastir, pasSahnesi, pasVer, pasNisan, rakipPas, pasKes, yerdeNokta, golSevinci, macSonu, arAc, arKapat, arSahne, arDokun, etiket, portre, bos() { temizle(); mod = ""; R.clear(); }, topEkran() { const b = tuval.getBoundingClientRect(), p = TOP0.clone().project(cam); return { x: b.left + (p.x + 1) / 2 * b.width, y: b.top + (1 - p.y) / 2 * b.height }; }, get mod() { return mod; }, get netlik() { return oran; }, get kam() { return [cam.position.toArray(), bak.toArray(), cam.fov, cam.aspect, sahnedekiler.length]; } };
})(window);
