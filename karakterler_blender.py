# Kapak Ligi: 11 karakteri ortak govdeden uretir. Blender icinde calisir.
import random, bpy, bmesh, math, os, json, base64, tempfile
import numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector, Matrix
OUT = globals().get("OUT")
SC = "Kapak Ligi"
if SC in bpy.data.scenes:
    old = bpy.data.scenes[SC]
    for o in list(old.objects): bpy.data.objects.remove(o, do_unlink=True)
    scene = old
else:
    scene = bpy.data.scenes.new(SC)
bpy.context.window.scene = scene
MATS = {}
def mat(hexv, rough=.55, metal=0):
    k = f"kl_{hexv}_{rough}_{metal}"
    if k in MATS: return MATS[k]
    m = bpy.data.materials.get(k) or bpy.data.materials.new(k)
    m.use_nodes = True
    n = next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
    c = [int(hexv[i:i+2], 16)/255 for i in (0, 2, 4)]
    c = [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c]
    n.inputs["Base Color"].default_value = (*c, 1)
    n.inputs["Roughness"].default_value = rough
    n.inputs["Metallic"].default_value = metal
    m.diffuse_color = (*c, 1)
    MATS[k] = m
    return m

class Part:
    """Bir dugum: birden cok sekil, birden cok malzeme."""
    def __init__(s, name, parent, loc=(0, 0, 0)):
        s.v, s.f, s.m, s.mats, s.uv = [], [], [], [], []
        s.name, s.parent, s.loc = name, parent, loc
    def add(s, vs, fs, m, uv=None):
        if m not in s.mats: s.mats.append(m)
        b = len(s.v); s.v += [tuple(v) for v in vs]
        for k, f in enumerate(fs): s.f.append([i+b for i in f]); s.m.append(s.mats.index(m)); s.uv += uv[k] if uv else [(0, 0)]*len(f)
    def ell(s, c, r, m, seg=20, rings=12, rot=None, fn=None):
        seg, rings = max(6, round(seg*.74)), max(5, round(rings*.74)); vs, fs = [], []
        for i in range(rings+1):
            t = math.pi*i/rings
            for j in range(seg):
                a = 2*math.pi*j/seg
                p = Vector((math.sin(t)*math.cos(a)*r[0], math.sin(t)*math.sin(a)*r[1], math.cos(t)*r[2]))
                if fn: p = Vector(fn(p))
                if rot: p = rot @ p
                vs.append(p+Vector(c))
        for i in range(rings):
            for j in range(seg):
                a, b = i*seg+j, i*seg+(j+1) % seg
                fs.append((a, a+seg, b+seg, b))
        s.add(vs, fs, m)
    def tube(s, pts, rad, m, seg=12, flat=1, cap=True, uc=1):
        """Noktalardan gecen, yaricapi degisen, uclari yuvarlak boru."""
        P = [Vector(p) for p in pts]; n = (4 if seg == 17 else 2)*(len(P)-1) if len(P) > 2 else 2; seg = max(6, round(seg*.8))
        def cr(a, i, u):
            g = lambda k: a[max(0, min(len(a)-1, k))]
            p0, p1, p2, p3 = g(i-1), g(i), g(i+1), g(i+2)
            return .5*((2*p1)+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3)
        C, R = [], []
        for k in range(n+1):
            x = k/n*(len(P)-1); i = min(int(x), len(P)-2); u = x-i
            C.append(cr(P, i, u)); R.append(max(.002, rad[i]*(1-u)+rad[i+1]*u))
        d0, d1 = (C[1]-C[0]).normalized(), (C[-1]-C[-2]).normalized()
        if cap:
            A = [(C[0]-d0*R[0]*uc*math.cos(q), R[0]*math.sin(q)) for q in (.02, .5, 1)]
            B = [(C[-1]+d1*R[-1]*uc*math.cos(q), R[-1]*math.sin(q)) for q in (1, .5, .02)]
            C = [a for a, _ in A]+C+[b for b, _ in B]; R = [a for _, a in A]+R+[b for _, b in B]
        up = Vector((0, 1, 0)) if abs(d0.y) < .9 else Vector((1, 0, 0))
        vs, fs = [], []
        for k, c in enumerate(C):
            t = (C[min(k+1, len(C)-1)]-C[max(k-1, 0)]).normalized()
            x = up.cross(t).normalized(); y = t.cross(x); up = y
            for j in range(seg):
                a = 2*math.pi*j/seg
                vs.append(c+x*math.cos(a)*R[k]+y*math.sin(a)*R[k]*flat)
        for k in range(len(C)-1):
            for j in range(seg):
                a, b = k*seg+j, k*seg+(j+1) % seg
                fs.append((a, b, b+seg, a+seg))
        s.add(vs, fs, m)
    def lathe(s, prof, m, sx=1, sy=1, seg=28, c=(0, 0, 0), ms=None):
        vs, fs = [], []
        for z, r in prof:
            for j in range(seg):
                a = 2*math.pi*j/seg
                vs.append((c[0]+math.cos(a)*r*sx, c[1]+math.sin(a)*r*sy, c[2]+z))
        for i in range(len(prof)-1):
            fr = [(i*seg+j, i*seg+(j+1) % seg, (i+1)*seg+(j+1) % seg, (i+1)*seg+j) for j in range(seg)]
            if ms: s.add([vs[k] for f in fr for k in f], [(4*q, 4*q+1, 4*q+2, 4*q+3) for q in range(seg)], ms[i])
            else: fs += fr
        if not ms: s.add(vs, fs, m)
    def build(s):
        if not s.f:
            o = bpy.data.objects.new(s.name, None); o.empty_display_size = .05
        else:
            me = bpy.data.meshes.new(s.name); me.from_pydata(s.v, [], s.f)
            for m in s.mats: me.materials.append(m)
            me.polygons.foreach_set("material_index", s.m)
            ul = me.uv_layers.new(name="UV"); ul.data.foreach_set("uv", [c for q in s.uv for c in q])
            bm = bmesh.new(); bm.from_mesh(me)
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0004)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bm.to_mesh(me); bm.free()
            me.polygons.foreach_set("use_smooth", [True]*len(me.polygons))
            o = bpy.data.objects.new(s.name, me)
        o.location = s.loc; scene.collection.objects.link(o)
        if s.parent: o.parent = s.parent
        return o

def number(txt, name, parent, size, z, sx, sy, r, back, m):
    cu = bpy.data.curves.new(name, "FONT"); cu.body = txt; cu.size = size
    cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.offset = .012; cu.resolution_u = 3
    t = bpy.data.objects.new(name+"t", cu); scene.collection.objects.link(t)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(t, do_unlink=True)
    bm = bmesh.new(); bm.from_mesh(me)
    for _ in range(2):
        bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > .05], cuts=1)
        bmesh.ops.triangulate(bm, faces=bm.faces)
    sg = 1 if back else -1
    for v in bm.verts:
        x, zz = v.co.x*(-sg), v.co.y+z
        rr = r(zz)
        v.co = (x, sg*(sy*math.sqrt(max(rr*rr-(x/sx)**2, .001))+.008), zz)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.normal_update()
        if f.normal.y*sg < 0: f.normal_flip()
    bm.to_mesh(me); bm.free()
    me.materials.clear(); me.materials.append(m)
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); o.parent = parent

# ---------- KAFA: gercekci hatli, iri karikatur kafa ----------
def ip(z, t): return float(np.interp(z, [a for a, _ in t], [b for _, b in t]))
G = lambda x, z, cx, cz, sx, sz: math.exp(-((x-cx)/sx)**2-((z-cz)/sz)**2)
ZG, XG, ZA = -.050, .192, -.318          # goz yuksekligi, goz arasi, agiz yuksekligi

