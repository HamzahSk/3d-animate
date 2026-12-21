#!/usr/bin/env python3
"""30-second preview: 'Rahasia di Balik Chip - Apa Itu Transistor?' (silent)."""
import math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 960, 540
FPS = 24
DURATION = 30
N = FPS * DURATION
OUT_DIR = 'frames'
os.makedirs(OUT_DIR, exist_ok=True)

# palette
BG = (8, 14, 28)
GRID = (16, 35, 60)
CYAN = (80, 220, 255)
BLUE = (80, 130, 255)
ORANGE = (255, 170, 70)
YELLOW = (255, 220, 90)
PINK = (255, 100, 160)
WHITE = (235, 245, 255)
MUTED = (150, 175, 200)
DARK = (15, 25, 45)

def font(size, bold=False):
    paths = [
        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
        '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
    ]
    for p in paths:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def lerp(a,b,t): return a+(b-a)*t
def clamp(v, lo=0.0, hi=1.0): return max(lo,min(hi,v))
def smooth(t): t=clamp(t); return t*t*(3-2*t)
def ease_out(t): t=clamp(t); return 1-(1-t)**3

def glow_layer():
    return Image.new('RGBA',(W,H),(0,0,0,0))

def add_glow(base, glow, blur=12):
    g = glow.filter(ImageFilter.GaussianBlur(blur))
    base.alpha_composite(g)

def text(d, xy, s, size=20, color=WHITE, bold=False, anchor=None):
    d.text(xy, s, font=font(size,bold), fill=color, anchor=anchor)

def grid(d, t):
    for x in range(0,W,48):
        off = int((t*20)%48)
        d.line((x-off,0,x-off,H), fill=GRID, width=1)
    for y in range(0,H,48):
        d.line((0,y,W,y), fill=GRID, width=1)
    # circuit traces
    for i,(y,amp,col) in enumerate([(420,10,(20,80,120)),(455,6,(24,95,130)),(120,8,(24,70,120))]):
        pts=[]
        for x in range(0,W+20,20):
            yy=y+amp*math.sin(x/70 + t*2 + i)
            pts.append((x,yy))
        d.line(pts, fill=col, width=2)

