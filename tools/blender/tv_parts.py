"""The parts of the big screen's signs and boards, in the material of the phones: walnut, brass, bulbs; stone, rope and planks for the jungle.
/tmp/bl/bin/python tools/blender/tv_parts.py [part,part | all] [samples]   → assets/tv/<part>.webp. One unit = 100 board pixels; 1.5 picture pixels per board pixel.
css/tv.css cuts them as border-image (board, rim, plate, plank) or uses them whole (bulbs, tag, rope, drop). The numbers it cuts by are next to each part."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); ARGS = sys.argv[1:]; sys.argv = [sys.argv[0], 'none', ARGS[1] if len(ARGS) > 1 else '48', '.5']
__file__ = os.path.join(HERE, 'phone_skins.py'); exec(open(__file__).read().split('\nJOBS = ')[0], globals()) # the phones' materials, lamps and shapes
OUT = os.path.join(HERE, '..', '..', 'assets', 'tv'); os.makedirs(OUT, exist_ok=True)

def sun(sky=.35):
    b = S.world.node_tree.nodes['Background'].inputs; b[0].default_value = (1, .88, .76, 1); b[1].default_value = sky
def out(name, w, h, q=84, hole=None):
    """hole: (left, top, right, bottom, radius) in units, cut clean through for whatever the page puts behind"""
    cam(w, h); f = os.path.join(tempfile.gettempdir(), 'tv-%s.png' % name); S.render.filepath = f; bpy.ops.render.render(write_still=True); from PIL import Image, ImageDraw, ImageChops; i = Image.open(f)
    if hole:
        m = Image.new('L', [v * 4 for v in i.size], 255); u = m.size[0] / w; l, t, r, b, k = [v * u for v in hole]; ImageDraw.Draw(m).rounded_rectangle([l, t, m.size[0] - r, m.size[1] - b], k, fill=0); i.putalpha(ImageChops.multiply(i.getchannel('A'), m.resize(i.size, Image.LANCZOS)))
    i.save(os.path.join(OUT, name + '.webp'), quality=q, method=6, alpha_quality=90); print(name, i.size, os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB', flush=True)
def railwood(w, h):
    """walnut whose grain runs along each rail and meets on the mitre"""
    m = mat((.20, .080, .034), .34, coat=.55); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; b = nt.nodes['Principled BSDF']; tc = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sp.inputs[0])
    def math_(op, a, c=None):
        q = N('ShaderNodeMath'); q.operation = op
        for k, v in enumerate((a, c)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[k].default_value = v
            else: L(v, q.inputs[k])
        return q.outputs[0]
    side = math_('LESS_THAN', math_('SUBTRACT', w / 2, math_('ABSOLUTE', sp.outputs[0])), math_('SUBTRACT', h / 2, math_('ABSOLUTE', sp.outputs[1]))); cols = []
    for st in ((.35, 7, 1), (7, .35, 1)):
        mp = N('ShaderNodeMapping'); mp.inputs[3].default_value = st; L(tc.outputs['Object'], mp.inputs[0]); n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.6; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .66; n.inputs['Distortion'].default_value = .5; L(mp.outputs[0], n.inputs['Vector']); r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .34; e[1].position = .68; e[0].color = (.030, .011, .006, 1); e[1].color = (.175, .066, .027, 1); L(n.outputs[0], r.inputs[0]); cols.append(r.outputs[0])
    x = N('ShaderNodeMix'); x.data_type = 'RGBA'; L(side, x.inputs[0]); L(cols[0], x.inputs[6]); L(cols[1], x.inputs[7]); L(x.outputs[2], b.inputs['Base Color']); return m
def ring(w, h, r, z, R, m, at=(0, 0)): tube([(x + at[0], y + at[1], z) for x, y in rr(w, h, r, 24)], R, m)
def lamps(top=1): light((0, 4.2, 5), 3.4, 420 * top, (1, .92, .82), sy=1.2); light((-4, -1.5, 3), 1.4, 26, COOL); light((3.6, 2.2, 1.8), 1.6, 40, AMBER, sy=.5)

def board():
    """the question board, 480 x 360: rails 34 wide, 60 at the bottom for the bulbs. Slice 80 80 100 80 (x1.5 in the picture)"""
    start(4.8, 3.6, True, .3); sun(); w, h = 4.74, 3.54; br = brass(.18); slab(w, h, .26, 0, .22, railwood(w, h), bevel=.07); ring(w - .05, h - .05, .24, .19, .034, br)
    iw, ih, y = w - .68, h - .34 - .60, .13; navy = mat((.009, .020, .066), .42, coat=.3); slab(iw, ih, .13, .1, .235, mat((.012, .008, .006), .6), (0, y), .01); slab(iw - .04, ih - .04, .12, .2, .24, navy, (0, y), .012); ring(iw, ih, .13, .25, .030, br, (0, y)); lamps(1.2); out('board', 4.8, 3.6)
def panel():
    """the same with an even, slimmer rail all round, 360 x 280, rails 24. Slice 60"""
    start(3.6, 2.8, True, .3); sun(); w, h = 3.54, 2.74; br = brass(.18); slab(w, h, .22, 0, .20, railwood(w, h), bevel=.06); ring(w - .04, h - .04, .20, .17, .028, br)
    iw, ih = w - .46, h - .46; slab(iw, ih, .11, .1, .215, mat((.009, .020, .066), .42, coat=.3), bevel=.012); ring(iw, ih, .11, .225, .024, br); lamps(1.1); out('panel', 3.6, 2.8)
def rim():
    """an empty brass rim, 300 x 120, 9 wide, corners 20: enamel of any colour goes behind it. Slice 30"""
    start(3.0, 1.2, True, .3); sun(.5); br = brass(.2); ring(2.90, 1.10, .17, .06, .048, br); lamps(.8); out('rim', 3.0, 1.2, 88, hole=(.085, .085, .085, .085, .135))
def plate_():
    """an engraved nameplate, 300 x 100, screws 22 from the ends. Slice 40"""
    start(3.0, 1.0, True, .5); sun(.7); m = mat((.56, .345, .12), .34, 1, grain=.12, bump=.12, scale=5, stretch=(.25, 18, 1)); slab(2.92, .92, .10, 0, .12, m, bevel=.04); dark = mat((.05, .025, .008), .6)
    for s in (-1, 1):
        at = (s * 1.24, 0); lathe([(.075, .1), (.075, .13), (.055, .155), (0, .162)], brass(.25), 40, (*at, 0)); o = slab(.11, .018, .004, .15, .17, dark, bevel=.001); o.location = (at[0], 0, 0); o.rotation_euler = (0, 0, .6 * s)
    lamps(1.1); out('plate', 3.0, 1.0, 86)
def bulb_(on):
    start(.64, .64, True, .2); sun(.4); lathe([(.23, 0), (.23, .06), (.195, .085), (.165, .05), (.16, 0)], brass(.22), 64)
    if on: bulb((0, 0, .02), .155, 6)
    else: lathe([(.155 * math.cos(a * PI / 24), .155 * math.sin(a * PI / 24)) for a in range(13)], mat((.20, .13, .075), .16, coat=1), 48, (0, 0, .02))
    light((-1.2, 2.2, 2.4), .8, 34, (1, .92, .8)); cam(.64, .64); global K; k0 = S.render.resolution_x; S.render.resolution_x = S.render.resolution_y = 128; n = 'bulb-on' if on else 'bulb-off'; out(n, .64, .64, 86)
    from PIL import Image; f = os.path.join(OUT, n + '.webp'); i = Image.open(f).convert('RGBA'); j = Image.new('RGBA', (152, 128)); j.paste(i, (12, 0)); j.save(f, quality=88, method=6) # with the space to the next one
def grid(w, h, r, nx, edge, seed, rough=.05, hole=None):
    """a slab of stone or wood as a height field: rounded at the rim, worn, with a sunk field"""
    vs, fs, nm = [], [], {}; ny = int(nx * h / w)
    def sd(x, y, a, b, q): dx, dy = abs(x) - a + q, abs(y) - b + q; return math.hypot(max(dx, 0), max(dy, 0)) + min(max(dx, dy), 0) - q
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = (i / nx - .5) * (w + .2), (j / ny - .5) * (h + .2); wob = .035 * noise.noise(V((x * 2.1 + seed, y * 2.1, 3))) + .012 * noise.noise(V((x * 9, y * 9 + seed, 1))); d = sd(x, y, w / 2 - .04, h / 2 - .04, r) + wob
            if d > .03: continue
            k = min(1, max(0, -d / edge)); z = .22 * math.sqrt(1 - (1 - k) ** 2) + rough * noise.noise(V((x * 1.6, y * 1.6, seed))) * k + .018 * noise.noise(V((x * 7, y * 7, seed)))
            if hole: d2 = sd(x - hole[4], y - hole[5], hole[0] / 2, hole[1] / 2, hole[2]); z -= hole[3] * min(1, max(0, .5 - d2 / .05))
            nm[(i, j)] = len(vs); vs.append((x, y, z if d < 0 else -.02))
    for j in range(ny):
        for i in range(nx):
            q = [nm.get(c) for c in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]
            if None not in q: fs.append(q)
    return mesh(vs, fs)
def eyes(at, m, rp):
    """a rope through a hole at the top, tied off"""
    for x in at: lathe([(.085, .15), (.08, .245), (.05, .235), (.04, .1), (0, .1)], m, 40, (*x, 0))
def ropemat(): return mat((.40, .245, .105), .8, grain=.4, bump=.5, scale=9)
def tag():
    """a player's stone tag, 364 x 112, whole. The field for the colour: 20 in from the left, right and top, 18 from the bottom"""
    start(3.64, 1.12, True, .3); sun(.5); g = grid(3.56, 1.06, .20, 620, .12, 4.2, .03, hole=(3.24, .73, .10, .12, 0, -.01)); put(g, stonemat((.23, .22, .185), .57)); lamps(1.0); out('tag', 3.64, 1.12, 86, hole=(.205, .20, .205, .185, .09))
