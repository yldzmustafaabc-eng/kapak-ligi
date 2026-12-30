// Karakterler: govde, yuz, sac ve forma tarayicida kodla uretilir. Hazir model dosyasi yoktur.
// Eksenler: +y yukari, +z karakterin onu, +x karakterin solu.
(function (g) {
  const T = THREE, PI = Math.PI, D = PI / 180, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  const sik = (x, a = 0, b = 1) => max(a, min(b, x)), yum = (a, b, t) => a + (b - a) * t, yk = (a, b, x) => { const t = sik((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const ip = (x, l) => { if (x <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (x <= l[i][0]) { const [a, p] = l[i - 1], [b, q] = l[i]; return yum(p, q, (x - a) / (b - a)); } return l[l.length - 1][1]; };
  const ipy = (x, l) => { let i = 1; while (i < l.length - 1 && x > l[i][0]) i++; const a = l[i - 1], b = l[i]; return yum(a[1], b[1], yk(a[0], b[0], x)); }; // yumusak gecis
  const us = (v, e) => Math.sign(v) * Math.pow(abs(v), e), gs = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
  const renk = h => new T.Color(h).convertSRGBToLinear(), kar = (a, b, t) => a.clone().lerp(b, t);
  const rast = t => () => (t = (t * 16807) % 2147483647) / 2147483647;

  /* ---------- geometri ---------- */
  // f(u, v) -> [x, y, z]; r(u, v, p) -> Color; u kapali olabilir
  function izgara(nu, nv, f, o = {}) {
    const p = [], c = [], uv = [], ix = [], beyaz = new T.Color(1, 1, 1);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, q = f(u, v); p.push(...q); const k = o.renk ? o.renk(u, v, q) : beyaz; c.push(k.r, k.g, k.b); const w = o.uv ? o.uv(u, v, q) : [u, v]; uv.push(...w); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    let mx = 0, my = 0, mz = 0; const n = p.length / 3; for (let i = 0; i < n; i++) { mx += p[i * 3]; my += p[i * 3 + 1]; mz += p[i * 3 + 2]; } mx /= n; my /= n; mz /= n;
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(p, 3)); G.setIndex(ix); G.computeVertexNormals(); let N = G.attributes.normal.array, s = 0;
    for (let i = 0; i < n; i++) s += N[i * 3] * (p[i * 3] - mx) + N[i * 3 + 1] * (p[i * 3 + 1] - my) + N[i * 3 + 2] * (p[i * 3 + 2] - mz);
    if (s < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } G.setIndex(ix); for (let i = 0; i < N.length; i++) N[i] *= -1; }
    const ort = l => { let x = 0, y = 0, z = 0; for (const i of l) { x += N[i * 3]; y += N[i * 3 + 1]; z += N[i * 3 + 2]; } const h = Math.hypot(x, y, z) || 1; for (const i of l) { N[i * 3] = x / h; N[i * 3 + 1] = y / h; N[i * 3 + 2] = z / h; } };
    if (o.kapali !== false) for (let j = 0; j <= nv; j++) ort([j * (nu + 1), j * (nu + 1) + nu]);
    if (o.ust) ort(Array.from({ length: nu + 1 }, (_, i) => i)); if (o.alt) ort(Array.from({ length: nu + 1 }, (_, i) => nv * (nu + 1) + i));
    G.setAttribute("color", new T.Float32BufferAttribute(c, 3)); G.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); return G;
  }
  const kure = (r, m, k, nu = 18, nv = 12, bic) => izgara(nu, nv, (u, v) => { const a = u * 2 * PI, t = v * PI; let q = [sin(t) * cos(a) * r[0], cos(t) * r[1], sin(t) * sin(a) * r[2]]; if (bic) q = bic(q); return [q[0] + m[0], q[1] + m[1], q[2] + m[2]]; }, { ust: true, alt: true, renk: typeof k === "function" ? k : () => k });
  // noktalardan gecen boru: rs [[rx, rz]...]; icDon: ucta kumas ice kivrilir
  function boru(ns, rs, k, o = {}) {
    const nu = o.nu || 20, egri = new T.CatmullRomCurve3(ns.map(q => new T.Vector3(...q))), nv = o.nv || 12, ekx = o.ek || new T.Vector3(1, 0, 0), kiv = o.kivir ? 3 : 0, top = nv + kiv, R = rs.map(r => Array.isArray(r) ? r : [r, r]);
    const R1 = R.map((r, i) => [i / (R.length - 1), r[0]]), R2 = R.map((r, i) => [i / (R.length - 1), r[1]]);
    return izgara(nu, top, (u, v) => {
      const j = Math.round(v * top), t = min(1, j / nv), c = egri.getPoint(t), d = egri.getTangent(t), z = new T.Vector3().crossVectors(ekx, d).normalize(), x = new T.Vector3().crossVectors(d, z).normalize(), a = u * 2 * PI; let q = 1; if (j > nv) { q = [0, .965, .90, .55][j - nv]; c.addScaledVector(d, [0, .006, -.004, -.03][j - nv]); }
      let bas = o.yuvar ? Math.sqrt(max(.0004, 1 - (1 - min(1, t / o.yuvar)) ** 2)) : 1; const kat = o.kat ? 1 + o.kat(a, t) : 1;
      return [0, 1, 2].map(i => c.getComponent(i) + x.getComponent(i) * cos(a) * ip(t, R1) * q * bas * kat + z.getComponent(i) * sin(a) * ip(t, R2) * q * bas * kat);
    }, { renk: (u, v) => { const j = Math.round(v * top), t = min(1, j / nv); return j > nv + 1 ? o.ic || k : typeof k === "function" ? k(u, t) : k; }, uv: (u, v) => [u * (o.uk || 3), v * (o.vk || 1.5)] });
  }
  function birles(l) { // ayni malzemeli geometrileri tek parca yap
    const p = [], n = [], c = [], u = [], ix = []; let b = 0;
    for (const q of l) { const a = q.attributes; p.push(a.position.array); n.push(a.normal.array); c.push(a.color.array); u.push(a.uv ? a.uv.array : new Float32Array(a.position.count * 2)); const I = q.index.array, y = new Uint32Array(I.length); for (let i = 0; i < I.length; i++) y[i] = I[i] + b; ix.push(y); b += a.position.count; }
    const bit = (L, C) => { let t = 0; for (const x of L) t += x.length; const y = new C(t); t = 0; for (const x of L) { y.set(x, t); t += x.length; } return y; }, G = new T.BufferGeometry();
    G.setAttribute("position", new T.BufferAttribute(bit(p, Float32Array), 3)); G.setAttribute("normal", new T.BufferAttribute(bit(n, Float32Array), 3)); G.setAttribute("color", new T.BufferAttribute(bit(c, Float32Array), 3)); G.setAttribute("uv", new T.BufferAttribute(bit(u, Float32Array), 2)); G.setIndex(new T.BufferAttribute(bit(ix, Uint32Array), 1)); return G;
  }
  // kapali halka: f(t) -> Vector3, t 0..1
  const halka = (f, r, k, n = 40, m = 8) => izgara(n, m, (u, v) => { const p = f(u), t = f(u + .01).sub(f(u - .01)).normalize(), y = new T.Vector3().crossVectors(t, abs(t.z) < .9 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0)).normalize(), z = new T.Vector3().crossVectors(t, y), a = v * 2 * PI; return p.addScaledVector(y, cos(a) * r).addScaledVector(z, sin(a) * r).toArray(); }, { renk: () => k });
  // Uzaklik alanindan yumusak yuzey (surface nets): on kol, yumruk
  function yuzey(sdf, a, b, h, k) {
    const nx = Math.ceil((b[0] - a[0]) / h) + 1, ny = Math.ceil((b[1] - a[1]) / h) + 1, nz = Math.ceil((b[2] - a[2]) / h) + 1, F = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z), V = new Int32Array(nx * ny * nz).fill(-1), p = [], ix = [];
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) F[id(x, y, z)] = sdf(a[0] + x * h, a[1] + y * h, a[2] + z * h);
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      let sx = 0, sy = 0, sz = 0, n = 0; const q = (i, j, l) => F[id(x + i, y + j, z + l)];
      const kn = (i, j, l, I, J, L) => { const A = q(i, j, l), B = q(I, J, L); if ((A < 0) !== (B < 0)) { const t = A / (A - B); sx += i + (I - i) * t; sy += j + (J - j) * t; sz += l + (L - l) * t; n++; } };
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { kn(0, i, j, 1, i, j); kn(i, 0, j, i, 1, j); kn(i, j, 0, i, j, 1); }
      if (n) { V[id(x, y, z)] = p.length / 3; p.push(a[0] + (x + sx / n) * h, a[1] + (y + sy / n) * h, a[2] + (z + sz / n) * h); }
    }
    const dort = (A, B, C, E, t) => { if (A < 0 || B < 0 || C < 0 || E < 0) return; t ? ix.push(A, B, C, A, C, E) : ix.push(A, C, B, A, E, C); };
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const s = F[id(x, y, z)] < 0;
      if (s !== F[id(x + 1, y, z)] < 0) dort(V[id(x, y - 1, z - 1)], V[id(x, y, z - 1)], V[id(x, y, z)], V[id(x, y - 1, z)], s);
      if (s !== F[id(x, y + 1, z)] < 0) dort(V[id(x - 1, y, z - 1)], V[id(x - 1, y, z)], V[id(x, y, z)], V[id(x, y, z - 1)], s);
      if (s !== F[id(x, y, z + 1)] < 0) dort(V[id(x - 1, y - 1, z)], V[id(x, y - 1, z)], V[id(x, y, z)], V[id(x - 1, y, z)], s); }
    const N = [], c = [], e = h * .7; for (let i = 0; i < p.length; i += 3) { const [x, y, z] = [p[i], p[i + 1], p[i + 2]], v = new T.Vector3(sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)).normalize(); N.push(v.x, v.y, v.z); const q = k(x, y, z); c.push(q.r, q.g, q.b); }
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(p, 3)); G.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); G.setAttribute("color", new T.Float32BufferAttribute(c, 3)); G.setIndex(ix); return G;
  }
  const kaps = (x, y, z, a, b, r, s = r) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = sik(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - yum(r, s, t); };
  const ksm = (a, b, k) => { const q = max(k - abs(a - b), 0) / k; return min(a, b) - q * q * k * .25; };

  /* ---------- kafa ----------  genis, dolgun yanakli; onden bakinca burun neredeyse yok */
  const KB = .52, KW = .475, AY = -.292, GX = .212, GY = -.012; // boy, en, agiz yuksekligi, goz arasi, goz yuksekligi
  const enY = y => { const s = Math.pow(min(1, abs(y) / KB), 1 / .88), k = Math.sqrt(max(0, 1 - s * s)); return KW * Math.pow(k, .72) * (1 + .070 * gs(0, y, 0, -.21, 1, .17) - .035 * gs(0, y, 0, .30, 1, .2)); };
  const agizE = (c, x) => { const [w, ac, kv, eg] = c.agiz, u = sik((x - .012) / w, -1, 1), e = Math.sqrt(max(0, 1 - u * u)), ort = AY + kv * u * u + eg * u; return { u, e, ust: ort, alt: ort - ac * Math.pow(e, 1.15), dudU: ort + .019 * Math.pow(e, .7) * (1 - .30 * Math.exp(-((u / .13) ** 2))), dudA: ort - ac * Math.pow(e, 1.15) - .030 * Math.pow(e, .8) }; };
  const enC = (c, y) => enY(y) * (1 + (c.cene - 1) * yk(.05, -.3, y));
  function kafaN(c, a, y) { // a: 0 on; y: yukseklik
    const w = enC(c, y), s = sin(a), k = cos(a), x = w * us(s, .90); let z;
    if (k >= 0) { z = w / KW * .435 * us(k, .84); const f = Math.pow(k, .6), X = abs(x); let d = 0;
      d += .016 * gs(X, y, .19, .095, .13, .045) - .017 * gs(X, y, GX, GY + .005, .13, .055) + .012 * gs(X, y, GX, GY - .002, .075, .035); // kas kemeri, goz yuvasi
      d += .024 * gs(X, y, .245, -.175, .12, .09) + .020 * (c.burun || 1) * gs(x, y, 0, -.128, .046 * (c.burun || 1), .040) + .008 * gs(x, y, 0, -.07, .035, .06); // yanak, ufak burun ucu
      d += .030 * gs(x, y, 0, AY + .01, .19, .10) + .018 * gs(x, y, 0, -.44, .13, .06); // agiz cevresi, cene
      const m = agizE(c, x); if (abs(m.u) < 1) { d += .017 * Math.exp(-(((y - (m.ust + m.dudU) / 2) / .015) ** 2)) * m.e + .022 * Math.exp(-(((y - (m.alt + m.dudA) / 2) / .021) ** 2)) * m.e; if (y < m.ust && y > m.alt) d -= .016 * m.e; }
      z += d * f; }
    else z = w / KW * .47 * us(k, .88) * (1 - .30 * yk(-.05, -.42, y));
    return [x, y, z];
  }
  const fiY = f => KB * us(sin(f), .88);
  const xAci = (c, y, x) => { const q = sik(x / max(.02, enC(c, y)), -1, 1); return Math.asin(us(q, 1 / .90)); };
  function kafa(c) {
    const NU = 76, NV = 68, aci = u => { const q = (u - .5) * 2 * PI; return q - .30 * sin(q); }; // one dogru sik
    return izgara(NU, NV, (u, v) => { const f = PI / 2 - v * PI; return kafaN(c, aci(u), fiY(f)); }, { ust: true, alt: true, uv: (u, v) => [aci(u) / (2 * PI) + .5, fiY(PI / 2 - v * PI) / (2 * KB) + .5] });
  }
  // iri, kepce kulak: kivrimli kenar, kizil ic
  function kulak(q, ten, c) {
    const ic = kar(ten, renk("#c43a22"), c.koyu ? .34 : .62), dis = kar(ten, renk("#e0562f"), c.koyu ? .16 : .34), M = new T.Matrix4().makeRotationY(-q * .80), v3 = new T.Vector3();
    return izgara(28, 22, (u, v) => { const a = u * 2 * PI, t = v * PI, r = sin(t), hy = cos(a), hz = sin(a); let X = cos(t) * .036, k = 1 - .17 * max(0, -hy) - .05 * hz; const Y = r * hy * .140 * k, Z = -r * hz * .090 * k;
      if (t < PI / 2) { const w = abs(r); X += .020 * Math.exp(-(((w - .84) / .15) ** 2)) - .036 * yk(.74, .40, w) * (1 - .55 * yk(.1, .8, -hy)) + .016 * Math.exp(-(((w - .47) / .11) ** 2)) * yk(-.3, .6, hz + hy * .2); }
      v3.set(q * X, Y, Z - .045).applyMatrix4(M); return [q * (KW + .004) + v3.x * 1.12, -.150 + v3.y * 1.10, .020 + v3.z * 1.15]; }, { ust: true, alt: true, renk: (u, v) => v < .5 ? kar(ic, dis, yk(.45, .85, sin(v * PI))) : dis });
  }

  /* ---------- tuval boyasi ---------- */
  const tuval = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const rgba = (h, a) => { const n = parseInt(h.replace("#", ""), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const ton = (h, r, gg, b) => { const n = parseInt(h.replace("#", ""), 16); return "#" + [[n >> 16, r], [n >> 8 & 255, gg], [n & 255, b]].map(([q, k]) => sik(Math.round(q * k), 0, 255).toString(16).padStart(2, "0")).join(""); };
  const doku = c => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; };
  const kucult = (c, w, h) => { const k = tuval(w, h), x = k.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, w, h); c.width = c.height = 0; return k; };
  function yuzBoya(c) {
    const W = 2048, H = 1024, C = tuval(W, H), x = C.getContext("2d"), ten = c.ten, koyu = ton(ten, .70, .50, .40), P = (X, Y) => [(xAci(c, Y, X) / (2 * PI) + .5) * W, (.5 - Y / (2 * KB)) * H], olc = H / (2 * KB);
    x.fillStyle = ten; x.fillRect(0, 0, W, H);
    // yumusak katman: kucuk tuvale cizilip buyutulur, boylece her tarayicida bulaniklasir
    const yumusak = (al, ciz, bol = 24) => { const k = tuval(W / bol, H / bol), y = k.getContext("2d"); y.scale(1 / bol, 1 / bol); ciz(y); const k2 = tuval(W / 4, H / 4), y2 = k2.getContext("2d"); y2.imageSmoothingQuality = "high"; y2.drawImage(k, 0, 0, W / 4, H / 4); x.globalAlpha = al; x.imageSmoothingQuality = "high"; x.drawImage(k2, 0, 0, W, H); x.globalAlpha = 1; };
    const leke = (y, X, Y, rx, ry, h, a) => { const [px, py] = P(X, Y); y.save(); y.translate(px, py); y.scale(1, ry / rx); const r = rx * olc * 1.05, q = y.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, rgba(h, a)); q.addColorStop(.5, rgba(h, a * .55)); q.addColorStop(1, rgba(h, 0)); y.fillStyle = q; y.fillRect(-r, -r, 2 * r, 2 * r); y.restore(); };
    const yol = (y, n) => { y.beginPath(); n.forEach((q, i) => { const [a, b] = P(...q); i ? y.lineTo(a, b) : y.moveTo(a, b); }); y.closePath(); };
    leke(x, 0, .24, .30, .20, ton(ten, 1.12, 1.12, 1.14), .55); leke(x, 0, -.05, .075, .20, ton(ten, 1.10, 1.09, 1.10), .45);
    for (const s of [-1, 1]) { leke(x, s * .28, -.17, .17, .12, "#e2552f", c.koyu ? .14 : .30); leke(x, s * (GX - .015), GY + .03, .21, .10, ton(ten, .82, .55, .38), .62); leke(x, s * .075, GY + .01, .06, .09, koyu, .34); leke(x, s * .036, -.150, .03, .018, koyu, .32); }
    leke(x, 0, -.108, .035, .03, "#fff2dc", c.koyu ? .20 : .40); leke(x, 0, -.172, .075, .022, koyu, .42);
    leke(x, 0, -.50, .5, .10, koyu, .30);
    // sakal golgesi: yumusak kenarli, yesilimsi gri
    if (c.sakal) yumusak(c.sakal, y => { y.fillStyle = c.sakalR || "#5b4a2c"; yol(y, [[-.47, -.16], [-.43, -.24], [-.34, -.30], [-.25, -.285], [-.17, -.225], [-.06, -.200], [0, -.212], [.06, -.200], [.17, -.225], [.25, -.285], [.34, -.30], [.43, -.24], [.47, -.16], [.46, -.34], [.30, -.505], [0, -.515], [-.30, -.505], [-.46, -.34]]); y.fill(); }, 44);
    const cizgiYol = (y, ek) => { y.beginPath(); for (let i = 0; i <= 180; i++) { const a = -PI + i / 180 * 2 * PI, Y = c.cizgi(abs(a / D)) + ek; y.lineTo((a / (2 * PI) + .5) * W, (.5 - Y / (2 * KB)) * H); } y.lineTo(W, 0); y.lineTo(0, 0); y.fill(); };
    if (c.kazi) { const k = rgba(c.sac, 1); yumusak(c.kazi * .75, y => { y.fillStyle = k; cizgiYol(y, -.004); }, 8); x.save(); x.globalAlpha = c.kazi * .55; x.fillStyle = k; cizgiYol(x, 0); x.clip(); x.globalAlpha = 1; const r = rast(11); for (let i = 0; i < 26000; i++) { x.fillStyle = r() < .55 ? rgba(ton(c.sac, .5, .5, .5), .30) : "rgba(255,225,190,.07)"; x.fillRect(W * r(), H * .75 * r(), 2, 5); } x.restore(); }
    // keskin kenarli sakal: yuze boyali, agiz cevresi acik
    if (c.sakalB) { const Yw = c.agiz[0], alt = AY - c.agiz[1], b = c.sakalB; x.save(); x.beginPath(); const Q = (n, kap) => { const l = n.map(q => q.length > 2 ? [(q[0] * D / (2 * PI) + .5) * W, (.5 - q[1] / (2 * KB)) * H] : P(...q)); x.moveTo((l[0][0] + l[l.length - 1][0]) / 2, (l[0][1] + l[l.length - 1][1]) / 2); l.forEach((q, i) => { const z = l[(i + 1) % l.length]; x.quadraticCurveTo(q[0], q[1], (q[0] + z[0]) / 2, (q[1] + z[1]) / 2); }); x.closePath(); };
      if (b === "tam") Q([[-112, .02, 1], [-88, .04, 1], [-.40, -.17], [-.33, -.25], [-.24, -.235], [-.15, -.188], [-.04, -.190], [0, -.205], [.04, -.190], [.15, -.188], [.24, -.235], [.33, -.25], [.40, -.17], [88, .04, 1], [112, .02, 1], [118, -.30, 1], [110, -.52, 1], [0, -.52, 1], [-110, -.52, 1], [-118, -.30, 1]]);
      else Q([[-Yw - .045, AY + .02], [-.10, -.192], [-.03, -.192], [0, -.206], [.03, -.192], [.10, -.192], [Yw + .045, AY + .02], [Yw + .03, alt - .09], [.10, -.47], [0, -.49], [-.10, -.47], [-Yw - .03, alt - .09]]);
      Q([[-Yw - .022, AY + .045 * (c.agiz[2] > 0 ? 1 : .2)], [-.10, AY + .034], [0, AY + .020], [.10, AY + .034], [Yw + .022, AY + .045 * (c.agiz[2] > 0 ? 1 : .2)], [Yw - .01, alt - .045], [.055, alt - .062], [0, alt - .046], [-.055, alt - .062], [-Yw + .01, alt - .045]]);
      x.globalAlpha = .93; x.fillStyle = c.sakalR || c.sac; x.fill("evenodd"); x.clip("evenodd"); const r = rast(21); for (let i = 0; i < 2600; i++) { const X = W * (.15 + .7 * r()), Y = H * (.5 + .5 * r()); x.strokeStyle = r() < .5 ? "rgba(255,230,200,.06)" : "rgba(0,0,0,.14)"; x.lineWidth = 3; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 6 * (r() - .5), Y + 26); x.stroke(); } x.restore(); }
    if (c.cil) { const r = rast(31); for (let i = 0; i < 46; i++) { const s = r() < .5 ? -1 : 1, X = s * (.07 + .23 * r()), Y = -.085 - .10 * r(), [a, b] = P(X, Y); x.fillStyle = rgba("#a5552a", .28 + .25 * r()); x.beginPath(); x.ellipse(a, b, 3 + 4 * r(), 3 + 3 * r(), 0, 0, 7); x.fill(); } }
    if (c.kirisik) yumusak(.55, y => { y.strokeStyle = koyu; y.lineCap = "round"; const z = (n, k) => { y.lineWidth = k; y.beginPath(); n.forEach((q, i) => { const [a, b] = P(...q); i ? y.lineTo(a, b) : y.moveTo(a, b); }); y.stroke(); }; for (const s of [-1, 1]) { z([[s * .09, -.15], [s * .15, -.19], [s * .19, -.25]], 11); z([[s * .37, .01], [s * .41, .03]], 7); z([[s * .37, -.02], [s * .41, -.03]], 7); z([[s * .10, -.075], [s * .20, -.092], [s * .29, -.072]], 8); } z([[-.20, .225], [-.08, .215], [.08, .215], [.20, .225]], 9); z([[-.15, .272], [0, .262], [.15, .272]], 8); }, 6);
    // sac dibi golgesi
    if (c.sacT !== "yok") yumusak(.55, y => { y.fillStyle = ton(ten, .52, .33, .24); y.beginPath(); for (let i = 0; i <= 96; i++) { const a = -PI + i / 96 * 2 * PI, Y = c.cizgi(abs(a / D)) - .030; y.lineTo((a / (2 * PI) + .5) * W, (.5 - Y / (2 * KB)) * H); } y.lineTo(W, 0); y.lineTo(0, 0); y.fill(); }, 14);
    for (const s of [-1, 1]) {
      // kas: ice kalin ve kut, disa sivri
      const kh = c.kasH || 0, ust = [], alt = [], kE = new T.SplineCurve(c.kasCiz.map(q => new T.Vector2(...q))), kY = t => kE.getPoint(t).y + (s > 0 ? kh : 0), kK = t => c.kasK * Math.pow(min(1, .60 + t * 1.6), 1) * Math.pow(1 - t, .62) * 1.25;
      for (let i = 0; i <= 26; i++) { const t = i / 26, X = yum(.066, .378, t); ust.push([s * (X - .012 * (1 - t)), kY(t) + kK(t) * .55]); alt.unshift([s * X, kY(t) - kK(t) * .45]); }
      yumusak(.42, y => { y.fillStyle = koyu; yol(y, [...ust, ...alt].map(q => [q[0], q[1] - .016])); y.fill(); }, 10);
      yol(x, [...ust, ...alt]); const [, y1] = P(.2, .16), [, y2] = P(.2, .05), q = x.createLinearGradient(0, y1, 0, y2); q.addColorStop(0, ton(c.kas, 1.35, 1.35, 1.35)); q.addColorStop(1, c.kas); x.fillStyle = q; x.lineJoin = "round"; x.fill(); x.strokeStyle = c.kas; x.lineWidth = 3; x.stroke();
      // goz: genis badem
      const gh = .047 * (c.gozB || 1), ga = .034 * (c.gozB || 1), U = [], A = []; const gx = t => yum(.082, .352, t), egim = t => -.022 + .030 * t; // t 0: burun tarafi
      for (let i = 0; i <= 30; i++) { const t = i / 30, e = Math.pow(sin(PI * Math.pow(t, .86)), .72); U.push([s * gx(t), GY + egim(t) + gh * e]); A.unshift([s * gx(t), GY + egim(t) - ga * Math.pow(sin(PI * Math.pow(t, 1.12)), .8)]); }
      yumusak(.5, y => { y.strokeStyle = ton(ten, .62, .38, .26); y.lineWidth = 16; y.beginPath(); U.forEach((q, i) => { const [a, b] = P(q[0], q[1] + .020); i ? y.lineTo(a, b) : y.moveTo(a, b); }); y.stroke(); }, 8);
      x.save(); yol(x, [...U, ...A]); x.fillStyle = "#f7f3ee"; x.fill(); x.clip();
      const [ix, iy] = P(s * (GX - .002) + (c.bakis || 0), GY + .004), R = .054 * (c.gozB || 1) * olc; x.fillStyle = ton(c.goz, .35, .35, .35); x.beginPath(); x.ellipse(ix, iy, R, R * 1.06, 0, 0, 7); x.fill();
      const ir = x.createRadialGradient(ix, iy + R * .45, R * .1, ix, iy, R * .92); ir.addColorStop(0, ton(c.goz, 1.7, 1.6, 1.4)); ir.addColorStop(.6, c.goz); ir.addColorStop(1, ton(c.goz, .45, .45, .45)); x.fillStyle = ir; x.beginPath(); x.ellipse(ix, iy, R * .88, R * .94, 0, 0, 7); x.fill();
      x.fillStyle = "#0b0605"; x.beginPath(); x.ellipse(ix, iy, R * .46, R * .5, 0, 0, 7); x.fill();
      { const q = x.createLinearGradient(0, iy - gh * olc, 0, iy + .2 * R); q.addColorStop(0, "rgba(20,8,5,.78)"); q.addColorStop(1, "rgba(20,8,5,0)"); x.fillStyle = q; x.fillRect(ix - 300, iy - 120, 600, 240); } x.restore();
      x.fillStyle = "#fff"; x.beginPath(); x.arc(ix + R * .18, iy - R * .16, R * .17, 0, 7); x.fill(); x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.arc(ix - R * .34, iy + R * .42, R * .13, 0, 7); x.fill();
      // ust kapak cizgisi disa dogru kalinlasir, kuyrukla biter
      const k1 = U.map((q, i) => [q[0], q[1] + .004 + .010 * (i / 30)]), k2 = U.map((q, i) => [q[0], q[1] - .003 - .004 * (i / 30)]).reverse(); yol(x, [...k1, [s * .374, GY + egim(1) - .002], ...k2]); x.fillStyle = "#1c0b07"; x.fill();
      if (c.kirpik) for (const [i, dx, dy, k] of [[29, .040, .026, 8], [26, .034, .036, 7], [22, .024, .040, 6]]) { const q = U[i], [a, b] = P(q[0], q[1] + .006), [e, f] = P(q[0] + s * dx, q[1] + dy), [m, n] = P(q[0] + s * dx * .7, q[1] + dy * .3); x.beginPath(); x.moveTo(a - k, b); x.quadraticCurveTo(m, n, e, f); x.quadraticCurveTo(m + k, n + k, a + k, b + 2); x.fill(); }
      x.strokeStyle = ton(ten, .60, .36, .26); x.lineWidth = 3.5; x.beginPath(); U.slice(3, 30).forEach((q, i) => { const [a, b] = P(q[0] * 1.01, q[1] + .024 - .006 * abs(i - 13) / 13); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke();
      x.strokeStyle = rgba(ton(ten, .55, .30, .22), .8); x.lineWidth = 3; x.beginPath(); A.forEach((q, i) => { const [a, b] = P(q[0], q[1] - .002); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke();
      x.lineWidth = 2; for (let i = 5; i < 17; i++) { const q = A[i], [a, b] = P(q[0], q[1] - .005), [e, f] = P(q[0] + s * .004, q[1] - .013); x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); }
    }
    // agiz: oyuk, tek parca dis, dolgun dudak
    const w = c.agiz[0], L = Array.from({ length: 49 }, (_, i) => { const X = .012 - w + 2 * w * i / 48; return [X, agizE(c, X)]; }), dud = c.dudak || ton(ten, .90, .70, .62);
    yumusak(.45, y => { y.fillStyle = koyu; yol(y, [...L.map(([X, m]) => [X, m.dudA + .006]), ...L.map(([X, m]) => [X, m.dudA - .034 * m.e]).reverse()]); y.fill(); }, 10);
    yol(x, [...L.map(([X, m]) => [X, m.dudU]), ...L.map(([X, m]) => [X, m.ust - .002]).reverse()]); x.fillStyle = ton(dud, .86, .80, .78); x.fill();
    yol(x, [...L.map(([X, m]) => [X, m.alt + .002]), ...L.map(([X, m]) => [X, m.dudA]).reverse()]); { const [, a] = P(0, AY - c.agiz[1]), [, b] = P(0, AY - c.agiz[1] - .032), q = x.createLinearGradient(0, a, 0, b); q.addColorStop(0, ton(dud, .92, .85, .82)); q.addColorStop(.4, ton(dud, 1.16, 1.22, 1.24)); q.addColorStop(1, ton(ten, .95, .82, .76)); x.fillStyle = q; } x.fill();
    if (c.agiz[1] > .01) { x.save(); yol(x, [...L.map(([X, m]) => [X, m.ust]), ...L.map(([X, m]) => [X, m.alt]).reverse()]); x.fillStyle = "#3a0f0c"; x.fill(); x.clip();
      const dis = c.dis || .80; yol(x, [...L.map(([X, m]) => [X, m.ust]), ...L.map(([X, m]) => [X, m.ust - (m.ust - m.alt) * dis]).reverse()]); const [, a] = P(0, AY + .004), [, b] = P(0, AY - c.agiz[1]), q = x.createLinearGradient(0, a, 0, b); q.addColorStop(0, "#b9a59b"); q.addColorStop(.35, "#f6f1ec"); q.addColorStop(1, "#e9e0da"); x.fillStyle = q; x.fill(); x.restore(); }
    x.strokeStyle = rgba(ton(ten, .42, .22, .16), .85); x.lineWidth = 3.5; x.beginPath(); L.forEach(([X, m], i) => { const [a, b] = P(X, m.ust); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke();
    for (const s of [-1, 1]) { const m = agizE(c, .012 + s * w); leke(x, .012 + s * (w + .012), m.ust + .002, .032, .03, koyu, .75); }
    // cok ince ten dokusu
    const r = rast(5); for (let i = 0; i < 5200; i++) { x.fillStyle = r() < .5 ? "rgba(255,235,210,.05)" : "rgba(90,30,10,.05)"; x.fillRect(W * (.2 + .6 * r()), H * r(), 2 + 2 * r(), 2 + 2 * r()); }
    return doku(kucult(C, 1536, 768));
  }
  // forma: onde yazi, sirtta isim ve numara, orgu kumas
  function formaBoya(c) {
    const W = 2048, H = 1024, C = tuval(W, H), x = C.getContext("2d"), on = W / 2; x.fillStyle = c.a; x.fillRect(0, 0, W, H);
    const YB = c.yazi || c.b, dik = (m, w, k, y0 = 0, h = H) => { x.fillStyle = k; for (const o of [-W, 0, W]) x.fillRect(m - w / 2 + o, y0, w, h); };
    if (c.desen === "kusak") for (const [m, s] of [[on, 1], [0, -1], [W, -1]]) { x.fillStyle = c.a2; x.beginPath(); x.moveTo(m - s * 330, H); x.lineTo(m - s * 90, H); x.lineTo(m + s * 330, 60); x.lineTo(m + s * 120, 60); x.fill(); x.fillStyle = c.b; x.beginPath(); x.moveTo(m - s * 78, H); x.lineTo(m - s * 58, H); x.lineTo(m + s * 358, 60); x.lineTo(m + s * 340, 60); x.fill(); }
    if (c.desen === "takim") { x.fillStyle = "#c9104c"; x.fillRect(0, 0, W, 210); x.fillStyle = c.b; x.fillRect(0, 210, W, 22); }
    if (c.desen === "omuz") { x.fillStyle = c.a2; x.fillRect(0, 0, W, 240); x.fillStyle = c.b; x.fillRect(0, 240, W, 18); }
    if (c.desen === "kademe") [[720, 34], [790, 54], [876, 150]].forEach(([y, h]) => { x.fillStyle = c.a2; x.fillRect(0, y, W, h); });
    if (c.desen === "bant") { x.fillStyle = c.b; x.fillRect(0, 760, W, 70); x.fillStyle = c.a2; x.fillRect(0, 842, W, 24); x.fillRect(0, 724, W, 24); }
    if (c.desen === "capraz") { x.strokeStyle = c.a2; x.lineWidth = 46; for (let i = -8; i < 24; i++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(i * 256 - s * 512 + 128, -10); x.lineTo(i * 256 + s * 512 + 128, H + 10); x.stroke(); } }
    if (c.desen === "cizgi") for (let i = 0; i < 16; i++) dik(i * 128 + 64, 56, c.a2);
    if (c.desen === "ince") for (let i = 0; i < 32; i++) dik(i * 64 + 32, 7, rgba(c.b, .55));
    if (c.desen === "yan") for (const m of [W / 4, W * .75]) { dik(m, 300, c.a2); dik(m, 330, c.b, 0, 0); dik(m - 158, 14, c.b); dik(m + 158, 14, c.b); }
    if (c.desen === "yaka") for (const m of [0, on, W]) { const v = m === on ? 350 : 170; x.fillStyle = c.a2; x.beginPath(); x.moveTo(m - 400, 0); x.lineTo(m + 400, 0); x.lineTo(m, v); x.fill(); x.strokeStyle = c.b; x.lineWidth = 16; x.beginPath(); x.moveTo(m - 420, 0); x.lineTo(m, v + 18); x.lineTo(m + 420, 0); x.stroke(); }
    x.fillStyle = c.b; x.fillRect(0, H - 26, W, 26);
    const yz = getComputedStyle(document.body).fontFamily || "sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
    const yaz = (t, X, Y, p, en, k = YB) => { x.font = `800 ${p}px ${yz}`; x.strokeStyle = "rgba(60,10,0,.35)"; x.lineWidth = p * .07; x.strokeText(t, X, Y + p * .03, en); x.fillStyle = k; x.fillText(t, X, Y, en); };
    yaz("KAPAK", on, 555, 104, 430); yaz("LİGİ", on, 668, 118, 430); yaz(c.no, on - 150, 400, 96);
    x.save(); x.translate(on + 158, 390); x.fillStyle = c.b; x.beginPath(); x.arc(0, 0, 44, 0, 7); x.fill(); x.fillStyle = c.a2 || c.a; x.beginPath(); x.arc(0, 0, 35, 0, 7); x.fill(); x.fillStyle = c.b; x.font = `800 40px ${yz}`; x.fillText("K", 0, 3); x.restore();
    const S = tuval(1000, H), y = S.getContext("2d"); y.textAlign = "center"; y.textBaseline = "middle"; y.fillStyle = YB; y.font = `800 88px ${yz}`; y.fillText(c.isim, 500, 330, 460); y.font = `800 400px ${yz}`; y.fillText(c.no, 500, 590, 460); x.drawImage(S, 500, 0, 500, H, 0, 0, 500, H); x.drawImage(S, 0, 0, 500, H, W - 500, 0, 500, H);
    // orgu: kucuk petek noktalar
    const o = tuval(12, 10), z = o.getContext("2d"); z.fillStyle = "rgba(0,0,0,.13)"; z.beginPath(); z.ellipse(3, 2.5, 2.2, 1.5, 0, 0, 7); z.ellipse(9, 7.5, 2.2, 1.5, 0, 0, 7); z.fill(); z.fillStyle = "rgba(255,255,255,.08)"; z.fillRect(6, 1, 4, 2); z.fillRect(0, 6, 4, 2); x.fillStyle = x.createPattern(o, "repeat"); x.fillRect(0, 0, W, H);
    // kivrim golgeleri
    const r = rast(9); x.lineCap = "round"; for (let i = 0; i < 26; i++) { const X = W * r(), Y = H * (.62 + .34 * r()), l = 90 + 150 * r(), q = r() < .5; for (let k = 5; k > 0; k--) { x.strokeStyle = q ? "rgba(60,10,0,.022)" : "rgba(255,240,210,.024)"; x.lineWidth = k * 9; x.beginPath(); x.moveTo(X - l, Y + 26); x.quadraticCurveTo(X, Y - 26, X + l, Y + 14); x.stroke(); } }
    return doku(kucult(C, 1024, 512));
  }
  let ortak; // butun karakterlerin paylastigi kumas ve sac dokulari
  function ortakDoku() {
    if (ortak) return ortak; const k = tuval(256, 256), x = k.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 256, 256); x.fillStyle = "rgba(0,0,0,.10)"; for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) { x.beginPath(); x.ellipse(i * 8 + (j % 2) * 4, j * 8 + 4, 1.9, 1.3, 0, 0, 7); x.fill(); }
    const s = tuval(512, 256), y = s.getContext("2d"), r = rast(3); y.fillStyle = "#e6e6e6"; y.fillRect(0, 0, 512, 256); for (let i = 0; i < 170; i++) { const v = 196 + 59 * r(), X = 512 * r(); y.strokeStyle = `rgba(${v},${v},${v},.30)`; y.lineWidth = 3 + 9 * r(); y.beginPath(); y.moveTo(X, -5); y.bezierCurveTo(X + 9 * r(), 80, X - 9 * r(), 170, X + 5, 262); y.stroke(); }
    const t = [k, s].map(q => { const d = doku(q); d.wrapS = d.wrapT = T.RepeatWrapping; return d; }); return ortak = { kumas: t[0], tel: t[1] };
  }
  // kenarlardan vuran sicak projektor isigi ve yumusak ten
  function malzeme(o, kenar, kr = "1., .80, .52", yumusakTen = 0) {
    const m = new T.MeshStandardMaterial(Object.assign({ vertexColors: true, metalness: 0, envMapIntensity: .34 }, o)); m.isik = true;
    m.onBeforeCompile = h => { h.fragmentShader = h.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
 float nv = saturate(dot(normalize(vViewPosition), normal)); float kn = pow(1. - nv, 3.2) * (.15 + .85 * smoothstep(.35, .95, abs(normal.x))) * smoothstep(-.95, .1, normal.y);
 totalEmissiveRadiance += (diffuseColor.rgb * .75 + .25) * vec3(${kr}) * kn * ${kenar.toFixed(2)}${yumusakTen ? ` + diffuseColor.rgb * vec3(1., .34, .16) * (${yumusakTen.toFixed(2)} * (1. - nv * nv))` : ""};`); };
    m.customProgramCacheKey = () => "k" + kenar + kr + yumusakTen; return m;
  }

  /* ---------- sac ---------- */
  // Kabuk sac cizgisinden tepeye uzanir; ilk siralar kivrilip kalin, temiz bir kenar yapar
  function sacKabuk(c, kal, k) {
    const NU = 72, NV = 26, aci = u => { const q = (u - .5) * 2 * PI; return q; };
    return izgara(NU, NV, (u, v) => { const a = aci(u), g = abs(a / D), y0 = c.cizgi(g), f0 = Math.asin(us(sik(y0 / KB, -1, 1), 1 / .88)), j = Math.round(v * NV), t = max(0, (j - 3) / (NV - 3)), f = yum(f0, PI / 2, Math.pow(t, .9)), p = kafaN(c, a, fiY(f)), n = Math.hypot(p[0], p[1] * .8, p[2]) || 1, K = [-.02, .30, .72][j] ?? 1, d = kal(a / D, f / D) * K * (1 - 0 * t) + (j === 0 ? -.012 : 0), sark = j < 3 ? [-.004, -.014, -.010][j] : 0;
      return [p[0] * (1 + d / n), p[1] + p[1] / n * d + sark, p[2] * (1 + d / n)]; }, { alt: true, renk: (u, v) => k(u, v), uv: (u, v) => [u * 5, v * 1.2] });
  }
  // iri tutam: yassi, ucu sivri, ustunde iki uc yumusak oluk
  function tutam(c, ns, en, k1, k2, o = {}) {
    const P = ns.map(([a, f, d]) => { const p = new T.Vector3(...kafaN(c, a * D, fiY(f * D))); return p.add(p.clone().setY(p.y * .85).normalize().multiplyScalar(d)); }), eg = new T.CatmullRomCurve3(P), NV = 14, m = new T.Vector3(0, .02, -.02), E = en.map((e, i) => [i / (en.length - 1), e]);
    return izgara(14, NV, (u, v) => { const p = eg.getPoint(v), d = eg.getTangent(v), dis = p.clone().sub(m); dis.addScaledVector(d, -dis.dot(d)).normalize(); const yan = new T.Vector3().crossVectors(d, dis).normalize(), a = u * 2 * PI, w = max(.0015, ipy(v, E)), ca = cos(a), sa = sin(a), ol = sa > 0 ? 1 - .10 * (1 - abs(ca)) * (.5 + .5 * cos(ca * 9)) : 1;
      return p.addScaledVector(yan, us(ca, .92) * w).addScaledVector(dis, us(sa, .95) * w * (o.duz || .42) * ol + (o.kub || .16) * w * (1 - ca * ca)).toArray(); }, { ust: true, alt: true, renk: (u, v) => kar(k1, k2, yk(o.g0 ?? .35, 1, v)), uv: (u, v) => [u * 1.6, v * .9] });
  }
  const YS = { duz: .20, kub: .05, g0: .85 }, YP = (c, a, f, d) => { const p = new T.Vector3(...kafaN(c, a * D, fiY(f * D))); return p.add(p.clone().setY(p.y * .85).normalize().multiplyScalar(d)); };
  // yan ve arka: kulak ustunden geriye taranan yassi katmanlar
  function yanArka(e, k = 1, on = 0) {
    for (const s of [-1, 1]) { e([[s * (54 + on), 34, .012], [s * 80, 33, .066 * k], [s * 112, 24, .078 * k], [s * 146, 4, .050 * k]], [.05, .150, .150, 0], YS); e([[s * (72 + on), 14, .010], [s * 92, 17, .050 * k], [s * 122, 4, .062 * k], [s * 148, -22, .040 * k]], [.04, .110, .120, 0], YS); e([[s * (46 + on), 46, .02], [s * 72, 52, .095 * k], [s * 108, 48, .108 * k], [s * 146, 30, .070 * k]], [.05, .150, .150, 0], YS); }
    for (const a of [180, 154, 206]) e([[a, 44, .05 * k], [a, 16, .082 * k], [a, -10, .072 * k], [a + 3, -40, .035]], [.10, .165, .14, 0], YS);
  }
  const hazirla = (c, kal) => { const k1 = renk(c.sac), k2 = renk(c.h2), dip = kar(k1, new T.Color(0, 0, 0), .35), l = [sacKabuk(c, kal, (u, v) => kar(dip, k1, yk(.02, .3, v)))]; return { l, k1, k2, dip, e: (n, w, o) => l.push(tutam(c, n, w, k1, k2, o)), bit: duz => { const G = birles(l); if (duz) G.attributes.uv.array.fill(.5); return G; } }; };
  // yuzden sarkan hacimli sakal
  function uzunSakal(c) {
    const k1 = renk(c.sac), k2 = renk(c.h2), koyu = kar(k2, new T.Color(0, 0, 0), .18), l = [], w = c.agiz[0];
    l.push(izgara(72, 26, (u, v) => { const a = (u - .5) * 220 * D, g = abs(a / D), ust = ipy(g, [[0, AY - .050], [18, AY - .040], [30, AY + .015], [42, -.24], [62, -.16], [86, -.02], [110, .0]]), y = yum(ust, -KB, Math.pow(v, 1.15)), p = kafaN(c, a, y), n = Math.hypot(p[0], p[2]) || 1, t = sin(min(1, v / .22) * PI / 2), on = Math.pow(max(0, cos(a * .82)), 1.6), d = (.055 * t - .015 * (1 - t) + .016 * sin(a * 15 + v * 7) * yk(.05, .4, v)) * (g > 100 ? .6 : 1), dz = .10 * on * yk(.1, .9, v);
      return [p[0] * (1 + d / n) * (1 - .1 * v), p[1] - c.sakalH * on * v * v * (1 + .07 * sin(a * 15)), p[2] * (1 + d / n) + dz]; }, { kapali: false, renk: (u, v) => kar(k1, koyu, .5 * (1 + sin((u - .5) * 220 * D * 15 + v * 7 + 2.6)) * yk(.05, .5, v)), uv: (u, v) => [u * 4, v] }));
    for (const s of [-1, 1]) l.push(tutam(c, [[s * .5, -21, .016], [s * 11, -21.5, .034], [s * 23, -26, .034], [s * 34, -37, .055]], [.030, .046, .038, 0], k1, k1, { duz: .55, kub: .1 }));
    return birles(l);
  }
  function aksesuar(c) {
    const l = [], V = (x, y, z) => new T.Vector3(x, y, z), z0 = kafaN(c, xAci(c, GY, GX), GY)[2];
    if (c.gozluk) { const g = c.gozluk, k = renk(g.r), cam = g.cam && renk(g.cam), [rx, ry, us_] = g.b, nk = (s, a, m = 1) => { const x = s * GX + us(cos(a), us_) * rx * m, y = GY + .008 + us(sin(a), us_) * ry * m; return V(x, y, z0 + .072 - (abs(x) - GX) * .42 - max(0, -(y - GY)) * .05); };
      for (const s of [-1, 1]) { l.push(halka(t => nk(s, t * 2 * PI), g.k, k)); if (cam) l.push(izgara(40, 6, (u, v) => { const q = nk(s, u * 2 * PI, 1 - v); q.z += .016 * (1 - (1 - v) ** 2); return q.toArray(); }, { alt: true, renk: (u, v) => kar(cam, renk(g.cam2), sik(.5 + .5 * sin(u * 2 * PI) * (1 - v))) }));
        const o = nk(s, s > 0 ? 0 : PI); l.push(boru([[o.x - s * .01, o.y + .012, o.z], [s * .455, .006, .270], [s * .505, -.010, .080], [s * .500, -.060, -.02]], [g.k, g.k, g.k, g.k * .8], k, { nu: 8, nv: 16, ek: V(0, 1, 0) })); }
      const b = nk(1, PI).x; l.push(boru([[-b, GY + .03, z0 + .096], [0, GY + .046, z0 + .108], [b, GY + .03, z0 + .096]], [g.k, g.k, g.k], k, { nu: 8, nv: 8, ek: V(0, 1, 0) })); }
    if (c.kupe) for (const s of c.kupe) l.push(halka(t => V(s * (KW + .050), -.322 + .034 * cos(t * 2 * PI), -.005 + .034 * sin(t * 2 * PI)), .0085, renk("#f2bd3a"), 24, 8));
    return l;
  }
  const bant = c => { const k = renk(c.bant), b = renk("#ffffff"); return izgara(80, 12, (u, v) => { const a = (u - .5) * 2 * PI, g = abs(a / D), m = ipy(g, [[0, .262], [60, .235], [110, .16], [180, .10]]), t = v * 2 * PI, y = m + us(sin(t), .7) * .046, p = kafaN(c, a, y), n = Math.hypot(p[0], p[2]), d = ipy(g, [[0, .026], [50, .040], [80, .085], [180, .105]]) + us(cos(t), .7) * .016; return [p[0] * (1 + d / n), y, p[2] * (1 + d / n)]; }, { renk: (u, v) => abs(sin(v * 2 * PI)) < .3 ? b : k, uv: (u, v) => [u * 10, v * 2] }); };
  const SAC = {
    yana(c) { // yana taranmis, dolgun
      const { e, bit } = hazirla(c, (a, f) => .045 + .045 * yk(20, 62, f)); yanArka(e, .9); const t = { duz: .30, kub: .07, g0: .5 };
      for (const [i, w] of [[3, .17], [2, .18], [1, .18], [0, .16]]) e([[-50 + i * 4, 40 + i * 12, .008 + i * .012], [-20 + i * 4, 50 + i * 11, .10], [22 + i * 5, 53 + i * 9, .135], [70 + i * 8, 36 + i * 10, .075]], [.05, w, w * .92, 0], t);
      return bit();
    },
    diken(c) { // kisa, daginik
      const { e, bit } = hazirla(c, (a, f) => .045 + .040 * yk(20, 62, f)); yanArka(e, .8); const t = { duz: .40, kub: .10, g0: .35 }, r = rast(77);
      for (const [f, n, a0, o] of [[74, 7, 180, .19], [60, 9, 120, .18]]) for (let i = 0; i < n; i++) { const a = -a0 + 2 * a0 * i / (n - (a0 < 180 ? 1 : 0)), q = 1 + .25 * r(); e([[a, f, .02], [a + 14, f + 5, .10], [a + 34, f + 4, o * .8 * q]], [.10, .135, 0], t); }
      for (let i = 0; i < 7; i++) { const a = -56 + i * 17, q = .9 + .25 * r(); e([[a - 4, 40 - abs(a) * .05, .004], [a, 50, .105 * q], [a + 9, 58, .17 * q], [a + 24, 56, .235 * q]], [.05, .115, .095, 0], t); }
      return bit();
    },
    ibik(c) { // tek sira ibik, yanlar kazili
      const k1 = renk(c.sac), k2 = renk(c.h2), l = []; for (let i = 0; i < 11; i++) { const e = 40 + i * 13.5, b = x => x <= 90 ? [0, x] : [180, 180 - x], h = .36 - .020 * abs(i - 3.5) - (i === 0 ? .07 : 0); l.push(tutam(c, [[...b(e), -.03], [...b(e + 5), h * .45], [...b(e + 15), h * .85], [...b(e + 25), h]], [.085, .088, .055, 0], k1, k2, { duz: 1.35, kub: 0, g0: .3 })); }
      return birles(l);
    },
    orgu(c) { // basa yapisik orguler
      const k = renk(c.sac), k2 = renk(c.h2), l = []; for (let i = 0; i < 12; i++) { const xs = -.88 + i * .16, cc = Math.sqrt(1 - xs * xs), b0 = 44 + abs(xs) ** 2 * 34, P = []; for (let j = 0; j <= 9; j++) { const b = yum(b0, 206, j / 9) * D, x = xs * (1 - .25 * (j / 9) ** 2), q = Math.sqrt(1 - x * x), a = Math.atan2(x, cos(b) * q) / D, f = Math.asin(sin(b) * q) / D; P.push(YP(c, a, f, .012).toArray()); }
        const u = P[9]; P.push([u[0] * .98, u[1] - .09, u[2] - .02], [u[0] * .94, u[1] - .19, u[2] - .03]); const n = 40; l.push(boru(P, Array.from({ length: n + 1 }, (_, j) => (j === 0 || j === n ? .008 : .031 + .012 * abs(sin(j * PI / 3)))), (q, t) => kar(k, k2, abs(sin(t * n * PI / 3)) * .7), { nu: 9, nv: n * 1.5 })); }
      const G = birles(l); G.attributes.uv.array.fill(.5); return G;
    },
    kivir(c) { // iri bukleler
      const { l, k1, k2, bit } = hazirla(c, () => .055), r = rast(13); for (let i = 0; i < 74; i++) { const f = Math.asin(1 - 1.12 * (i + .5) / 74) / D, a = (i * 137.5 + 180) % 360 - 180; if (fiY(f * D) < c.cizgi(abs(a)) + .07) continue; const R = .088 + .018 * r(); l.push(kure([R, R, R], YP(c, a, f, .085 + .02 * r()).toArray(), kar(k1, k2, r() * .8), 11, 8)); }
      for (let i = 0; i < 9; i++) l.push(kure([.074, .068, .066], YP(c, -62 + i * 15.5, 45 - abs(i - 4) * 1.2 + (i % 2) * 3, .075).toArray(), kar(k1, k2, r() * .8), 11, 8)); return bit(1);
    },
    at(c) { // geriye toplanmis at kuyrugu, yanlarda perceme
      const { l, k1, e, bit } = hazirla(c, (a, f) => .045 + .02 * yk(20, 60, f)), t = { duz: .22, kub: .04, g0: .95 };
      for (const s of [-1, 1]) { e([[s * 30, 47, .02], [s * 62, 50, .075], [s * 112, 48, .08], [s * 166, 40, .05]], [.06, .17, .15, 0], t); e([[s * 62, 28, .012], [s * 88, 27, .055], [s * 126, 26, .06], [s * 168, 32, .04]], [.05, .15, .13, 0], t); }
      e([[-14, 41, .006], [16, 47, .085], [46, 36, .085], [69, 4, .045]], [.05, .135, .105, 0], t); e([[-10, 42, .010], [-32, 45, .080], [-55, 32, .075], [-71, 0, .040]], [.05, .120, .095, 0], t); for (const s of [-1, 1]) e([[s * 62, 20, .02], [s * 70, 0, .045], [s * 73, -20, .045], [s * 70, -40, .035]], [.03, .050, .042, 0], t);
      const b = YP(c, 180, 40, .10); l.push(halka(q => new T.Vector3(b.x + .078 * cos(q * 2 * PI), b.y + .066 * sin(q * 2 * PI), b.z - .02 + .045 * sin(q * 2 * PI)), .036, renk(c.toka), 28, 10));
      for (const [x, u, d] of [[0, 0, 0], [-13, -5, .05], [13, 3, .04]]) e([[180, 40, .06], [180 + x * .6, 43, .27 + d], [180 + x, 18, .40 + d], [180 + x, -14, .33 + d], [180 + x * .8, -48 + u, .20 + d]], [.06, .125, .145, .105, 0], { duz: .75, kub: 0, g0: .45 });
      return bit();
    },
    afro(c) { const { bit } = hazirla(c, (a, f) => { const A = a * D, F = f * D; return .10 + .175 * yk(-25, 62, f) + (.013 * sin(A * 17 + 2 * sin(F * 9)) * sin(F * 19 + sin(A * 5)) + .008 * sin(A * 31 + F * 7) * sin(F * 33)) * yk(1.5, 1.2, F); }); return bit(1); },
    topuz(c) { // geriye taranmis, tepede topuz
      const { l, k1, k2, e, bit } = hazirla(c, (a, f) => .042 + .02 * yk(20, 60, f)), t = { duz: .22, kub: .05, g0: .8 };
      for (const a of [-58, -36, -13, 13, 36, 58]) e([[a, 42 - abs(a) * .06, .008], [a * .94, 56, .072], [a * .8, 72, .085], [a * .4, 87, .06]], [.05, .125, .10, .02], t);
      for (const s of [-1, 1]) { e([[s * 64, 24, .012], [s * 88, 34, .062], [s * 118, 50, .075], [s * 150, 70, .06]], [.05, .15, .13, 0], t); e([[s * 84, 8, .02], [s * 112, 12, .055], [s * 138, 30, .065], [s * 162, 56, .05]], [.05, .14, .13, 0], t); } e([[180, -22, .03], [180, 4, .062], [180, 30, .075], [180, 62, .05]], [.08, .17, .15, 0], t);
      const b = YP(c, 180, 74, .135); l.push(kure([.158, .135, .158], b.toArray(), k1, 30, 18, q => { const n = 1 + .05 * sin(Math.atan2(q[2], q[0]) * 5 + q[1] * 22); return [q[0] * n, q[1], q[2] * n]; })); l.push(halka(q => new T.Vector3(b.x + .105 * cos(q * 2 * PI), b.y - .100, b.z + .105 * sin(q * 2 * PI)), .024, kar(k1, new T.Color(0, 0, 0), .5), 28, 8));
      return bit();
    },
    arka(c) { // ortadan ayrik, omza inen
      const { e, bit } = hazirla(c, (a, f) => .050 + .03 * yk(20, 60, f)), t = { duz: .26, kub: .06, g0: .62 };
      for (const a of [180, 152, 208, 126, 234]) e([[a, 62, -.02], [a, 34, .085], [a, 0, .100], [a, -34, .088], [a + (a > 180 ? 5 : a < 180 ? -5 : 0), -66, .13]], [.05, .15, .165, .13, 0], t);
      for (const s of [-1, 1]) { e([[s * 70, 34, .03], [s * 94, 26, .085], [s * 116, 0, .095], [s * 126, -38, .10]], [.06, .15, .12, 0], t); e([[s * 6, 74, .05], [s * 50, 66, .12], [s * 92, 44, .125], [s * 122, 8, .09]], [.08, .18, .16, 0], t); e([[s * 2, 54, .035], [s * 32, 60, .125], [s * 66, 44, .135], [s * 98, 12, .085]], [.06, .17, .15, 0], t); e([[s * 2, 42, .010], [s * 24, 48, .105], [s * 50, 37, .120], [s * 76, 6, .070]], [.045, .135, .115, 0], t); }
      return bit();
    },
    alev(c) {
      const k1 = renk(c.sac), k2 = renk(c.h2), dip = kar(k1, new T.Color(0, 0, 0), .35), l = [];
      l.push(sacKabuk(c, (a, f) => .050 + .055 * yk(20, 62, f) + .012 * yk(150, 60, abs(a)) , (u, v) => kar(dip, k1, yk(.02, .3, v))));
      const e = (n, w, o) => l.push(tutam(c, n, w, k1, k2, o)), y = YS; yanArka(e);
      // tepe: one dogru kabarip yana savrulan iri, yassi parcalar
      const t = { duz: .34, kub: .10, g0: .40 };
      e([[170, 50, .05], [160, 66, .13], [112, 80, .19], [66, 72, .24]], [.10, .19, .15, 0], t);
      e([[-116, 52, .05], [-108, 68, .13], [-60, 82, .21], [36, 80, .31]], [.09, .19, .16, 0], t);
      e([[-62, 44, .02], [-58, 57, .12], [-34, 71, .21], [16, 80, .32]], [.06, .17, .15, 0], t);
      e([[-34, 40, .004], [-34, 53, .115], [-14, 66, .21], [26, 74, .33]], [.055, .165, .15, 0], t);
      e([[-6, 39, .002], [-4, 51, .120], [14, 62, .21], [44, 66, .33]], [.055, .165, .145, 0], t);
      e([[22, 39, .002], [25, 50, .110], [40, 58, .18], [62, 57, .28]], [.055, .150, .125, 0], t);
      e([[45, 41, .008], [51, 48, .092], [64, 51, .14], [84, 46, .215]], [.05, .125, .105, 0], t);
      return birles(l);
    }
  };
  const cz = l => a => ipy(a, l), yanC = [[78, .0], [85, -.045], [93, .03], [106, .02], [122, -.13], [150, -.31], [180, -.33]];
  const cizgiler = { std: cz([[0, .335], [30, .345], [48, .315], [60, .235], [70, .10], ...yanC]), kis: cz([[0, .325], [20, .338], [36, .372], [47, .335], [55, .255], [61, .235], [67, .155], [74, .06], [84, -.055], [93, .03], [106, .02], [122, -.13], [150, -.29], [180, -.30]]), acik: cz([[0, .345], [24, .365], [42, .355], [56, .27], [68, .13], ...yanC]), uzun: cz([[0, .345], [30, .350], [48, .315], [60, .235], [70, .10], [78, .0], [85, -.045], [93, .03], [104, .0], [116, -.20], [140, -.38], [180, -.42]]) };
  const KAS = { sert: [[0, .036], [.2, .060], [.45, .098], [.65, .114], [.85, .098], [1, .062]], neseli: [[0, .120], [.2, .140], [.45, .154], [.65, .147], [.85, .112], [1, .070]], sakin: [[0, .096], [.2, .108], [.45, .116], [.65, .111], [.85, .088], [1, .054]], tatli: [[0, .086], [.2, .108], [.45, .130], [.65, .132], [.85, .106], [1, .066]], havali: [[0, .052], [.2, .082], [.45, .122], [.65, .134], [.85, .112], [1, .070]] };

  /* ---------- tarifler ---------- */
  const K = {
    alev: { no: "9", ten: "#eeb088", a: "#ff7a1a", a2: "#d8330f", b: "#ffffff", s: "#fbfbfb", so: "#ff7a1a", k: "#1fa7c9", desen: "kusak", sacT: "alev", sac: "#9c3c17", h2: "#e58a35", kas: "#5e1d0a", goz: "#6e3d17", w: 1, boy: 1.0, cene: 1.0, sakal: .17, sakalR: "#7a4a2a",
      agiz: [.165, .036, .046, .017], kasK: .046, kasH: .014, kasCiz: KAS.havali, cizgi: cizgiler.std, kolbandi: "#ffffff" },
    buz: { no: "1", ten: "#e8b592", a: "#6fd3de", a2: "#17506e", b: "#ffffff", s: "#17506e", so: "#6fd3de", k: "#ff5a36", desen: "omuz", sacT: "yana", sac: "#d5dadb", h2: "#b4bfc3", kas: "#a9b2b5", goz: "#4b7f96", w: 1.12, boy: .97, cene: 1.03, burun: 1.18, kirisik: 1,
      agiz: [.135, .0, -.016, 0], kasK: .060, kasCiz: KAS.sert, cizgi: cizgiler.acik, sakalH: .20, eldiven: "#ff5a36" },
    lastik: { no: "12", ten: "#b87547", koyu: 1, a: "#f0476a", a2: "#1f7a4a", b: "#ffffff", s: "#1f7a4a", so: "#f0476a", k: "#ffd52e", desen: "kademe", sacT: "kivir", sac: "#2a1812", h2: "#55331f", kas: "#22120c", goz: "#5d3a1c", w: .88, boy: 1.22, cene: .95,
      agiz: [.172, .062, .066, 0], kasK: .038, kasCiz: KAS.neseli, cizgi: cizgiler.std, bant: "#1f9a5a", eldiven: "#ffd52e" },
    kaya: { no: "4", ten: "#74452b", koyu: 1, a: "#5a281d", a2: "#e8322a", b: "#ffd9a0", s: "#241210", so: "#ffd9a0", k: "#e8322a", desen: "bant", sacT: "orgu", kazi: .85, sac: "#17100d", h2: "#33231b", kas: "#120a07", goz: "#4a2a17", w: 1.42, boy: .95, cene: 1.09, burun: 1.22,
      agiz: [.150, .0, -.020, 0], dudak: "#7d4636", kasK: .054, kasCiz: KAS.sert, cizgi: cizgiler.kis, sakalB: "tam" },
    tosun: { no: "5", ten: "#e2a47a", a: "#b3122f", a2: "#8f0c24", b: "#ffffff", s: "#fbfbfb", so: "#b3122f", k: "#2a1a20", desen: "capraz", sacT: "ibik", kazi: .42, sac: "#5a2114", h2: "#a83a1f", kas: "#3d140b", goz: "#6b6a35", w: 1.36, boy: .92, cene: 1.10, burun: 1.15, sakal: .42, sakalR: "#4a2a1c",
      agiz: [.160, .030, .006, .014], kasK: .058, kasCiz: KAS.sert, cizgi: cizgiler.kis, kupe: [1] },
    fisek: { no: "7", ten: "#f0c09c", a: "#ffd52e", a2: "#1d9b57", b: "#ffffff", yazi: "#173a5e", s: "#1d9b57", so: "#ffffff", k: "#ff5a36", desen: "omuz", sacT: "diken", sac: "#c08a35", h2: "#eec873", kas: "#80551f", goz: "#4f7d50", w: .88, boy: .95, cene: .94, burun: .85, gozB: 1.08, cil: 1,
      agiz: [.185, .066, .074, 0], kasK: .036, kasCiz: KAS.neseli, cizgi: cizgiler.std },
    roket: { no: "11", ten: "#96592f", koyu: 1, a: "#7ac52a", a2: "#5fa31b", b: "#ffffff", s: "#fbfbfb", so: "#7ac52a", k: "#7a3cff", desen: "cizgi", sacT: "yok", kazi: .66, sac: "#1c120e", h2: "#1c120e", kas: "#170d09", goz: "#5a3318", w: .96, boy: 1.05, cene: 1.0,
      agiz: [.175, .048, .062, .008], kasK: .034, kasCiz: KAS.neseli, cizgi: cizgiler.kis, sakal: .30, sakalR: "#1c120e", kolbandi: "#7a3cff" },
    ruzgar: { no: "17", ten: "#eab38d", a: "#3f5be8", a2: "#8fc6ff", b: "#ffffff", s: "#1f2a80", so: "#ffffff", k: "#ff4fa0", desen: "yan", sacT: "at", sac: "#33201c", h2: "#4a5be0", kas: "#33201c", goz: "#4a6fa3", w: .82, boy: 1.07, bel: .10, cene: .90, burun: .75, gozB: 1.16, kirpik: 1, toka: "#ff4fa0",
      agiz: [.140, .024, .042, .010], dudak: "#d9686c", kasK: .032, kasH: .010, kasCiz: KAS.tatli, cizgi: cizgiler.std },
    profesor: { no: "8", ten: "#6f4229", koyu: 1, a: "#7b3fc4", b: "#e6d2ff", s: "#3c1c68", so: "#e6d2ff", k: "#7ce0a3", desen: "ince", sacT: "afro", sac: "#1f1512", h2: "#1f1512", kas: "#120a08", goz: "#4f2d18", w: .96, boy: 1.0, cene: .97, burun: 1.08,
      agiz: [.165, .040, .060, 0], kasK: .036, kasCiz: KAS.sakin, cizgi: cizgiler.std, sakalB: "kisa", gozluk: { r: "#f1c04a", k: .0105, b: [.140, .118, 1] } },
    usta: { no: "10", ten: "#dfa077", a: "#ff9d73", a2: "#7c3326", b: "#fff3e6", s: "#7c3326", so: "#ff9d73", k: "#fff3e6", desen: "yaka", sacT: "topuz", sac: "#4a2a1b", h2: "#6b3f28", kas: "#2f170d", goz: "#7a4a22", w: 1.04, boy: 1.0, cene: 1.02, burun: 1.08,
      agiz: [.140, .0, .030, .008], kasK: .044, kasCiz: KAS.sakin, cizgi: cizgiler.acik, sakalB: "tam", kupe: [-1] },
    kobra: { no: "99", ten: "#b0703f", koyu: 1, a: "#d81e5b", a2: "#2a1022", b: "#ffffff", s: "#2a1022", so: "#d81e5b", k: "#ffd52e", desen: "cizgi", sacT: "arka", sac: "#1c1216", h2: "#d81e5b", kas: "#140a0c", goz: "#6b8a2a", w: .96, boy: 1.08, cene: .98, burun: 1.02,
      agiz: [.155, .028, .040, .020], kasK: .044, kasH: .012, kasCiz: KAS.havali, cizgi: cizgiler.uzun, sakalB: "kisa", gozluk: { r: "#17131a", k: .016, b: [.150, .098, .72], cam: "#1a1420", cam2: "#7a2a55" } }
  };

  /* ---------- birlestir ---------- */
  // mac formalari: b = senin takimin (pembe), o = rakip (mavi)
  const TAKIM = { b: { a: "#ff2f72", a2: "#ffffff", b: "#ffffff", s: "#ffffff", so: "#ff2f72", yazi: "#ffffff", desen: "takim" }, o: { a: "#1668e0", a2: "#0c2f78", b: "#ffffff", s: "#0c2f78", so: "#1668e0", yazi: "#ffffff", desen: "cizgi" } }, yuzler = {};
  function yap(id, takim) {
    const c = { ...K[id], ...TAKIM[takim] }; c.isim = (g.Kurallar && Kurallar.K[id] ? Kurallar.K[id].ad : id).toLocaleUpperCase("tr"); const kok = new T.Group(); kok.name = id; const L = c.boy, w = c.w, ten = renk(c.ten), A = renk(c.a), A2 = renk(c.a2), B = renk(c.b), S = renk(c.s), SO = renk(c.so), KR = renk(c.k), EL = renk(c.eldiven || "#ffffff"), siyah = renk("#1b1412"), d = ortakDoku();
    const mTen = malzeme({ roughness: .56 }, 1.15, "1., .80, .52", .022), mKumas = malzeme({ roughness: .82, map: d.kumas }, .60), mSac = malzeme({ roughness: .86, map: d.tel, envMapIntensity: .20 }, .62, "1., .86, .64"), mPlastik = malzeme({ roughness: .30 }, .5);
    const dugum = (ad, ebeveyn, p = [0, 0, 0]) => { const o = new T.Group(); o.name = id + "_" + ad; o.position.set(...p); ebeveyn.add(o); return o; }, koy = (o, l, m) => { const q = new T.Mesh(l.length > 1 ? birles(l) : l[0], m); q.name = ""; o.add(q); return q; };
    const tenK = (t, kz = 0) => kar(ten, renk("#c8482a"), kz).multiplyScalar(t);
    const kalca = dugum("hips", kok, [0, .13 + .52 * L, 0]);
    // govde: tiknaz, gobekte dolgun; forma eteginin kenari ice kivrilir
    const go = dugum("torso", kalca), EN = [[-.085, .262], [.02, .278], [.14, .284], [.27, .280], [.36, .272], [.425, .246], [.470, .196], [.503, .143], [.522, .116]], NV = 40;
    const govN = (a, y) => { const r = ipy(y, EN) * (.45 + .55 * w) * (1 - (c.bel || 0) * gs(0, y, 0, .13, 1, .13)), s = sin(a), k = cos(a), dr = k > 0 ? .80 : .74, kv = .010 * sin(a * 3 + y * 26) * yk(.16, -.04, y) + .007 * sin(a * 5 - y * 40) * yk(.10, -.08, y); return [(r + kv * r / .27) * us(s, .84), y, (r + kv) * dr * us(k, .84) + (k > 0 ? .022 * gs(0, y, 0, .10, 1, .14) : 0)]; };
    const mForma = malzeme({ roughness: .80, map: formaBoya(c) }, .60); mForma.userData.tek = 1;
    koy(go, [izgara(44, NV + 3, (u, v) => { const j = Math.round(v * (NV + 3)), a = (u - .5) * 2 * PI; if (j <= NV) return govN(a, .522 - .607 * Math.pow(j / NV, 1.5)); const p = govN(a, -.085), q = [.985, .93, .70][j - NV - 1]; return [p[0] * q, p[1] + [-.007, -.002, .03][j - NV - 1], p[2] * q]; }, { renk: (u, v) => v > (NV + 1.5) / (NV + 3) ? new T.Color(.25, .2, .2) : new T.Color(1, 1, 1), uv: (u, v, p) => [u, sik((p[1] + .085) / .607, .002, 1)] })], mForma);
    koy(go, [izgara(36, 10, (u, v) => { const a = u * 2 * PI, t = v * 2 * PI, R = .112 + .018 * cos(t); return [R * sin(a) * (.5 + .5 * w), .520 + .020 * sin(t) + .012 * -cos(a), R * .86 * cos(a)]; }, { renk: () => B, uv: (u, v) => [u * 4, v] }), kure([.225 * (.4 + .6 * w), .150, .150], [0, -.045, 0], S, 24, 12)], mKumas);
    koy(go, [boru([[0, .43, 0], [0, .58, .004], [0, .74, .01]], [.088, .080, .088], tenK(.80, .12), { nu: 18, nv: 5 })], mTen);
    // bacaklar: bol sort, yan serit
    for (const [ad, q] of [["L", 1], ["R", -1]]) {
      const b = dugum("leg" + ad, kalca, [q * .122 * (.4 + .6 * w), -.05, 0]), yan = u => q > 0 ? min(u, 1 - u) : abs(u - .5);
      koy(b, [boru([[0, .06, 0], [q * .010, -.06 * L, .004], [q * .018, -.185 * L, .004]], [[.108, .120], [.142, .150], [.158, .166]], (u, t) => t > .93 ? A : yan(u) < .055 ? A : yan(u) < .075 ? kar(S, A, .3) : S, { nu: 40, nv: 14, kivir: 1, ic: S.clone().multiplyScalar(.22), kat: (a, t) => .022 * t * sin(a * 4 + 1) })], mKumas);
      koy(b, [boru([[q * .012, -.05, 0], [q * .012, -.17 * L, .008], [0, -.275 * L, .002]], [[.112, .118], [.104, .108], [.066, .068]], (u, t) => tenK(yum(.80, 1, yk(.55, .85, t)), .05), { nu: 22 })], mTen);
      const s = dugum("shin" + ad, b, [0, -.27 * L, 0]);
      koy(s, [kure([.093, .098, .098], [0, 0, .004], (u, v, p) => tenK(1, .16 * yk(.02, .09, p[2]))), boru([[0, .0, 0], [0, -.03 * L, 0], [0, -.075 * L, -.004]], [.080, .088, .092], tenK(1), { nu: 20, nv: 5 })], mTen);
      const zb = -.25 * L - .010;
      koy(s, [boru([[0, -.052 * L, -.002], [0, -.105 * L, -.012], [0, -.175 * L, -.008], [0, -.25 * L, 0]], [.103, .112, .094, .078], (u, t) => t < .13 ? B : t > .19 && t < .27 ? B : SO, { nu: 22, nv: 16, yuvar: .06 })], mKumas);
      // krampon: iri burun, beyaz taban, bagcik
      const ay = ([x, y, z]) => [x * (1 + .16 * yk(-.05, .16, z)) , max(y, -.050) * (1 - .34 * yk(-.02, .19, z) + .16 * yk(-.02, -.12, z)), z]; const kr = [kure([.096, .104, .188], [0, zb, .056], (u, v, p) => p[2] < -.085 ? kar(KR, siyah, .55) : KR, 26, 18, ay)], bz = renk("#ffffff");
      kr.push(izgara(32, 6, (u, v) => { const a = u * 2 * PI, h = [0, .012, .026, .030, .020][Math.round(v * 6)] ?? .020, R = [.2, .92, 1, 1.02, .97, .8, .6][Math.round(v * 6)]; return [.092 * R * us(sin(a), .85) * (1 + .12 * cos(a)), zb - .070 + (Math.round(v * 6) < 2 ? 0 : h), .056 + .186 * R * us(cos(a), .92)]; }, { renk: () => bz }));
      for (const [X, Z] of [[-.05, .18], [.05, .18], [-.06, .09], [.06, .09], [-.045, -.07], [.045, -.07]]) kr.push(kure([.016, .022, .016], [X, zb - .078, Z], siyah, 8, 6));
      for (let i = 0; i < 4; i++) { const z = .062 + i * .030, y = zb + .096 - i * .0165; kr.push(boru([[-.036, y - .006, z], [0, y + .004, z + .003], [.036, y - .006, z]], [.0085, .010, .0085], bz, { nu: 8, nv: 6 })); }
      for (const e of [-1, 1]) for (const k of [0, 1]) kr.push(boru([[e * .092, zb + .030, .010 + k * .042], [e * .101, zb - .002, .040 + k * .042], [e * .104, zb - .034, .062 + k * .042]], [.006, .010, .006], bz, { nu: 8, nv: 6 }));
      koy(s, kr, mPlastik);
    }
    // kollar
    for (const [ad, q] of [["L", 1], ["R", -1]]) {
      const o = dugum("arm" + ad, kalca, [q * .222 * (.45 + .55 * w), .425, 0]); o.scale.setScalar(.82 + .18 * w);
      koy(o, [boru([[-q * .062, .040, 0], [q * .012, -.012, 0], [q * .046, -.090, 0], [q * .058, -.158, 0]], [[.074, .078], [.112, .112], [.122, .122], [.127, .125]], (u, t) => t > .90 ? B : A, { nu: 28, nv: 16, kivir: 1, yuvar: .30, ic: A.clone().multiplyScalar(.55), kat: (a, t) => .014 * t * sin(a * 3 + 2) })], mKumas);
      koy(o, [boru([[q * .030, -.08, 0], [q * .052, -.17, .002], [q * .062, -.25, 0]], [.096, .094, .066], (u, t) => tenK(yum(.76, 1, yk(.45, .75, t)), .05), { nu: 20, nv: 8 }), kure([.070, .070, .070], [q * .062, -.25, 0], tenK(1, .10), 16, 10)], mTen);
      const f = dugum("fore" + ad, o, [q * .062, -.25, 0]), g_ = .1, hz = -.250;
      // on kol ve yumruk tek yuzey: parmaklar bukuk, basparmak ustte
      const par = [-.066, -.022, .022, .064].map((z, i) => { const u = [1, 1.06, 1.02, .88][i]; return [[.012, hz - .060, z], [.004, hz - .112 * u, z], [-.058, hz - .122 * u, z * .96], [-.088, hz - .070, z * .92]]; });
      const sdf = (X, y, z) => { X *= q; let e = kaps(X, y, z, [0, .01, 0], [.004, -.085, .004], .083, .092); e = ksm(e, kaps(X, y, z, [.004, -.085, .004], [.004, -.20, .004], .092, .066), .05); const pm = (Math.hypot((X - .004) / .062, (y - hz + .010) / .080, z / .094) - 1) * .062; e = ksm(e, pm, .045);
        let pr = 9; for (const [a, b, m, n] of par) { const k = ksm(ksm(kaps(X, y, z, a, b, .031, .032), kaps(X, y, z, b, m, .032, .031), .012), kaps(X, y, z, m, n, .031, .027), .012); pr = ksm(pr, k, .008); } e = ksm(e, pr, .022);
        const bp = ksm(kaps(X, y, z, [-.010, hz + .030, .080], [-.066, hz - .012, .096], .035, .034), kaps(X, y, z, [-.066, hz - .012, .096], [-.110, hz - .056, .060], .034, .026), .014); return ksm(e, bp, .016) - (c.eldiven ? .012 * yk(-.17, -.20, y) : 0); };
      koy(f, [yuzey(sdf, [-.165, -.435, -.145], [.165, .11, .165], .0165, (X, y, z) => c.eldiven && y < -.165 ? (y < -.318 && y > -.338 ? B : EL) : tenK(1, .13 * yk(-.32, -.38, y) + .05 * yk(-.2, -.3, y)))], mTen);
      if (c.eldiven) koy(f, [boru([[.004, -.130, .004], [.004, -.150, .004], [.004, -.190, .004]], [.094, .098, .086], B, { nu: 22, nv: 6, yuvar: .2, kivir: 1 })], mKumas);
      if (c.kolbandi && q > 0) koy(f, [boru([[.004, -.150, .004], [.004, -.168, .004], [.004, -.196, .004]], [.083, .088, .080], renk(c.kolbandi), { nu: 22, nv: 6, yuvar: .2, kivir: 1 })], mKumas);
    }
    // kafa
    const bo = dugum("neck", kalca, [0, .612, 0]); bo.scale.setScalar(1.05); const ka = dugum("head", bo, [0, .490, 0]);
    koy(ka, [kafa(c)], malzeme({ roughness: .52, map: yuzler[id] = yuzler[id] || yuzBoya(c) }, 1.15, "1., .80, .52", .022)); koy(ka, [kulak(1, ten, c), kulak(-1, ten, c)], mTen); const sac = SAC[c.sacT] && SAC[c.sacT](c); if (sac) koy(ka, [sac], mSac); if (c.sakalH) koy(ka, [uzunSakal(c)], mSac);
    const ek = aksesuar(c); if (ek.length) koy(ka, ek, mPlastik); if (c.bant) koy(ka, [bant(c)], mKumas);
    kok.traverse(o => { if (o.isMesh) o.castShadow = true; }); return kok;
  }
  // futbol topu: 12 besgen, 20 altigen; desen piksel piksel hesaplanir
  function top() {
    const R = .17, W = 512, H = 256, C = tuval(W, H), x = C.getContext("2d"), I = x.createImageData(W, H), f = (1 + Math.sqrt(5)) / 2, k5 = [], k6 = [], B = (l, a, b, c) => { const n = Math.hypot(a, b, c); l.push([a / n, b / n, c / n]); };
    for (const s of [-1, 1]) for (const t of [-1, 1]) { B(k5, 0, s, t * f); B(k5, s, t * f, 0); B(k5, t * f, 0, s); B(k6, 0, s / f, t * f); B(k6, s / f, t * f, 0); B(k6, t * f, 0, s / f); for (const u of [-1, 1]) B(k6, s, t, u); }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = i / W * 2 * PI, t = j / H * PI, X = sin(t) * cos(a), Y = cos(t), Z = sin(t) * sin(a); let m1 = -9, m2 = -9, b5 = false; const bak = (n, r, k) => { const q = (n[0] * X + n[1] * Y + n[2] * Z) * r; if (q > m1) { m2 = m1; m1 = q; b5 = k; } else if (q > m2) m2 = q; }; for (const n of k5) bak(n, 1 / .9393, true); for (const n of k6) bak(n, 1 / .9149, false);
      const e = yk(.0, .018, m1 - m2), v = b5 ? 26 : yum(112, 250, e), o = (j * W + i) * 4; I.data[o] = v; I.data[o + 1] = b5 ? 32 : v; I.data[o + 2] = b5 ? 44 : v; I.data[o + 3] = 255; }
    x.putImageData(I, 0, 0); const o = new T.Mesh(kure([R, R, R], [0, 0, 0], new T.Color(1, 1, 1), 40, 26), malzeme({ roughness: .38, map: doku(C) }, .4)); o.geometry.attributes.uv.array.forEach((q, i, l) => { if (i % 2) l[i] = 1 - q; }); o.name = "top"; o.castShadow = true; return o;
  }
  g.Karakterler = { yap, top, K };
})(window);