def agiz(x, c):
    """Agiz acikligi ve dudak egrileri: ust, alt, ust dudak ustu, alt dudak alti"""
    w, ac, kv, sk = c["agiz"]; ac = ac*.95; u = np.clip(x/w, -1, 1); e = np.sqrt(np.maximum(0, 1-u*u))
    zt = ZA+kv*u*u+sk*u; zb = zt-ac*e**1.2
    return zt, zb, zt+.024*e**.8*(1-.28*np.exp(-(u/.16)**2)), zb-.030*e**.8

def nokta(d, c):
    x, y, z = d; r = math.hypot(x, y); rr = r**(.74 if z > 0 else .60) if r > 0 else 0; ux, uy = (x/r, y/r) if r > 1e-6 else (0, 0)
    q_ = (abs(ux)**2.3+abs(uy)**2.3)**(-1/2.3) if r > 1e-6 else 1; q_ = 1+(q_-1)*(1 if uy < 0 else .4); ux, uy = ux*q_, uy*q_   # one dogru duz yuz
    Z = z*(.53 if z > 0 else .55); cn = c.get("cene", 1)
    wx = ip(Z, [(-.55,.68*cn),(-.48,.775*cn),(-.40,.85*cn),(-.30,.92*(.4+.6*cn)),(-.19,.955),(-.05,1),(.14,1.035),(.30,1.05),(.53,1)])
    wy = ip(Z, [(-.55,.70),(-.40,.84),(-.22,.93),(0,.98),(.2,1.02),(.53,1)])
    X, Y = .455*wx*ux*rr, .46*wy*uy*rr
    if Y > 0: Y *= 1.02+.06*max(0, z); 
    if Y > 0 and Z < -.1: Y *= 1-.75*(-.1-Z)          # ense
    m = max(0, min(1, (-uy-.12)/.4)); m = m*m*(3-2*m)
    if m > 0:
        a = abs(X); f = 0
        f += .022*G(a, Z, .17, .060, .15, .050)                        # kas kemeri
        f -= .030*G(a, Z, XG, ZG, .10, .055)                          # goz cukuru
        f += .017*G(a, Z, XG, ZG-.004, .06, .034)                      # goz kuresi
        f += .030*G(a, Z, .235, -.185, .13, .085)                      # elmacik
        f -= .010*G(a, Z, .27, -.34, .08, .06)                         # yanak cukuru
        n = c.get("burun", 1); f += .046*n*G(X, Z, 0, -.170, .052, .044)+.010*n*G(X, Z, 0, -.09, .030, .07)   # yalniz yumusak bir burun ucu
        f += .024*G(X, Z, 0, ZA+.005, .15, .08)
        w = c["agiz"][0]
        if a < w*1.12:
            zt, zb, zu, zl = (float(q) for q in agiz(X, c))
            f += .011*G(0, Z, 0, (zt+zu)/2, 1, .017)+.015*G(0, Z, 0, (zb+zl)/2, 1, .019)
            if zb < Z < zt: f -= .012
        f -= .014*G(X, Z, 0, ZA-.075-c["agiz"][1], .08, .018)
        f += .040*cn*G(X, Z, 0, -.465, .12, .055)                      # cene ucu
        Y -= f*m
    return Vector((X, Y, Z))

def yon(az, el):  # az: 0 on, + karakterin soluna (+x); el: yukari
    a, e = math.radians(az), math.radians(el); return (math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e))

SEG, RNG = 64, 48
def izgara(seg=SEG, rng=RNG, on=.42):
    ds = []
    for i in range(rng+1):
        t = i/rng; t = t+.045*math.sin(2*math.pi*t)*-1*.6; th = math.pi*t
        for j in range(seg):
            a = 2*math.pi*j/seg; a = a-on*math.sin(a)      # one dogru siklas
            ds.append((math.sin(th)*math.sin(a), -math.sin(th)*math.cos(a), math.cos(th)))
    fs = [(i*seg+j, (i+1)*seg+j, (i+1)*seg+(j+1) % seg, i*seg+(j+1) % seg) for i in range(rng) for j in range(seg)]
    return ds, fs
UVK = 1.24
def kafaUV(vs, fs):
    out = []
    for f in fs:
        arka = sum(vs[i][1] for i in f)/4 > .02
        out.append([((2/3+(vs[i][0]/UVK+.5)/3) if arka else (vs[i][0]/UVK+.5)*2/3, vs[i][2]/UVK+.5) for i in f])
    return out