def draw_phone(d, cx, cy, scale=1.0, t=0):
    w=int(260*scale); h=int(480*scale)
    r=int(32*scale)
    d.rounded_rectangle((cx-w//2,cy-h//2,cx+w//2,cy+h//2),radius=r,fill=(25,35,55),outline=(80,110,150),width=max(1,int(3*scale)))
    d.rounded_rectangle((cx-w//2+int(12*scale),cy-h//2+int(18*scale),cx+w//2-int(12*scale),cy+h//2-int(18*scale)),radius=int(20*scale),fill=(15,25,45))
    # game-like screen
    for i in range(6):
        x=cx-w//2+int(35*scale)+i*int(32*scale)
        y=cy-int(60*scale)+int(18*scale)*math.sin(t*4+i)
        d.ellipse((x,y,x+int(18*scale),y+int(18*scale)),fill=(CYAN if i%2==0 else ORANGE))
    d.ellipse((cx-18,cy+int(90*scale),cx+18,cy+int(126*scale)),fill=(255,80,120))

def draw_chip(d, cx, cy, scale=1.0, t=0, label=True):
    s=int(170*scale)
    d.rounded_rectangle((cx-s//2,cy-s//2,cx+s//2,cy+s//2),radius=int(12*scale),fill=(20,35,60),outline=(80,140,200),width=max(1,int(3*scale)))
    # pins
    for side in range(4):
        for i in range(6):
            a=i/5
            if side==0: x1,x2=cx-s//2+int(20*scale)+a*(s-int(40*scale)),cx-s//2+int(20*scale)+a*(s-int(40*scale)); y1,y2=cy-s//2-int(22*scale),cy-s//2
            if side==1: x1,x2=cx+s//2,cx+s//2+int(22*scale); y1=y2=cy-s//2+int(20*scale)+a*(s-int(40*scale))
            if side==2: x1,x2=cx-s//2+int(20*scale)+a*(s-int(40*scale)),cx-s//2+int(20*scale)+a*(s-int(40*scale)); y1,y2=cy+s//2,cy+s//2+int(22*scale)
            if side==3: x1,x2=cx-s//2-int(22*scale),cx-s//2; y1=y2=cy-s//2+int(20*scale)+a*(s-int(40*scale))
            d.line((x1,y1,x2,y2),fill=(110,170,220),width=max(1,int(3*scale)))
    d.rectangle((cx-int(52*scale),cy-int(52*scale),cx+int(52*scale),cy+int(52*scale)),outline=(70,200,230),width=max(1,int(2*scale)))
    if label:
        text(d,(cx,cy),'CHIP',size=max(8,int(18*scale)),color=(120,220,240),bold=True,anchor='mm')

def draw_tansi(d, cx, cy, s=1.0, t=0, mood='happy', active=None, facing=1):
    # body: stylized TO-92 with face
    bw=int(150*s); bh=int(180*s)
    # legs: C top, E bottom, B side
    legw=max(2,int(10*s))
    # C (top/right) and E (bottom/right), B left
    c_end=(cx+int(105*s),cy-int(135*s))
    e_end=(cx+int(105*s),cy+int(135*s))
    b_end=(cx-int(130*s),cy+int(20*s))
    c_col=ORANGE if active=='C' else (110,150,190)
    e_col=ORANGE if active=='E' else (110,150,190)
    b_col=BLUE if active=='B' else (110,150,190)
    d.line((cx+int(50*s),cy-int(55*s),*c_end),fill=c_col,width=legw)
    d.line((cx+int(50*s),cy+int(60*s),*e_end),fill=e_col,width=legw)
    d.line((cx-int(70*s),cy+int(10*s),*b_end),fill=b_col,width=legw)
    # feet/labels
    for endpoint,label,col in [(c_end,'C',ORANGE),(e_end,'E',YELLOW),(b_end,'B',CYAN)]:
        rr=int(16*s)
        d.ellipse((endpoint[0]-rr,endpoint[1]-rr,endpoint[0]+rr,endpoint[1]+rr),fill=col,outline=(10,20,35),width=max(1,int(2*s)))
        text(d,(endpoint[0],endpoint[1]-int(30*s)),label,size=max(8,int(18*s)),color=col,bold=True,anchor='mm')
    # casing with soft shading
    d.rounded_rectangle((cx-bw//2,cy-bh//2,cx+bw//2,cy+bh//2),radius=int(28*s),fill=(35,55,85),outline=(130,180,220),width=max(1,int(3*s)))
    d.rounded_rectangle((cx-bw//2+int(10*s),cy-bh//2+int(10*s),cx+bw//2-int(40*s),cy+int(10*s)),radius=int(18*s),fill=(48,72,110))
    # eyes
    eye_y=cy-int(18*s)
    ex=int(26*s)
    if mood=='wink':
        d.line((cx-ex-int(7*s),eye_y,cx-ex+int(7*s),eye_y),fill=WHITE,width=max(2,int(4*s)))
        d.ellipse((cx+ex-int(7*s),eye_y-int(8*s),cx+ex+int(7*s),eye_y+int(8*s)),fill=WHITE)
    else:
        for x in [cx-ex,cx+ex]:
            d.ellipse((x-int(8*s),eye_y-int(10*s),x+int(8*s),eye_y+int(10*s)),fill=WHITE)
            d.ellipse((x-int(3*s),eye_y-int(3*s),x+int(3*s),eye_y+int(3*s)),fill=(10,20,35))
    # mouth
    if mood=='happy':
        d.arc((cx-int(22*s),cy+int(10*s),cx+int(22*s),cy+int(45*s)),start=15,end=165,fill=WHITE,width=max(2,int(3*s)))
    elif mood=='surprise':
        d.ellipse((cx-int(10*s),cy+int(18*s),cx+int(10*s),cy+int(42*s)),fill=WHITE)
    else:
        d.line((cx-int(16*s),cy+int(28*s),cx+int(16*s),cy+int(28*s)),fill=WHITE,width=max(2,int(3*s)))
    # tiny label
    text(d,(cx,cy+bh//2+int(14*s)),'TANSI',size=max(8,int(14*s)),color=MUTED,bold=True,anchor='mm')

def draw_ball(d, cx, cy, r, color, label='', t=0):
    d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=color,outline=WHITE,width=1)
    # shine
    d.ellipse((cx-r//2,cy-r//2,cx-r//4,cy-r//4),fill=(255,255,255,120))
    if label:
        text(d,(cx,cy),label,size=max(8,int(r*0.8)),color=(10,20,35),bold=True,anchor='mm')

def draw_lira(d, cx, cy, s=1.0):
    # hoodie teen with AR glasses, simple stylized
    d.ellipse((cx-int(34*s),cy-int(120*s),cx+int(34*s),cy-int(52*s)),fill=(245,195,160))
    d.rounded_rectangle((cx-int(60*s),cy-int(55*s),cx+int(60*s),cy+int(90*s)),radius=int(22*s),fill=(60,120,230),outline=(120,190,255),width=max(1,int(2*s)))
    d.arc((cx-int(40*s),cy-int(135*s),cx+int(40*s),cy-int(60*s)),start=180,end=360,fill=(40,90,180),width=max(3,int(8*s)))
    # AR glasses
    d.rounded_rectangle((cx-int(36*s),cy-int(100*s),cx+int(36*s),cy-int(78*s)),radius=int(6*s),outline=(80,230,255),width=max(2,int(3*s)))
    d.line((cx,cy-int(90*s),cx+int(36*s),cy-int(66*s)),fill=(80,230,255),width=max(1,int(2*s)))
    text(d,(cx,cy+int(110*s)),'LIRA',size=max(8,int(14*s)),color=MUTED,bold=True,anchor='mm')

def draw_gate(d, cx, cy, s=1.0, open_amt=0.0):
    # two gate halves sliding apart
    gap=int(10+70*open_amt*s)
    h=int(150*s); w=int(46*s)
    left=(cx-gap-w,cy-h//2,cx-gap,cy+h//2)
    right=(cx+gap,cy-h//2,cx+gap+w,cy+h//2)
    col=(70,100,140) if open_amt<0.5 else (60,160,130)
    d.rounded_rectangle(left,radius=int(8*s),fill=col,outline=(140,180,220),width=2)
    d.rounded_rectangle(right,radius=int(8*s),fill=col,outline=(140,180,220),width=2)

def draw_wave(d, x0, y0, length, amp, color, width=3, phase=0, freq=3):
    pts=[]
    for i in range(length):
        y=y0+amp*math.sin((i/length)*math.pi*2*freq+phase)
        pts.append((x0+i,y))
    d.line(pts,fill=color,width=width,joint='curve')

def bottom_caption(d, s, sub=None, t=0):
    d.rounded_rectangle((40,H-72,W-40,H-18),radius=14,fill=(8,16,32,210),outline=(40,80,120),width=1)
    text(d,(W//2,H-54),s,size=22,color=WHITE,bold=True,anchor='mm')
    if sub:
        text(d,(W//2,H-30),sub,size=13,color=MUTED,anchor='mm')

def scene_header(d, label):
    d.rounded_rectangle((24,18,24+len(label)*11+28,52),radius=10,fill=(15,30,55,220),outline=(40,110,160),width=1)
    text(d,(38,22),label,size=16,color=CYAN,bold=True)

def render(i):
    t=i/FPS
    img=Image.new('RGBA',(W,H),BG+(255,))
    glow=glow_layer()
    d=ImageDraw.Draw(img,'RGBA')
    gd=ImageDraw.Draw(glow,'RGBA')

    grid(d,t)

    if t<6:  # Scene 1: zoom into phone -> chip -> Tansi
        p=smooth(t/6)
        # phone recedes, chip grows
        ps=1.2*(1-ease_out(clamp(p*1.4)))
        if ps>0.12: draw_phone(d,int(W*0.35),int(H*0.5),ps,t)
        cs=0.25+1.55*ease_out(clamp((p-0.35)/0.65))
        draw_chip(d,int(W*0.62),int(H*0.52),cs,t)
        # whoosh lines
        for k in range(5):
            y=120+k*70
            x=int((t*260+k*130)%W)
            d.line((x,y,x+90,y),fill=(30,90,140,140),width=2)
        if p>0.75:
            a=smooth((p-0.75)/0.25)
            draw_tansi(d,int(W*0.62),int(H*0.52),0.35+0.5*a,t,mood='happy')
        scene_header(d,'SCENE 1 · Dunia kecil di dalam HP')
        bottom_caption(d,'"Pernah mikir nggak, gimana HP bisa ngitung miliaran hal?"','',t)
    elif t<12: # Scene 2 intro Tansi
        p=smooth((t-6)/6)
        draw_tansi(d,W//2,H//2+20,0.95+0.05*math.sin(t*2),t,mood='happy',active=None)
        # wave hand with B
        bx=W//2-int(130*0.95); by=H//2+20+int(20*0.95)
        d.ellipse((bx-18,by-18,bx+18,by+18),outline=(80,220,255),width=3)
        scene_header(d,'SCENE 2 · Kenalan dengan Tansi')
        bottom_caption(d,'"Halo! Aku Tansi, si transistor mikroskopis."','miliaran transistor ada di dalam chip modern',t)
    elif t<19: # Scene 3 anatomy
        p=(t-12)/7
        draw_tansi(d,W//2,H//2+10,0.8,t,mood='neutral',active=None)
        # spotlight each leg
        if p<0.33:
            active='C'; lab='Collector (C) — jalur masuk arus utama'; sub='Tempat Volt menumpuk sebelum pintu terbuka.'
        elif p<0.66:
            active='E'; lab='Emitter (E) — jalur keluar arus'; sub='Arus besar keluar setelah melewati Tansi.'
        else:
            active='B'; lab='Base (B) — tombol kontrol'; sub='Sinyal kecil di sini mengatur arus besar.'
        draw_tansi(d,W//2,H//2+10,0.8,t,mood='happy',active=active)
        # callout line
        if active=='C': ep=(W//2+int(105*0.8),H//2+10-int(135*0.8)); col=ORANGE
        elif active=='E': ep=(W//2+int(105*0.8),H//2+10+int(135*0.8)); col=YELLOW
        else: ep=(W//2-int(130*0.8),H//2+10+int(20*0.8)); col=CYAN
        tx=ep[0]+(80 if active!='B' else -220)
        ty=ep[1]-30
        d.line((ep[0],ep[1],tx,ty),fill=col,width=2)
        d.ellipse((ep[0]-5,ep[1]-5,ep[0]+5,ep[1]+5),fill=col)
        text(d,(tx,ty-18),lab,size=16,color=col,bold=True,anchor='mm' if active!='B' else 'lm')
        scene_header(d,'SCENE 2 · Tiga kaki, satu aturan')
        bottom_caption(d,'"Arus kecil di Base mengatur arus besar dari C ke E."',sub,t)
    elif t<26: # Scene 4 switch
        p=(t-19)/7
        # split screen logic
        d.rounded_rectangle((W-210,62,W-22,140),radius=12,fill=(12,25,45,220),outline=(50,100,150),width=1)
        is_on = p>0.42
        state='ON (1)' if is_on else 'OFF (0)'
        d.ellipse((W-190,80,W-166,104),fill=(80,220,140) if is_on else (100,110,130))
        text(d,(W-154,76),state,size=20,color=WHITE,bold=True)
        text(d,(W-190,110),'Base signal',size=12,color=MUTED)
        # Volt & Bisik positions
        voltx=W//2-260+int(210*smooth(clamp(p*1.8)))
        gatex=W//2+40
        draw_gate(d,gatex,H//2+10,1.0,open_amt=1.0 if is_on else 0.0)
        draw_ball(d,voltx,H//2-80,26,ORANGE,'V',t)
        if p>0.35:
            bx=W//2-260+int(230*smooth(clamp((p-0.35)*2.4)))
            draw_ball(d,bx,H//2+120,14,CYAN,'b',t)
            gd.ellipse((bx-24,H//2+96,bx+24,H//2+144),fill=(60,180,255,90))
        # arrow flow when on
        if is_on:
            draw_wave(d,W//2+80,H//2-20,180,12,ORANGE,4,t*8,2)
        draw_tansi(d,W//2+40,H//2+120,0.42,t,mood='wink' if is_on else 'neutral',active='B' if is_on else None)
        scene_header(d,'SCENE 3 · Saklar digital (0 / 1)')
        bottom_caption(d,'"Nggak ada sinyal di Base? OFF. Ada sinyal kecil? ON!"','miliaran saklar = data digital',t)
    else: # Scene 5 amplifier + closing tease
        p=(t-26)/4
        # mic -> base
        draw_lira(d,120,H//2+40,0.75)
        draw_wave(d,190,H//2-20,180,4,CYAN,2,t*10,3)
        draw_tansi(d,W//2+60,H//2+20,0.62,t,mood='happy',active='B')
        # big orange output wave to speaker
        draw_wave(d,W//2+160,H//2-30,220,26,ORANGE,5,t*8,2)
        # speaker
        d.rounded_rectangle((W-130,H//2-70,W-70,H//2+70),radius=10,fill=(40,60,90),outline=(120,170,220),width=2)
        d.ellipse((W-118,H//2-45,W-90,H//2+45),fill=(20,35,60),outline=(120,170,220),width=2)
        gd.ellipse((W-150,H//2-90,W-50,H//2+90),fill=(255,150,60,60))
        if p>0.5:
            a=smooth((p-0.5)/0.5)
            d.rectangle((0,0,W,int(H*a*0.25)),fill=(8,14,28,180))
            text(d,(W//2,H//2),'Next: NPN, PNP, atau MOSFET?',size=26,color=WHITE,bold=True,anchor='mm')
        scene_header(d,'SCENE 4 · Penguat sinyal')
        bottom_caption(d,'"Sinyal Bisik diperbesar jadi gelombang Volt di Emitter."','preview 30 detik · tanpa audio / VO',t)

    add_glow(img,glow,blur=12)
    return img

for i in range(N):
    render(i).save(f'{OUT_DIR}/frame_{i:04d}.png')
    if i%FPS==0: print(f'rendered {i}/{N}')
print('done')