def rope_():
    """a taut rope, endless to the side: 96 x 26"""
    start(.96, .26, True, .3); sun(.5); rope(lambda u: ((u * 3 - 1.5) * .96, 0, 0), .105, ropemat(), 12, False); lamps(1.2); out('rope', .96, .26, 84)
def drop():
    """the same hanging, endless downwards: 20 x 96"""
    start(.20, .96, True, .3); sun(.5); rope(lambda u: (0, (u * 3 - 1.5) * .96, 0), .078, ropemat(), 15, False); lamps(1.2); out('drop', .20, .96, 84)
def plank():
    """a sign of old wood, 480 x 140, holes for the ropes 52 from the ends. Slice 40 100"""
    start(4.8, 1.4, True, .3); sun(.4); g = grid(4.70, 1.32, .10, 700, .07, 11.7, .03); m = mat((.085, .038, .018), .66, grain=.62, bump=.8, scale=1.7, stretch=(.22, 5, 1), spots=('#3f4a20', 1.5, .67)); put(g, m); hole = mat((.01, .006, .004), .9)
    for s in (-1, 1): lathe([(.07, .235), (0, .24)], hole, 30, (s * 1.86, .44, 0)); rope(lambda u, s=s: (s * 1.86, .44 + u * .5, .25 + .05 * math.sin(u * PI)), .075, ropemat(), 8, False)
    lamps(1.1); out('plank', 4.8, 1.4, 84)
PARTS = {'board': board, 'panel': panel, 'rim': rim, 'plate': plate_, 'bulb-on': lambda: bulb_(1), 'bulb-off': lambda: bulb_(0), 'tag': tag, 'rope': rope_, 'drop': drop, 'plank': plank}
for j in (PARTS if not ARGS or ARGS[0] == 'all' else ARGS[0].split(',')): PARTS[j]()
