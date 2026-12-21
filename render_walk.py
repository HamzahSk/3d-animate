import os, math
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle, Ellipse

out='frames'
os.makedirs(out, exist_ok=True)

fps=30
duration=3
n=fps*duration

# colors
sky='#87CEEB'
ground='#7ec850'
road='#6b7280'
skin='#f6c7a1'
shirt='#ff5a5f'
pants='#3b82f6'
shoe='#2d2d2d'
hair='#3a2a1a'

for i in range(n):
    t=i/(n-1)
    cycle = t*2.0  # 2 walk cycles in 3s
    phase = 2*math.pi*cycle
    # body bob
    bob = 0.05*math.sin(2*phase)
    # forward position (loop within frame)
    x = -2.5 + t*5.0
    y0 = 0.0 + bob

    fig, ax = plt.subplots(figsize=(8,4.5), dpi=120)
    ax.set_facecolor(sky)
    # sky gradient-ish by bands
    for k,alpha in enumerate(np.linspace(0,0.15,6)):
        ax.add_patch(Rectangle((-4,1.8-k*0.25), 8, 0.25, color='white', alpha=alpha, lw=0))
    # sun
    ax.add_patch(Circle((2.8,2.3),0.28,color='#FFD93D',zorder=2))
    # clouds
    cloud_x = ( -3 + (t*1.5 % 6) )
    for dx,dy,r in [(0,0,0.22),(0.25,0.05,0.18),(0.5,0,0.2)]:
        ax.add_patch(Ellipse((cloud_x+dx,2.2+dy), r*2, r*1.2, color='white', alpha=0.9, zorder=2))
    cloud_x2 = ( 1.5 + (t*1.2 % 6) )
    for dx,dy,r in [(0,0,0.18),(0.22,0.04,0.15),(0.42,0,0.17)]:
        ax.add_patch(Ellipse((cloud_x2+dx,1.9+dy), r*2, r*1.2, color='white', alpha=0.85, zorder=2))
    # ground
    ax.add_patch(Rectangle((-4,-2.5),8,2.0,color=ground,zorder=1))
    ax.add_patch(Rectangle((-4,-1.0),8,0.5,color=road,zorder=1))
    # road stripes
    for sx in np.arange(-4,4,0.8):
        off = (t*2.0)%0.8
        ax.add_patch(Rectangle((sx-off,-0.78),0.35,0.06,color='#facc15',zorder=2))

    # person position
    hip_y = 0.15 + y0
    torso_len=0.55
    leg_len=0.55
    arm_len=0.45
    head_r=0.18

    # limb angles
    hip_swing = 0.55*math.sin(phase)
    knee_bend = 0.35*max(0, math.sin(phase)) 
    knee_bend2 = 0.35*max(0, math.sin(phase+math.pi))
    arm_swing = 0.6*math.sin(phase+math.pi)

    def leg_pts(side=1):
        # side=1 front leg, -1 back leg
        a = hip_swing * side
        knee = (x + math.sin(a)*leg_len*0.5, hip_y - math.cos(a)*leg_len*0.5)
        # lower leg
        bend = knee_bend if side==1 else knee_bend2
        a2 = a + bend
        foot = (knee[0] + math.sin(a2)*leg_len*0.5, knee[1] - math.cos(a2)*leg_len*0.5)
        return (x,hip_y), knee, foot

    def arm_pts(side=1):
        shoulder = (x, hip_y+torso_len*0.75)
        a = arm_swing * side
        elbow = (shoulder[0] + math.sin(a)*arm_len*0.5, shoulder[1] - math.cos(a)*arm_len*0.5)
        a2 = a + 0.25
        hand = (elbow[0] + math.sin(a2)*arm_len*0.5, elbow[1] - math.cos(a2)*arm_len*0.5)
        return shoulder, elbow, hand

    # draw back leg
    hip,knee,foot = leg_pts(-1)
    ax.plot([hip[0],knee[0],foot[0]],[hip[1],knee[1],foot[1]], color='#1e40af', lw=10, solid_capstyle='round', zorder=3)
    ax.add_patch(Ellipse((foot[0]+0.05, foot[1]-0.02),0.22,0.08,color=shoe,zorder=4))

    # back arm
    sh,el,ha = arm_pts(-1)
    ax.plot([sh[0],el[0],ha[0]],[sh[1],el[1],ha[1]], color='#e04a4f', lw=8, solid_capstyle='round', zorder=3)
    ax.add_patch(Circle((ha[0],ha[1]),0.05,color=skin,zorder=4))

    # torso
    ax.plot([x,x],[hip_y, hip_y+torso_len], color=shirt, lw=14, solid_capstyle='round', zorder=5)
    # neck
    ax.plot([x,x],[hip_y+torso_len, hip_y+torso_len+0.08], color=skin, lw=6, solid_capstyle='round', zorder=5)
    # head
    head_c=(x, hip_y+torso_len+0.08+head_r)
    ax.add_patch(Circle(head_c, head_r, color=skin, zorder=6, ec='#e0b08a', lw=1))
    # hair
    ax.add_patch(Ellipse((head_c[0], head_c[1]+0.08), 0.36,0.22, color=hair, zorder=7))
    ax.add_patch(Circle((head_c[0]-0.16, head_c[1]+0.02),0.07,color=hair,zorder=7))
    # face
    eye_x = head_c[0]+0.06
    ax.add_patch(Circle((eye_x, head_c[1]+0.03),0.02,color='#333',zorder=8))
    ax.plot([eye_x+0.01, eye_x+0.08],[head_c[1]-0.05, head_c[1]-0.06], color='#333', lw=1.5, zorder=8)
    # cheek
    ax.add_patch(Circle((head_c[0]+0.02, head_c[1]-0.02),0.025,color='#f2a6a6',alpha=0.6,zorder=8))

    # front leg
    hip,knee,foot = leg_pts(1)
    ax.plot([hip[0],knee[0],foot[0]],[hip[1],knee[1],foot[1]], color='#3b82f6', lw=10, solid_capstyle='round', zorder=6)
    ax.add_patch(Ellipse((foot[0]+0.05, foot[1]-0.02),0.22,0.08,color=shoe,zorder=7))

    # front arm
    sh,el,ha = arm_pts(1)
    ax.plot([sh[0],el[0],ha[0]],[sh[1],el[1],ha[1]], color=shirt, lw=8, solid_capstyle='round', zorder=7)
    ax.add_patch(Circle((ha[0],ha[1]),0.05,color=skin,zorder=8))

    # motion lines
    for my in [0.2,0.5,0.8]:
        mx = x-0.5 - (i%5)*0.03
        ax.plot([mx, mx-0.25],[my+y0*0.2,my+y0*0.2], color='white', lw=2, alpha=0.35, zorder=2)

    # title / caption
    ax.text(0.5,0.95,'Animasi Orang Berjalan', transform=ax.transAxes, ha='center', va='top',
            fontsize=16, fontweight='bold', color='#1f2937',
            bbox=dict(boxstyle='round,pad=0.3', facecolor='white', alpha=0.7, edgecolor='none'))
    ax.text(0.02,0.02,f'frame {i+1}/{n}', transform=ax.transAxes, ha='left', va='bottom', fontsize=8, color='#374151', alpha=0.7)

    ax.set_xlim(-3.5,3.5)
    ax.set_ylim(-1.3,2.8)
    ax.set_aspect('equal')
    ax.axis('off')
    plt.tight_layout(pad=0)
    fig.savefig(f'{out}/frame_{i:04d}.png', facecolor=fig.get_facecolor())
    plt.close(fig)
    if i%30==0: print('rendered', i, '/', n)
print('done')
