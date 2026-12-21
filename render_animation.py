import os, math
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d.art3d import Poly3DCollection

out_dir = 'frames'
os.makedirs(out_dir, exist_ok=True)

# Cube vertices and faces
v = np.array([[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
              [-1,-1, 1],[1,-1, 1],[1,1, 1],[-1,1, 1]], dtype=float)
faces_idx = [[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,3,7,4]]
face_colors = ['#FF6B6B','#4ECDC4','#45B7D1','#FFA07A','#98D8C8','#F7DC6F']

fps = 30
duration = 3
nframes = fps * duration

for i in range(nframes):
    t = i / nframes
    angle = 2 * math.pi * t
    # rotation around Z and Y
    cz, sz = math.cos(angle), math.sin(angle)
    cy, sy = math.cos(angle*0.7), math.sin(angle*0.7)
    Rz = np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
    Ry = np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])
    R = Ry @ Rz
    vr = (R @ v.T).T
    # bobbing
    vr[:,2] += 0.3 * math.sin(2*math.pi*t)

    fig = plt.figure(figsize=(6,6), dpi=120, facecolor='#0f172a')
    ax = fig.add_subplot(111, projection='3d', facecolor='#0f172a')
    polys = [[vr[idx] for idx in face] for face in faces_idx]
    coll = Poly3DCollection(polys, facecolors=face_colors, edgecolors='#111827', linewidths=1.2, alpha=0.95)
    ax.add_collection3d(coll)
    lim = 1.8
    ax.set_xlim(-lim, lim); ax.set_ylim(-lim, lim); ax.set_zlim(-lim, lim)
    ax.set_axis_off()
    ax.view_init(elev=20, azim=30)
    ax.set_title('Simple 3D Cube Animation (3s)', color='white', fontsize=12, pad=10)
    # subtle floor grid effect via text
    ax.text2D(0.5, 0.02, f'frame {i+1}/{nframes}', transform=ax.transAxes,
              ha='center', color='#94a3b8', fontsize=8)
    plt.tight_layout()
    fig.savefig(f'{out_dir}/frame_{i:04d}.png', facecolor=fig.get_facecolor())
    plt.close(fig)
    if i % 30 == 0:
        print(f'rendered {i}/{nframes}')
print('done frames')
