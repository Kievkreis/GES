# Packs the Blender mesh dump and baked light into the files the 3D view loads.
import numpy as np, struct, cv2, sys
src = sys.argv[1] if len(sys.argv) > 1 else '/mnt/user-data/uploads/Ges'
d = np.load(f'{src}/expo_mesh.npz'); pos = d['pos']; uv = d['uv']
uv2 = np.stack([uv[:, 0], 1 - uv[:, 1]], 1)
mn = pos.min(0); ext = float((pos.max(0) - mn).max())
qp = np.round((pos - mn) / ext * 65535).astype(np.uint16); qu = np.round(np.clip(uv2, 0, 1) * 65535).astype(np.uint16)
uniq, inv = np.unique(np.concatenate([qp, qu], 1), axis=0, return_inverse=True); I = inv.reshape(-1).astype(np.uint32)
P = np.ascontiguousarray(uniq[:, :3]); U = np.ascontiguousarray(uniq[:, 3:])
pad = lambda b: b + b'\0' * ((4 - len(b) % 4) % 4)
blob = struct.pack('<4sII4f', b'VEXP', len(P), len(I), mn[0], mn[1], mn[2], ext) + pad(P.tobytes()) + pad(U.tobytes()) + I.tobytes()
open('public/model/expo.bin', 'wb').write(blob)
a = cv2.imread(f'{src}/expo_bake.png'); mask = (a.max(2) > 6).astype(np.uint8)
den = cv2.bilateralFilter(a, 7, 28, 4).astype(np.float32)
# burnt-out lemon glow becomes a warmer amber
b_, g_, r_ = den[..., 0], den[..., 1], den[..., 2]; hot = np.clip((np.minimum(r_, g_) - b_ - 60) / 120, 0, 1)
den[..., 1] = g_ * (1 - 0.17 * hot); den = np.clip(den, 0, 255).astype(np.uint8); den[mask == 0] = 0
out = den.copy(); k = np.ones((3, 3), np.uint8)
for i in range(8):
    dil = cv2.dilate(out, k); m2 = cv2.dilate(mask, k); grow = (m2 == 1) & (mask == 0); out[grow] = dil[grow]; mask = m2
cv2.imwrite('public/model/expo-light.webp', cv2.resize(out, (2048, 2048), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 82])
print('verts', len(P), 'tris', len(I) // 3, 'bin', len(blob))
