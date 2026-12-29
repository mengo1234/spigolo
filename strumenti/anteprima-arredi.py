# python strumenti/anteprima-arredi.py triangoli.bin foto.png camX camY camZ mirX mirY mirZ campo   (Pillow e numpy; ombreggiatura semplice, niente disegni)
import sys, numpy as np
from PIL import Image
f, out, *n = sys.argv[1:]; n = [float(v) for v in n]; W, H = 900, 640
T = np.fromfile(f, np.float32).reshape(-1, 3, 10); c, m = np.array(n[:3]), np.array(n[3:6]); z = m - c; z /= np.linalg.norm(z); x = np.cross(z, [0, 1, 0]); x /= np.linalg.norm(x); y = np.cross(x, z)
k = H / 2 / np.tan(np.radians(n[6]) / 2); P = T[:, :, :3] - c; V = np.stack([P @ x, P @ y, P @ z], -1); ok = (V[:, :, 2] > 0.02).all(1) & (T[:, 0, 9] != 1); T, V = T[ok], V[ok]
S = np.stack([W / 2 + V[..., 0] / V[..., 2] * k, H / 2 - V[..., 1] / V[..., 2] * k], -1); A = np.zeros((H, W, 3)) + [.62, .7, .8]; Z = np.full((H, W), 1e9); sole = np.array([.45, .7, .55]); sole /= np.linalg.norm(sole)
for t, v, s in zip(T, V, S):
    e, g = s[1] - s[0], s[2] - s[0]; d = e[0] * g[1] - e[1] * g[0]
    if d >= -1e-6: continue  # di spalle
    a, b = np.floor(s.min(0)).astype(int), np.ceil(s.max(0)).astype(int); x0, y0, x1, y1 = max(a[0], 0), max(a[1], 0), min(b[0], W - 1), min(b[1], H - 1)
    if x1 < x0 or y1 < y0: continue
    X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); X = X - s[0, 0]; Y = Y - s[0, 1]; u = (X * g[1] - Y * g[0]) / d; w = (e[0] * Y - e[1] * X) / d; q = 1 - u - w; i = (u >= 0) & (w >= 0) & (q >= 0)
    if not i.any(): continue
    iz = q / v[0, 2] + u / v[1, 2] + w / v[2, 2]; zz = 1 / iz; B = Z[y0:y1 + 1, x0:x1 + 1]; i &= zz < B
    if not i.any(): continue
    B[i] = zz[i]; N = q[i][:, None] * t[0, 3:6] + u[i][:, None] * t[1, 3:6] + w[i][:, None] * t[2, 3:6]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; K = q[i][:, None] * t[0, 6:9] + u[i][:, None] * t[1, 6:9] + w[i][:, None] * t[2, 6:9]
    A[y0:y1 + 1, x0:x1 + 1][i] = K if t[0, 9] == 2 else K * (.35 + .25 * N[:, 1:2] + 1.3 * np.clip(N @ sole, 0, 1)[:, None])
Image.fromarray((np.clip(A, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save(out)