# ---------- YUZ BOYASI ----------
rgb = lambda h: np.array([int(h[i:i+2], 16)/255 for i in (0, 2, 4)])
def S(v, e): t = np.clip(v/e+.5, 0, 1); return t*t*(3-2*t)
rs = np.random.default_rng(7)
def gurultu(h, w, k):
    g = rs.random((h//k+3, w//k+3)); y, x = np.linspace(0, h/k, h), np.linspace(0, w/k, w); yi, xi = y.astype(int), x.astype(int); fy, fx = (y-yi)[:, None], (x-xi)[None]
    fy, fx = fy*fy*(3-2*fy), fx*fx*(3-2*fx); a, b = g[yi][:, xi], g[yi][:, xi+1]; c, d = g[yi+1][:, xi], g[yi+1][:, xi+1]
    return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy
CIZGI = []
def sacSiniri(c, X, Z):
    """Her piksel icin sac cizgisinin yuksekligi"""
    zs = np.linspace(-.50, .52, 90); az = np.linspace(0, 86, 60); T_ = np.zeros((90, 256)); xs = np.linspace(0, UVK/2, 256)
    for i, zz in enumerate(zs):
        d = zz/(.53 if zz > 0 else .55); q = math.sqrt(max(0, 1-d*d)); px = []; cz = []
        for a in az: p = nokta((q*math.sin(math.radians(a)), -q*math.cos(math.radians(a)), d), c); px.append(p.x); cz.append(CIZGI[0](a, p, a))
        px = np.maximum.accumulate(px); T_[i] = np.interp(xs, px, cz)
    fi = np.clip((Z-zs[0])/(zs[-1]-zs[0])*89, 0, 88.999); fj = np.clip(np.abs(X)/(UVK/2)*255, 0, 254.999); i, j = fi.astype(int), fj.astype(int); u, v = fi-i, fj-j
    return (T_[i, j]*(1-u)+T_[i+1, j]*u)*(1-v)+(T_[i, j+1]*(1-u)+T_[i+1, j+1]*u)*v
def yuzBoya(c):
    H = 1024; ax = (np.arange(H)+.5)/H*UVK-UVK/2; X, Z = np.meshgrid(ax, ax); A = np.abs(X); SG = np.sign(X)
    ten = rgb(c["ten"]); koyu = ten*np.array([.74, .56, .47]); kil = rgb(c["sac"]); kasr = rgb(c.get("kas", c["sac"]))
    im = np.ones((H, H, 3))*ten
    def kat(m, r, g=1): im[:] = im*(1-(m*g)[..., None])+np.asarray(r)*(m*g)[..., None]
    g2 = lambda cx, cz, sx, sz: np.exp(-((A-cx)/sx)**2-((Z-cz)/sz)**2)
    kat(g2(.25, -.19, .12, .085), ten*np.array([1.06, .82, .70]), .42); kat(g2(0, -.165, .05, .035), ten*np.array([1.05, .84, .75]), .35); kat(g2(0, .27, .24, .13), np.minimum(1, ten*1.09), .5)
    kat(g2(XG, ZG+.012, .115, .06), koyu, .5); kat(g2(0, -.212, .040, .011), koyu, .40); kat(g2(.018, -.203, .009, .004), koyu*.6, .45)
    kat(S(-.50-Z+.1*A, .16), koyu, .10); kat(S(A-.38, .22)*S(.25-Z, .3), koyu, .12)
    kat(np.exp(-((A-.050)/.016)**2-((Z+.170)/.034)**2), koyu, .30); kat(g2(0, -.150, .018, .020), np.minimum(1, ten*1.2), .55)
    ince = gurultu(H, H, 3); orta = gurultu(H, H, 9); im *= (1+.035*(orta-.5))[..., None]
    # sakal golgesi / sakal
    sk = c.get("sakal", 0)
    if sk:
        zt, zb, zu, zl = agiz(X, c); w = c["agiz"][0]
        cizgi = -.215+.46*np.maximum(0, A-.19)+.02*(gurultu(H, H, 24)-.5)
        m = S(cizgi-Z, .06 if sk < 1 else .028)
        biy = S(.028-np.abs(Z-(ZA+.068-.25*A**1.3*2)), .02)*S(.17-A, .03); m = np.maximum(m*S(np.sqrt((X/(w*1.12))**2+((Z-ZA)/.085)**2)-1, .22), biy*(0 if c.get("biyiksiz") else 1))
        kat(m, kil*.8+ten*.2 if sk < 1 else kil*.85, (sk*(.62+.6*ince) if sk < 1 else .93).clip(0, 1) if sk < 1 else .95)
    # kaslar
    ic, ds, kal = {"havali": (.060, .148, .043), "sert": (.046, .158, .047), "neseli": (.098, .138, .036), "sakin": (.080, .130, .039)}[c["mood"]]
    kal *= c.get("kasK", 1); q = np.clip((A-.058)/.268, 0, 1); kalk = np.where(X > 0, .022, 0) if c["mood"] == "havali" else 0
    kz = ZG+.005+ic+(ds-ic)*q**.8+.022*np.sin(np.pi*np.minimum(1, q**1.35*1.02))-.030*q**4+kalk; th = kal*(1-.80*q**1.6)*np.minimum(1, .72+q*4)
    tel = .0028*(np.sin((A*1.0+Z*.8)*640+orta*6)*.5)
    kat(S(th+tel-np.abs(Z-kz), .007)*S(A-.056, .010)*S(.330-A, .012), kasr*(.72 if kasr.mean() < .75 else .9), .96)
    # gozler
    ea = .100*c.get("gozB", 1); hu = {"havali": .038, "sert": .035, "neseli": .042, "sakin": .038}[c["mood"]]*c.get("gozB", 1); hl = .027
    u = (A-XG)/ea; uu = np.clip(np.abs(u), 0, 1); yt = .015*u*(1.6 if c["mood"] == "sert" else 1)
    zust = ZG+yt+hu*(1-uu**2.6)-.006*(u < 0)*uu; zalt = ZG+yt-hl*(1-uu**2.0)
    if c["mood"] == "neseli": zalt = zalt+.008*(1-uu**2)
    ac = S(zust-Z, .006)*S(Z-zalt, .006)*S(1-np.abs(u), .03)
    kat(S(.0065-np.abs(Z-(zust+.018-.004*uu)), .008)*S(1.02-np.abs(u), .15), koyu*.8, .7)     # kapak kivrimi
    kat(S(.006-np.abs(Z-(zalt-.013)), .012)*S(.85-np.abs(u), .4), koyu, .35)
    kat(ac, np.array([.955, .94, .925])); kat(ac*S(Z-(zust-.022), .03), np.array([.50, .44, .44]), .55); kat(ac*S(np.abs(u)-.74, .3), np.array([.86, .62, .58]), .5)
    bk = c.get("bakis", 0.); ix = X-SG*XG-bk; iz = Z-(ZG+.007); r = np.sqrt(ix**2+iz**2); R = .040*c.get("gozB", 1); gz = rgb(c["goz"])
    kat(ac*S(R-r, .005), gz*.42); kat(ac*S(R*.87-r, .008), gz*(1+.3*np.clip(-iz/R, -1, 1))[..., None] if False else gz); kat(ac*S(R*.8-r, .02)*S(-iz-.002, .03), np.minimum(1, gz*1.6), .6)
    kat(ac*S(R*.5-r, .005), np.array([.03, .02, .02])); kat(ac*S(R*1.1-r, .01)*S(iz-.013, .02), np.array([.04, .025, .02]), .55)
    kat(ac*S(.0105-np.sqrt((ix-.013)**2+(iz-.014)**2), .004), np.ones(3)); kat(ac*S(.005-np.sqrt((ix+.014)**2+(iz+.013)**2), .004), np.ones(3), .6)
    kir = .0085 if not c.get("kirpik") else .013
    kat(S(kir*(.55+.6*np.clip(u+.4, 0, 1.4))-np.abs(Z-zust), .005)*S(1.05-np.abs(u), .06), np.array([.08, .045, .035]))
    if c.get("kirpik"):
        for k in range(3): t = (A-XG-ea*(.72+.16*k))-(Z-ZG-.02)*.75; kat(S(.0045-np.abs(t), .004)*S(Z-(ZG+.022-.008*k), .006)*S(ZG+.062-.01*k-Z, .01), np.array([.08, .045, .035]))
    kat(S(.0028-np.abs(Z-zalt), .004)*S(.95-np.abs(u), .3), koyu*.55, .65)
    # agiz
    w, aa, kv, skw = c["agiz"]; zt, zb, zu, zl = agiz(X, c); ic_ = S(w-A, .008); dud = ten*np.array([.90, .70, .62]) if ten.mean() > .45 else ten*np.array([1.06, .80, .76]); dud = np.array(rgb(c["ruj"])) if c.get("ruj") else dud
    kat(S(zu-Z, .009)*S(Z-zt, .005)*ic_, dud*.88, .92); kat(S(zb-Z, .005)*S(Z-zl, .011)*ic_, dud, .92); kat(np.exp(-((Z-(zb*.45+zl*.55))/.007)**2-(X/(w*.5))**2), np.minimum(1, dud*1.45), .5)
    kat(np.exp(-((Z-(zl-.014))/.012)**2-(X/(w*.6))**2), koyu, .45)
    if aa > .012:
        m = S(zt-Z, .005)*S(Z-zb, .005)*ic_; kat(m, np.array([.26, .06, .07])); dz = zt-(zt-zb)*(.92 if aa < .05 else .52)
        kat(m*S(Z-dz, .006)*S(w*.93-A, .02), np.array([.97, .955, .93])); kat(m*S(.0012-np.abs(((A+.012) % .026)-.013), .0025)*S(Z-dz, .006), np.array([.74, .69, .67]), .45); kat(m*S(Z-(zt-.012), .016), np.array([.45, .3, .3]), .5)
        if aa >= .05: kat(m*S(.02-np.abs(Z-(zb+.01)), .02)*S(w*.6-A, .06), np.array([.78, .32, .34]), .8)
    else: kat(S(.0048-np.abs(Z-zt), .005)*S(w*1.04-A, .02), koyu*.35, .95)
    kat(np.exp(-((A-w*1.05)/.012)**2-((Z-(ZA+kv+SG*skw))/.014)**2), koyu*.7, .6)
    if c.get("cil"): kat(S(gurultu(H, H, 7)-.80, .08)*np.exp(-((A-.15)/.12)**2-((Z+.1)/.05)**2), ten*np.array([.78, .55, .42]), .8)
    if c.get("cizgi"): 
        for q_ in (.21, .255): kat(np.exp(-((Z-q_-.0-.02*np.cos(X*9))/.006)**2)*S(.24-A, .1), koyu, .5)
        kat(np.exp(-((A-.275)/.03)**2)*(np.exp(-((Z-.02)/.005)**2)+np.exp(-((Z+.012)/.005)**2)), koyu, .4)
    if CIZGI:
        cz = sacSiniri(c, X, Z); tl = .010*(gurultu(H, H, 6)-.5)+.012*(gurultu(H, H, 22)-.5)
        kat(S(Z-cz+.045, .07), koyu, .38); kat(S(Z-cz+.022+tl, .012), kil*.86, 1)
    # kazinmis / dipten sac
    arka = np.ones((H, 512, 3))*ten; ab = np.linspace(-UVK/2, UVK/2, 512); XB, ZB = np.meshgrid(ab, ax); 
    if c.get("kazi"):
        n1 = gurultu(H, H, 3); on = .335-.55*np.maximum(0, A-.20)**.9*1.0-.02*np.cos(X*14); yan = S(A-.33, .16)*S(Z-.03, .16)
        kat(np.maximum(S(Z-on, .035), yan), kil*.8+ten*.2, c["kazi"]*1.0); mb = S(ZB+.24, .07); arka = arka*(1-(mb*c["kazi"])[..., None])+(kil*.8+ten*.2)*(mb*c["kazi"])[..., None]
    return np.clip(np.concatenate([im, arka], 1), 0, 1)
def formaBoya(c):
    H = 512; ax = (np.arange(H)+.5)/H*2-1; X, Z = np.meshgrid(ax, ax); a, b = rgb(c["a"]), rgb(c["b"]); im = np.ones((H, H, 3))*a; d = c["desen"]; k2 = rgb(c.get("a2", c["b"]))
    m = {"duz": 0*X, "cizgi": S(np.sin(X*17)-.1, .25), "kusak": S(.17-np.abs(Z*.75-X-.05), .02), "bant": S(.15-np.abs(Z-.02), .02), "yaka": S(Z-(.42+np.abs(X)*.7), .02), "omuz": S(Z-.52, .02), "capraz": S(np.sin((X+Z)*15), .3)*.5, "yan": S(np.abs(X)-.60, .03), "kademe": np.clip((.1-Z)*.9, 0, 1), "ince": S(np.sin(X*34)-.86, .15)}[d]
    im = im*(1-m[..., None])+k2*m[..., None]; f = gurultu(H, H, 90); im *= (1+.10*(np.sin((Z*7+X*3*np.sign(X)+f*9))*.5)*S(-Z+.25, .9)+.05*(np.indices((H, H)).sum(0) % 4 < 2)-.025)[..., None]
    im *= (1-.12*S(-Z-.72, .35))[..., None]
    for q in (.70, .755): im = im*(1-(S(.012-np.abs(X-.42-(Z-.5)*0), .01)*0)[..., None])
    cr = np.sqrt(((X-.36)/.9)**2+(Z-.38)**2); r_ = S(.085-cr, .01)[..., None]; im = im*(1-r_)+b*r_; r_ = S(.066-cr, .01)[..., None]; im = im*(1-r_)+rgb("ff5a36")*r_; r_ = S(.03-cr, .01)[..., None]; im = im*(1-r_)+r_
    return np.clip(im, 0, 1)
import struct
def kucult(d):
    n = struct.unpack("<I", d[12:16])[0]; j = json.loads(d[20:20+n]); B_ = d[28+n:]; tur = {}
    for m in j["meshes"]:
        for p in m["primitives"]:
            for k, i in p["attributes"].items(): tur[i] = k
    out = bytearray(); bv = []; NC = {"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}; DT = {5126:"<f4",5125:"<u4",5123:"<u2",5121:"u1"}
    for i, a in enumerate(j["accessors"]):
        v = j["bufferViews"][a["bufferView"]]; o = v.get("byteOffset", 0)+a.get("byteOffset", 0); c_ = NC[a["type"]]; x = np.frombuffer(B_, DT[a["componentType"]], a["count"]*c_, o).reshape(-1, c_); st = None
        if tur.get(i) == "NORMAL": x = np.concatenate([np.round(np.clip(x, -1, 1)*127), np.zeros((len(x), 1))], 1).astype("i1"); a.update(componentType=5120, normalized=True); st = 4
        elif tur.get(i) == "POSITION": x = (np.round(x*4096)/4096).astype("<f4")
        elif tur.get(i, "").startswith("TEXCOORD"): x = np.round(np.clip(x, 0, 1)*65535).astype("<u2"); a.update(componentType=5123, normalized=True); st = 4
        while len(out) % 4: out.append(0)
        w = {"buffer":0,"byteOffset":len(out),"byteLength":x.nbytes}
        if st: w["byteStride"] = st
        if "target" in v: w["target"] = v["target"]
        a["bufferView"] = len(bv); a.pop("byteOffset", None); a.pop("min", None) if st else 0; a.pop("max", None) if st else 0; bv.append(w); out += x.tobytes()
    while len(out) % 4: out.append(0)
    j["bufferViews"] = bv; j["buffers"] = [{"byteLength":len(out)}]
    for q in ("extensionsUsed","extensionsRequired"): j[q] = j.get(q, [])+["KHR_mesh_quantization"]
    t = json.dumps(j, separators=(",",":")).encode(); t += b" "*(-len(t) % 4)
    return struct.pack("<III", 0x46546C67, 2, 28+len(t)+len(out))+struct.pack("<II", len(t), 0x4E4F534A)+t+struct.pack("<II", len(out), 0x004E4942)+bytes(out)
RESIM = {}
def dokuMat(ad, a, rough):
    h, w = a.shape[:2]; img = bpy.data.images.get(ad)
    if img: bpy.data.images.remove(img)
    img = bpy.data.images.new(ad, w, h); px = np.ones((h, w, 4), np.float32); px[..., :3] = a; img.pixels.foreach_set(px.ravel()); img.update(); img.pack()
    f = os.path.join(tempfile.gettempdir(), ad+".jpg"); st = scene.render.image_settings; st.file_format = "JPEG"; st.quality = 88; st.color_mode = "RGB"
    yed = scene.view_settings.view_transform; scene.view_settings.view_transform = "Standard"; img.save_render(f, scene=scene); scene.view_settings.view_transform = yed
    RESIM[ad] = "data:image/jpeg;base64,"+base64.b64encode(open(f, "rb").read()).decode(); os.remove(f)
    m = bpy.data.materials.get(ad) or bpy.data.materials.new(ad); m.use_nodes = True; nt = m.node_tree; b = next(x for x in nt.nodes if x.type == "BSDF_PRINCIPLED"); b.inputs["Roughness"].default_value = rough
    t = next((x for x in nt.nodes if x.type == "TEX_IMAGE"), None) or nt.nodes.new("ShaderNodeTexImage"); t.image = img; nt.links.new(t.outputs["Color"], b.inputs["Base Color"]); return m

# ---------- SAC ----------
def sac(h, c, H, H2):
    st = c["stil"]
    def pt(az, el, k): return nokta(yon(az, el), c)*(1+k)
    def kabuk(cizgi, kal, tel=0, frek=30, m=H, kabarik=0, tara=0, gir=.94, sr=.05, faz=None):
        """Sac kabugu: tel derinliginde oluklarla iri tutamlara bolunur. faz(p,d) tutamlarin akis yonu"""
        if not CIZGI: CIZGI.append(cizgi)
        ds, fs = izgara(88, 52, .15); vs, on = [], []
        for d in ds:
            p = nokta(d, c); az = math.degrees(math.atan2(d[0], -d[1])); cz = cizgi(abs(az), p, az); e = max(0, min(1, (p.z-cz)/sr+.5)); e = e*e*(3-2*e)
            ph = faz(p, d) if faz else frek*(math.atan2(p.x, p.z+.12) if tara == 0 else math.atan2(p.x, -p.y) if tara == 1 else p.x*5+p.z*2)
            w = max(0, min(1, (p.z-cz)/.10)); g = 1+tel*(2.1*abs(math.cos(ph/2))**.55-1.25)*(.35+.65*w)+.22*tel*math.sin(ph*.5+1)
            k0 = kal(az, p) if callable(kal) else kal; k = k0*g+kabarik*(math.sin(d[0]*23+1)*math.sin(d[1]*21)*math.sin(d[2]*22+2))
            vs.append(p*(gir+(1+k-gir)*e)); on.append(e > .002)
        h.add(vs, [f for f in fs if any(on[q] for q in f)], m)
    def tutam(P, r, m=H, duz=.5, bas=.016): h.tube(P, [min(r[0], bas)]+list(r[1:]), m, 17, duz)
    def tara_(n, bas, bit, yuk, kal, tohum=1, en=.84, yan=0, parla=0):
        R_ = random.Random(tohum)
        for i in range(n):
            xs = -en+2*en*i/(n-1)+R_.uniform(-.02, .02); cc = math.sqrt(1-xs*xs); b = bas-5+abs(xs)**2*36+R_.uniform(-1.5, 1.5); e = bit-R_.uniform(0, 22); P = []
            for k in range(6):
                f = math.radians(b+(e-b)*(0, .07, .28, .52, .76, 1)[k]); x_ = max(-.93, min(.93, xs+yan*math.sin(math.pi*k/5))); c2 = math.sqrt(1-x_*x_); hh = (.05, .62, 1, .85, .65, .35)[k]*yuk*(1-.55*xs*xs)*R_.uniform(.85, 1.15)
                P.append(nokta((x_, -math.cos(f)*c2, math.sin(f)*c2), c)*(1+hh))
            tutam(P, [.014, kal*.86, kal*1.1, kal*1.05, kal*.9, .008], H2 if parla and i % parla == 1 else H, .55)
    std = lambda on=.335, sakak=.03, ense=-.30: (lambda a, p, az: ip(a, [(0,on-.012),(22,on),(40,on-.02),(56,on-.11),(68,sakak+.04),(78,sakak-.10),(86,sakak-.17),(96,-.02),(118,-.14),(150,ense),(180,ense)]))
    don = lambda q, a, b: a+(b-a)*max(0, min(1, q))
    if st == "alev":          # one dogru kabarip yana savrulan gur sac
        kabuk(std(), lambda az, p: .11+.20*max(0, p.z)*(1 if abs(az) < 100 else .6), .46, faz=lambda p, d: p.x*22+p.z*7)
        R_ = random.Random(4)
        for sira_, (e0, n_, b_) in enumerate(((50, 5, .22), (66, 5, .27), (84, 3, .28))):
            for i in range(n_):
                az = -56+112*i/(n_-1)-(8 if sira_ == 1 else 0); y = 1-(abs(az)/120)**2; j = R_.uniform(.9, 1.15); yn = 18+10*sira_
                tutam([pt(az-6, e0-6, .06), pt(az, e0+3, b_*.85*j), pt(az+yn*.7, e0+9, b_*(.85+.55*y)*j), pt(az+yn*1.6, e0+8, b_*(1.0+.95*y)*j)], [.08,.110,.080,.006], H2 if (i+sira_) % 3 == 1 else H, .72, .08)
    if st == "diken":         # kisa, dagink sari
        kabuk(std(), lambda az, p: .09+.05*max(0, p.z), .40, faz=lambda p, d: p.x*24+p.y*13)
        for i in range(17):
            t = math.acos(1-.62*(i+.5)/17); az = (i*137.5+180) % 360-180; el = 90-math.degrees(t); q = 1 if az > 0 else -1
            if abs(az) < 62 and el < 44: continue
            tutam([pt(az, el, .02), pt(az+q*9, el+3, .19), pt(az+q*22, el, .33)], [.11,.10,.010], H2 if i % 4 == 0 else H, .6)
        for i in range(6):
            az = -50+i*20; tutam([pt(az-4, 44-abs(az)*.12, .05), pt(az, 50, .17), pt(az+10, 56, .27), pt(az+24, 55, .38)], [.07,.10,.075,.006], H2 if i % 3 == 1 else H, .7, .07)
    if st == "fade": kabuk(lambda a, p, az: ip(a, [(0,.330),(40,.322),(60,.27),(90,.22),(180,.16)]), lambda az, p: .010+.060*max(0, min(1, (p.z-.22)/.18)), .06, 60, kabarik=.010, sr=.04)
    if st == "ibik":
        for i in range(9):
            e = 44+i*15; az, el = (0, e) if e <= 90 else (180, 180-e); l = .40-.026*abs(i-3)
            tutam([pt(az, el, -.03), pt(az, el+3, l*.62), pt(az, el, l)+Vector((0,.07,.02))], [.10,.105,.008], H2 if i % 3 == 1 else H, .8, .10)
    if st == "at":
        kabuk(std(.34, .06), .065, .55, faz=lambda p, d: math.atan2(p.x, .62-p.z if p.y > 0 else .75)*30)
        b = pt(180, 38, .12); h.ell(b, (.085,.07,.085), mat("ff4fa0", .5))
        for i in range(5):
            a = i/5*math.tau; o = Vector((math.cos(a)*.06, math.sin(a)*.045, 0)); tutam([b+o*.4, b+Vector((0,.20,.09))+o*1.5, b+Vector((.02,.31,-.20))+o*1.6, b+Vector((-.02+.03*(i % 2),.22,-.58-.05*(i % 3)))+o*.5], [.06,.105,.095,.008], H2 if i % 3 == 0 else H, .7)
        for q in (1,-1): tutam([pt(q*46, 34, .02), pt(q*62, 18, .08), pt(q*70, -8, .07), pt(q*66, -26, .05)], [.03,.050,.040,.006])
        tutam([pt(-22, 38, .0), pt(4, 40, .09), pt(34, 32, .10), pt(56, 14, .07)], [.03,.060,.046,.006], H2)
    if st == "afro": kabuk(std(.325, .05, -.24), lambda az, p: .22+.20*max(0, p.z+.1), 0, kabarik=.060, sr=.09)
    if st == "kivir":
        kabuk(std(.32), .10, 0, kabarik=.05)
        for i in range(38):
            t = math.acos(1-.86*(i+.5)/38); az = (i*137.5+180) % 360-180; el = 90-math.degrees(t)
            if abs(az) < 60 and el < 42: continue
            h.ell(pt(az, el, .12), (.092,.092,.078), H2 if i % 6 == 0 else H, 14, 10)
        for i in range(6): h.ell(pt(-50+i*20, 41+(i % 2)*3, .11), (.080,.070,.068), H, 14, 10)
    if st == "topuz":         # geriye toplanmis, tepede topuz
        kabuk(std(.34, .05), .085, .60, faz=lambda p, d: math.atan2(p.x, .30-p.y*.2)*17 if p.y < .1 else math.atan2(p.x, .62-p.z)*20)
        b = Vector((0,.10,.71)); h.ell(b, (.17,.17,.135), H, 22, 14)
        for i in range(5): a = i/5*math.tau; tutam([b+Vector((math.cos(a)*.15,math.sin(a)*.15,-.08)), b+Vector((math.cos(a+.7)*.155,math.sin(a+.7)*.155,.03)), b+Vector((math.cos(a+1.7)*.05,math.sin(a+1.7)*.05,.14))], [.04,.070,.025], H2 if i % 2 else H, .7)
        for q in (1,-1): tutam([pt(q*62, 24, .02), pt(q*72, 6, .06), pt(q*72, -14, .05)], [.03,.036,.005])
    if st == "arka":          # ortadan ayrik, geriye taranmis uzun sac
        kabuk(std(.345, .06, -.40), lambda az, p: .09+.09*max(0, p.z), .50, faz=lambda p, d: abs(p.x)*27+p.y*7)
        for q in (1,-1):
            tutam([pt(q*4, 41, .02), pt(q*24, 45, .13), pt(q*52, 34, .15), pt(q*78, 10, .11)], [.03,.105,.095,.012], H, .6)
            tutam([pt(q*10, 56, .06), pt(q*48, 56, .15), pt(q*84, 34, .15), pt(q*112, 4, .10)], [.05,.105,.100,.012], H, .6); tutam([pt(q*16, 44, .11), pt(q*36, 48, .235), pt(q*62, 36, .245), pt(q*84, 14, .19)], [.02,.030,.030,.006], H2, .6)
            tutam([pt(q*96, 14, .06), pt(q*118, -8, .14), pt(q*134, -34, .15), pt(q*140, -56, .22)], [.05,.095,.080,.010], H, .6)
        for i in range(3): tutam([pt(160+i*20, 0, .08), pt(160+i*20, -28, .15), pt(160+i*20, -58, .24)], [.09,.10,.012], H, .6)
    if st == "yana":          # yana taranmis kir sac
        kabuk(std(.34, .04), lambda az, p: .08+.09*max(0, p.z), .50, faz=lambda p, d: p.z*20-p.x*9+p.y*10)
        for k in range(4): tutam([pt(-44+k*9, 36+k*8, .0), pt(-14+k*8, 47+k*7, .15), pt(26+k*5, 46+k*7, .18), pt(62+k*4, 26+k*9, .12)], [.04,.105,.095,.012], H2 if k == 1 else H, .6)
    if st == "orgu":          # basa yapisik orguler
        for i in range(13):
            xs = -.84+i*.14; cc = math.sqrt(1-xs*xs); b0 = 40+abs(xs)**2*40; P = []
            for k in range(13):
                f = math.radians(b0+(205-b0)*k/12); P.append(nokta((xs*(1-.25*(k/12)**2), -math.cos(f)*cc, math.sin(f)*cc), c)*1.02)
            h.tube(P, [.012]+[.036+.013*(k % 2) for k in range(11)]+[.012], H, 7)
    if c.get("sakalK"):       # hacimli sakal
        ds, fs = izgara(56, 40); vs = []; w = c["agiz"][0]; uz = c["sakalK"]
        for d in ds:
            p = nokta(d, c); a = abs(p.x); e = max(0, min(1, (-.205+.75*max(0, a-.24)-p.z)/.05+.5))*max(0, min(1, (.10-p.y)/.08))
            ag = math.sqrt((p.x/(w*1.12))**2+((p.z-ZA+.012+c["agiz"][1]*.5)/(.062+c["agiz"][1]*.5))**2); e *= max(0, min(1, (ag-1)/.22+.35)) if p.y < 0 else 1
            tl = 1+.16*math.sin(p.x*62+p.z*9); al = max(0, -p.z-.30)
            q = p*(.965+(.035+.075*tl)*e); q.z -= uz*al*e*(1.2-abs(p.x)*1.4)*tl; vs.append(q)
        h.add(vs, fs, H)
        for q in (1,-1):
            P = [Vector((q*x, h.yuz(q*x, z).y-o, z)) for x, z, o in ((.0,-.232,.022),(.06,-.242,.036),(.125,-.265,.034),(.165,-.32,.022))]; h.tube(P, [.022,.036,.03,.010], H, 10, .8)

C = [
 dict(id="buz", no="1", w=1.12, leg=.97, ten="eab892", a="6fd3de", b="ffffff", s="17506e", so="6fd3de", k="ff5a36", desen="omuz", a2="17506e", stil="yana", sac="e9eef0", h2="cfdadd", kas="d5dcde", goz="4b7f96", mood="sert", agiz=(.115,.0,-.012,0), sakal=1, sakalK=.55, cizgi=1, cene=1.05, burun=1.25, kasK=1.25, eldiven=1),
 dict(id="lastik", no="12", w=.86, leg=1.26, ten="b87547", a="f0476a", b="ffffff", s="1f7a4a", so="f0476a", k="ffd52e", desen="kademe", a2="1f7a4a", stil="kivir", sac="2a1812", h2="4a2c1c", goz="5d3a1c", mood="neseli", agiz=(.135,.06,.045,0), cene=.9, bant="1f9a5a", eldiven=1),
 dict(id="kaya", no="4", w=1.42, leg=.95, ten="74452b", a="4d2219", b="ffd9a0", s="241210", so="ffd9a0", k="e8322a", desen="bant", stil="orgu", kazi=.75, sac="17100d", h2="17100d", goz="4a2a17", mood="sert", agiz=(.125,.0,-.018,0), sakal=1, sakalK=.12, cene=1.2, burun=1.3, kasK=1.3),
 dict(id="tosun", no="5", w=1.36, leg=.92, ten="e6a87c", a="b3122f", b="ffffff", s="ffffff", so="b3122f", k="2a1a20", desen="capraz", a2="7d0a20", stil="ibik", sac="6b2416", h2="a83a1f", goz="6b6a35", mood="sert", agiz=(.13,.03,.004,.012), sakal=.55, cene=1.22, burun=1.2, kazi=.42, kasK=1.2, halka=1),
 dict(id="fisek", no="7", num="173a5e", w=.88, leg=.95, ten="f2c19c", a="ffd52e", b="1d9b57", s="1d9b57", so="ffffff", k="ff5a36", desen="kusak", stil="diken", sac="d9a441", h2="f2cd72", kas="9c6b28", goz="4f7d50", mood="neseli", agiz=(.15,.065,.05,0), cene=.86, burun=.8, cil=1, gozB=1.08),
 dict(id="roket", no="11", w=.94, leg=1.06, ten="96592f", a="7ac52a", b="ffffff", s="ffffff", so="7ac52a", k="7a3cff", desen="cizgi", a2="4f9414", stil="fade", sac="1c120e", h2="1c120e", goz="5a3318", mood="neseli", agiz=(.14,.045,.042,.006), cene=.98, kazi=.7),
 dict(id="ruzgar", no="17", w=.84, leg=1.1, ten="e8b089", a="3f5be8", b="ffffff", s="1f2a80", so="ffffff", k="ff4fa0", desen="yan", a2="8fc6ff", stil="at", sac="2b1a18", h2="3f4ed0", goz="4a6fa3", mood="havali", agiz=(.115,.022,.028,.008), cene=.78, burun=.72, kasK=.8, kirpik=1, gozB=1.12, ruj="d0626a"),
 dict(id="profesor", no="8", w=.96, leg=1.0, ten="6b3f26", a="7b3fc4", b="e6d2ff", s="3c1c68", so="e6d2ff", k="7ce0a3", desen="ince", stil="afro", sac="1d1210", h2="1d1210", goz="4f2d18", mood="sakin", agiz=(.135,.04,.04,0), sakal=.35, cene=.95, burun=1.1, numara=1),
 dict(id="usta", no="10", w=1.04, leg=1.0, ten="dfa077", a="ff9d73", b="fff3e6", s="7c3326", so="ff9d73", k="fff3e6", desen="yaka", a2="7c3326", stil="topuz", sac="4a2718", h2="6e3d24", goz="7a4a22", mood="sakin", agiz=(.115,.0,.022,.006), sakal=.5, cene=1.02, burun=1.15, biyik=1),
 dict(id="alev", no="9", w=1.0, leg=1.03, ten="f0b48a", a="ff7a1a", b="ffffff", s="ffffff", so="ff7a1a", k="1fa7c9", desen="kusak", a2="d8330f", stil="alev", sac="c23c10", h2="ee7a22", kas="8a2c0e", goz="8a5520", mood="havali", agiz=(.13,.036,.03,.014), sakal=.22, cene=1.0, kolbandi=1),
 dict(id="kobra", no="99", num="ffffff", w=.96, leg=1.1, ten="b0703f", a="d81e5b", b="2a1022", s="2a1022", so="d81e5b", k="ffd52e", desen="cizgi", a2="2a1022", stil="arka", sac="140d10", h2="d81e5b", goz="6b8a2a", mood="havali", agiz=(.125,.026,.026,.016), sakal=.5, cene=.96, burun=1.05, siyahgozluk=1),
]

def make(c, x):
    root = Part(c["id"], None, (x, 0, 0)).build(); L, W = c["leg"], c["w"]; n = lambda s: f'{c["id"]}_{s}'
    skin = mat(c["ten"], .48); A = mat(c["a"], .7); B = mat(c["b"], .7); Sh = mat(c["s"], .72); SO = mat(c["so"], .8); K = mat(c["k"], .28); white = mat("ffffff", .4); dark = mat("24140f", .5)
    F = dokuMat("forma_"+c["id"], formaBoya(c), .7); zh = .13+.52*L
    hips = Part(n("hips"), root, (0, 0, zh)).build()
    # ---- govde: V hatli, kumas kivrimli
    t = Part(n("torso"), hips); M, N = 40, 22; WS = .55+.45*W
    prof = [(-.10,.254),(-.04,.246),(.06,.222),(.18,.218),(.3,.226),(.38,.228),(.44,.212),(.485,.168),(.52,.11),(.545,.080)]
    rad = lambda z: ip(z, prof); sx, sy = WS*1.04, (.74+.10*W)*(.75+.25*W); vs, fs, uv = [], [], []
    for i in range(N+1):
        z = -.060+.605*i/N
        for j in range(M):
            a = math.tau*j/M; ca, sa = math.cos(a), math.sin(a); k = (abs(ca)**2.5+abs(sa)**2.5)**(-1/2.5); r = rad(z)*k
            r *= 1+.034*math.sin(a*4+z*24)*max(0, min(1, (.28-z)/.2))+.012*math.sin(a*9-z*18)*max(0, min(1.6, (.1-z)*8))+.018*math.sin(a*3-z*34)*math.exp(-((z-.33)/.08)**2)
            y = r*sa*sy; 
            if sa < 0: y -= .022*W*math.exp(-((z-.36)/.09)**2-((abs(ca)-.42)/.35)**2)   # gogus
            vs.append((r*ca*sx, y, z+(.005*math.sin(a*3) if i == 0 else 0)))
    for i in range(N):
        for j in range(M): f = (i*M+j, i*M+(j+1) % M, (i+1)*M+(j+1) % M, (i+1)*M+j); fs.append(f); uv.append([(vs[q][0]/(.27*sx)/2+.5, (vs[q][2]-.25)/.31/2+.5) for q in f])
    t.add(vs, fs, F, uv)
    t.lathe([(.505,.155),(.535,.128),(.556,.098),(.55,.082),(.52,.08)], B, sx*.96, sy*1.12, 26)
    t.tube([(0,0,.42),(0,-.004,.76)], [.092*(.6+.4*W),.080*(.6+.4*W)], skin, 16)
    t.lathe([(-.17,.02),(-.155,.15),(-.10,.198),(.0,.208),(.05,.19)], Sh, sx*1.0, sy*1.06, 28)
    to = t.build(); e_ = lambda zz: rad(zz)*1.05
    NO = mat(c.get("num") or (c["s"] if c["desen"] == "bant" else c["b"]), .7); number(c["no"], n("no_on"), to, .15, .27, sx, sy*1.06, e_, False, NO); number(c["no"], n("no_sirt"), to, .28, .27, sx, sy*1.03, e_, True, NO)
    # ---- bacak
    q_ = .60+.40*W
    for sd, q in (("L", 1), ("R", -1)):
        lp = Part(n("leg"+sd), hips, (q*.112*WS, 0, -.05)); r = .098*q_
        lp.tube([(0,0,.05),(q*.012,0,-.08*L),(q*.018,0,-.165*L)], [r*1.02,r*1.34,r*1.62], Sh, 20, .95, uc=.1); lp.tube([(q*.017,0,-.150*L),(q*.018,0,-.166*L)], [r*1.61,r*1.64], B if c["b"] != c["s"] else A, 20, .95, uc=.02)
        lp.tube([(0,0,-.05),(0,-.012,-.15*L),(0,-.004,-.27*L)], [r*1.12,r*1.08,r*.80], skin, 18); lp.ell((q*.018,0,-.166*L+.002), (r*1.42,r*1.35,.0062), mat("%02x%02x%02x" % tuple(int(v*110) for v in rgb(c["s"])), .9), 20, 6); lo = lp.build()
        s_ = Part(n("shin"+sd), lo, (0, 0, -.27*L)); s_.ell((0,-.02,.0), (r*.81,r*.80,r*.9), skin, 18, 14)
        s_.tube([(0,0,.0),(0,0,-.05*L)], [r*.80,r*.84], skin, 16); s_.tube([(0,0,-.045*L),(0,.022,-.11*L),(0,.006,-.185*L),(0,0,-.25*L)], [r*.88,r*1.06,r*.80,r*.66], SO, 18)
        s_.tube([(0,0,-.040*L),(0,0,-.062*L)], [r*.95,r*.99], B, 18, uc=.15); zb = -.25*L-.012
        def bf(p): return (p.x*(1+.20*(-p.y/.18))*(1 if p.y < .05 else .92), p.y, max(p.z, -.052)*(1-.42*max(0, -p.y/.18)**1.5+.25*max(0, p.y/.18)))
        s_.ell((0,-.062,zb), (.088*q_**.4,.185,.098), K, 26, 18, fn=bf); s_.lathe([(-.022,.09),(0,.095),(.01,.082)], white, 1.0*q_**.4, 1.93, 24, (0,-.064,zb-.045))
        for a_ in (-.038,.038):
            for y in (-.17,-.09,.03): s_.ell((a_,y,zb-.07), (.016,.016,.024), dark, 8, 6)
        for k_ in range(4): y = -.055-k_*.034; z = zb+.083-k_*.0145; s_.tube([(-.036,y,z-.006),(0,y-.004,z+.006),(.036,y,z-.006)], [.008,.009,.008], white, 6)
        for a_ in (-1,1): s_.tube([(a_*.083*q_**.4,.03,zb+.02),(a_*.088*q_**.4,-.03,zb-.005),(a_*.094*q_**.4,-.09,zb-.028)], [.007,.012,.005], white, 6)
        s_.build()
    # ---- kol
    ko = lambda h_: mat("%02x%02x%02x" % tuple(int(v*110) for v in rgb(h_)), .9)
    for sd, q in (("L", 1), ("R", -1)):
        r = .070*(.5+.5*W); up = Part(n("arm"+sd), hips, (q*(.196*sx+.002), 0, .425))
        up.tube([(-q*.045,0,.028),(q*.012,0,-.02),(q*.045,0,-.10),(q*.058,0,-.155)], [r*1.15,r*1.40,r*1.50,r*1.68], A, 20, uc=.10); up.tube([(q*.056,0,-.148),(q*.059,0,-.164)], [r*1.70,r*1.72], B, 20, uc=.04)
        up.tube([(q*.03,0,-.09),(q*.052,.004,-.17),(q*.062,0,-.25)], [r*1.12,r*1.16,r*.94], skin, 16); up.ell((q*.0592,0,-.1655), (r*1.56,r*1.56,.0052), ko(c["a"]), 20, 6); uo = up.build()
        fo = Part(n("fore"+sd), uo, (q*.062, 0, -.25)); fo.tube([(0,0,.012),(q*.004,-.006,-.07),(q*.006,-.01,-.19)], [r*.94,r*1.16,r*.78], skin, 16)
        gl = c.get("eldiven"); hm = mat(c["k"], .55) if gl else skin; g = 1.95 if gl else 1.72; hz = -.240
        if gl: fo.tube([(q*.004,-.008,-.135),(q*.006,-.01,-.185)], [r*1.24,r*1.20], white, 16, uc=.2)
        if c.get("kolbandi") and q > 0: fo.tube([(q*.004,-.006,-.12),(q*.005,-.008,-.16)], [r*1.10,r*1.02], white, 16, uc=.15)
        fo.ell((q*.006,-.01,hz), (.036*g,.058*g,.058*g), hm, 16, 12)
        for i, y in enumerate((-.042,-.014,.014,.041)):
            b0 = Vector((q*.008,-.01+y*g,hz-.036*g)); l = (1,1.1,1.05,.85)[i]
            fo.tube([b0, b0+Vector((q*.004*g,0,-.024*g*l)), b0+Vector((-q*.022*g,0,-.040*g*l)), b0+Vector((-q*.046*g,0,-.018*g*l))], [.0185*g,.0195*g,.0185*g,.014*g], hm, 9)
        fo.tube([(0,-.045*g,hz+.018*g),(-q*.018*g,-.075*g,hz-.012*g),(-q*.034*g,-.070*g,hz-.046*g)], [.021*g,.0195*g,.014*g], hm, 9); fo.build()
    # ---- kafa
    neck = Part(n("neck"), hips, (0, 0, .625)).build(); neck.scale = (c.get("kafa", 1.04),)*3
    h = Part(n("head"), neck, (0, 0, .485)); H, H2 = mat(c["sac"], .42), mat(c["h2"], .42)
    ds, fs = izgara(); vs = [nokta(d, c) for d in ds]; 
    CIZGI.clear(); tm = Part("tm", None); tm.yuz = lambda x, z, off=0: Vector((x, -.42-off, z)); sac(tm, c, H, H2)
    h.add(vs, fs, dokuMat("yuz_"+c["id"], yuzBoya(c), .46), kafaUV(vs, fs)); bvh = BVHTree.FromPolygons(vs, fs)
    def yuz(x, z, off=0): o = bvh.ray_cast(Vector((x,-3,z)), Vector((0,1,0)))[0]; return (o if o else Vector((x,0,z)))+Vector((0,-off,0))
    h.yuz = yuz; ic = mat("%02x%02x%02x" % tuple(int(v*255) for v in np.clip(rgb(c["ten"])*np.array([.86,.62,.56]), 0, 1)), .55)
    for q in (1,-1):       # kulak
        o = Vector((q*.450,.0,-.085)); R_ = Matrix.Rotation(q*.42, 3, "Z"); P = lambda *a: o+R_ @ Vector((q*a[0]*1.25, a[1]*1.22, a[2]*1.22))
        h.ell(P(.012,.012,0), (.038,.075,.118), skin, 16, 14, R_); h.ell(P(.034,-.002,.004), (.018,.043,.072), ic, 14, 10, R_)
        h.tube([P(.03,-.045,.03),P(.045,-.03,.085),P(.05,.025,.10),P(.05,.062,.055),P(.045,.055,-.02),P(.035,.018,-.082)], [.013,.018,.020,.020,.018,.022], skin, 9); h.tube([P(.04,.022,.05),P(.048,.03,.0),P(.04,.005,-.04)], [.010,.013,.010], skin, 8)
    sac(h, c, H, H2)
    if c.get("biyik"):
        for q in (1,-1): h.tube([yuz(0,-.236,.016),yuz(q*.07,-.252,.032),yuz(q*.135,-.262,.034),yuz(q*.19,-.235,.032),yuz(q*.212,-.195,.028)], [.024,.040,.032,.018,.005], H, 11, .8)
    if c.get("bant"):
        bm_ = mat(c["bant"], .75); vs, fs = [], []; Nn = 60
        for i in range(Nn):
            for el, k in ((28,.0),(30,.04),(40,.045),(42,.0)): vs.append(nokta(yon(i/Nn*360, el-(10 if 90 < i/Nn*360 < 270 else 10*max(0,1-abs(math.cos(math.radians(i/Nn*360)))) )), c)*(1.02+k))
        for i in range(Nn):
            for j in range(3): a, b = i*4+j, ((i+1) % Nn)*4+j; fs.append((a,b,b+1,a+1))
        h.add(vs, fs, bm_)
    def sap(q, g, x0): h.tube([yuz(q*x0,-.01,.05),(q*.46,-.17,-.01),(q*.485,.03,-.02),(q*.485,.08,-.07)], [.013,.013,.012,.008], g, 8)
    if c.get("numara"):
        g = mat("f2c53a", .3, .3)
        for q in (1,-1):
            Rz = Matrix.Rotation(q*.26, 3, "Z"); o = yuz(q*XG,ZG,.055); h.tube([o+Rz @ Vector((math.cos(a)*.115,0,math.sin(a)*.095)) for a in [math.tau*i/12 for i in range(13)]], [.011]*13, g, 8, cap=False); sap(q, g, .285)
        h.tube([yuz(-.075,-.03,.055),yuz(0,-.012,.035),yuz(.075,-.03,.055)], [.010]*3, g, 7)
    if c.get("siyahgozluk"):
        g, ca = mat("120a0e", .15), mat("1c1016", .06, .4)
        for q in (1,-1):
            Rz = Matrix.Rotation(q*.30, 3, "Z"); o = yuz(q*XG,ZG,.040); h.ell(o, (.142,.022,.092), ca, 26, 16, Rz, fn=lambda p: (p.x, p.y, p.z*(1.0 if p.z > 0 else 1.12)*(1-.18*abs(p.x)/.142)))
            h.tube([o+Rz @ Vector((x_,-.004,0.090-.35*x_*x_*3)) for x_ in (-.12,-.05,.05,.12)], [.012,.014,.014,.012], g, 8); sap(q, g, .285)
        h.tube([yuz(-.055,-.012,.05),yuz(0,-.002,.03),yuz(.055,-.012,.05)], [.012]*3, g, 8)
    if c.get("halka"): 
        g = mat("ffc93a", .25, .6); p = Vector((.505,.045,-.125)); h.tube([p+Vector((0,math.sin(a)*.03,math.cos(a)*.03)) for a in [math.tau*i/10 for i in range(11)]], [.008]*11, g, 7, cap=False)
    h.build(); return root

roots = [make(c, i*1.5) for i, c in enumerate(C) if not globals().get("SADECE") or c["id"] in SADECE]
# top
b = Part("top", None, (-1.5, 0, .17)); R = .17
b.ell((0,0,0), (R,R,R), white_ := mat("ffffff",.35), 28, 18)
g = (1+5**.5)/2
for v in [(0,s,t*g) for s in (1,-1) for t in (1,-1)]:
    for p in (v, (v[1],v[2],v[0]), (v[2],v[0],v[1])):
        d = Vector(p).normalized(); u = d.orthogonal().normalized(); w = d.cross(u)
        ring = [((d+(u*math.cos(k*math.tau/5)+w*math.sin(k*math.tau/5))*.36).normalized()*R*1.012) for k in range(5)]
        b.add([d*R*1.016]+ring, [(0,k+1,(k+1)%5+1) for k in range(5)], mat("16323f",.4))
b.build()

bpy.context.view_layer.update()
print("tris", sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in scene.objects if o.type == "MESH"), "doku KB", sum(len(v) for v in RESIM.values())//1024)
if OUT:
    bpy.ops.object.select_all(action="DESELECT")
    for o in scene.objects:
        if o.type in ("MESH","EMPTY"): o.select_set(True)
    g_ = os.path.join(tempfile.gettempdir(), "kl.glb"); bpy.ops.export_scene.gltf(filepath=g_, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_animations=False, export_texcoords=True, export_image_format="NONE")
    json.dump({"glb": base64.b64encode(kucult(open(g_, "rb").read())).decode(), "doku": RESIM}, open(OUT, "w")); print("json", os.path.getsize(OUT)); os.remove(g_)
