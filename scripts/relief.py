"""Coarse open elevation sampling from AWS Terrain Tiles (Terrarium)."""
from bisect import bisect_left, bisect_right
from collections import deque
import math

from PIL import Image

import sources

REGISTRY_URL = 'https://registry.opendata.aws/terrain-tiles/'
TILE_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
MAX_TILES = 16
TILE_LIMIT_MIB = 2
MAX_GRID_POINTS = 26000
R_EARTH = 6371000.0
M_PER_DEG = R_EARTH * math.pi / 180.0
MAX_LAT = 85.05112878
_RESAMPLE_NEAREST = getattr(Image, 'Resampling', Image).NEAREST


def _lat_to_ty(lat, n):
    lat_c = max(-MAX_LAT, min(MAX_LAT, lat))
    rad = math.radians(lat_c)
    y = (1.0 - math.asinh(math.tan(rad)) / math.pi) * 0.5 * n
    return max(0.0, min(n - 1e-9, y))


def _tile_range(lon_min, lat_min, lon_max, lat_max, zoom):
    n = 1 << zoom
    tx0 = math.floor((lon_min + 180.0) / 360.0 * n)
    tx1 = math.floor((lon_max + 180.0) / 360.0 * n)
    if tx1 - tx0 + 1 > n:
        tx0, tx1 = 0, n - 1
    ty0 = max(0, min(n - 1, math.floor(_lat_to_ty(lat_max, n))))
    ty1 = max(0, min(n - 1, math.floor(_lat_to_ty(lat_min, n))))
    return tx0, ty0, tx1, ty1


def _tile_count(tr):
    return (tr[2] - tr[0] + 1) * (tr[3] - tr[1] + 1)


def _choose_base_layer(lon_min, lat_min, lon_max, lat_max, is_district):
    max_z = 13 if is_district else 12
    min_z = 6 if is_district else 5
    for z in range(max_z, min_z - 1, -1):
        tr = _tile_range(lon_min, lat_min, lon_max, lat_max, z)
        if _tile_count(tr) <= MAX_TILES:
            return z, tr
    z = min_z
    return z, _tile_range(lon_min, lat_min, lon_max, lat_max, z)


def _choose_core_layer(base_z, rem, c_lon, c_lat, cos_lat0, bbox_ll, span):
    if rem < 4 or base_z > 10:
        return None
    lon_min, lat_min, lon_max, lat_max = bbox_ll
    for z in (min(12, base_z + 2), base_z + 1):
        if z <= base_z:
            continue
        for radius in (18000.0, 14000.0, 12000.0, 10000.0, 8000.0):
            r = min(radius, span * 0.28)
            dlat = r / M_PER_DEG
            dlon = r / (M_PER_DEG * cos_lat0)
            tr = _tile_range(
                max(lon_min, c_lon - dlon), max(lat_min, c_lat - dlat),
                min(lon_max, c_lon + dlon), min(lat_max, c_lat + dlat), z
            )
            if _tile_count(tr) <= rem:
                return z, tr
    return None


def _load_layer(args, zoom, tr, urls_out):
    n = 1 << zoom
    tx0, ty0, tx1, ty1 = tr
    tiles = {}
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            wx = tx % n
            url = TILE_URL.format(z=zoom, x=wx, y=ty)
            fname = f'terrarium-{zoom}-{wx}-{ty}.png'
            path = sources.fetch(args, url, fname, TILE_LIMIT_MIB)
            with Image.open(path) as img:
                rgb = img.convert('RGB')
                if rgb.size != (256, 256):
                    rgb = rgb.resize((256, 256), _RESAMPLE_NEAREST)
                tiles[(wx, ty)] = rgb.tobytes()
            urls_out.append(url)
    return {'zoom': zoom, 'range': tr, 'tiles': tiles}


def _sample_layer(layer, lon, lat, margin=0.0, clamp=False):
    n = 1 << layer['zoom']
    xf = (lon + 180.0) / 360.0 * n
    yf = _lat_to_ty(lat, n)
    tx0, ty0, tx1, ty1 = layer['range']
    if not clamp and (xf < tx0 + margin or xf > tx1 + 1.0 - margin or yf < ty0 + margin or yf > ty1 + 1.0 - margin):
        return None
    mw = (tx1 - tx0 + 1) * 256
    mh = (ty1 - ty0 + 1) * 256
    gx = max(0.0, min(mw - 1.0, (xf - tx0) * 256.0 - 0.5))
    gy = max(0.0, min(mh - 1.0, (yf - ty0) * 256.0 - 0.5))
    ix0 = int(gx)
    iy0 = int(gy)
    ix1 = min(ix0 + 1, mw - 1)
    iy1 = min(iy0 + 1, mh - 1)
    fx = gx - ix0
    fy = gy - iy0
    tiles = layer['tiles']

    def elev(ix, iy):
        tx = tx0 + (ix >> 8)
        ty = ty0 + (iy >> 8)
        buf = tiles[(tx % n, ty)]
        off = (((iy & 255) << 8) | (ix & 255)) * 3
        return (buf[off] * 256.0 + buf[off + 1] + buf[off + 2] / 256.0) - 32768.0

    e00 = elev(ix0, iy0)
    e10 = elev(ix1, iy0)
    e01 = elev(ix0, iy1)
    e11 = elev(ix1, iy1)
    return (e00 * (1.0 - fx) + e10 * fx) * (1.0 - fy) + (e01 * (1.0 - fx) + e11 * fx) * fy


def _make_axis(lo, hi, center, is_district, scale=1.0):
    span = hi - lo
    if is_district or span <= 26000.0:
        target = max(25.0, span / (76.0 if is_district else 96.0)) * scale
        n = max(24, min(96 if is_district else 112, int(round(span / target)) + 1))
        step = span / (n - 1)
        pts = [lo + i * step for i in range(n - 1)] + [hi]
    else:
        core_r = min(16000.0, span * 0.28)
        c = max(lo, min(hi, center))
        c0 = max(lo, c - core_r)
        c1 = min(hi, c + core_r)
        core_step = 340.0 * scale
        max_step = 1150.0 * scale
        core_span = c1 - c0
        n_core = max(2, int(round(core_span / core_step)) + 1)
        step = core_span / (n_core - 1) if n_core > 1 else core_span
        mid = [c0 + i * step for i in range(n_core)]
        mid[0], mid[-1] = c0, c1

        left_pts = []
        pos, s = c0, step
        while pos - s > lo + s * 0.35:
            s = min(max_step, s * 1.12)
            pos -= s
            if pos <= lo + s * 0.35:
                break
            left_pts.append(pos)
        if c0 > lo + 1e-6:
            left_pts.append(lo)
        left_pts.reverse()

        right_pts = []
        pos, s = c1, step
        while pos + s < hi - s * 0.35:
            s = min(max_step, s * 1.12)
            pos += s
            if pos >= hi - s * 0.35:
                break
            right_pts.append(pos)
        if c1 < hi - 1e-6:
            right_pts.append(hi)
        pts = left_pts + mid + right_pts

    rounded = [round(v, 1) for v in pts]
    clean = [rounded[0]]
    for v in rounded[1:]:
        if v > clean[-1]:
            clean.append(v)
    if len(clean) < 2:
        return [round(lo, 1), round(hi, 1)]
    return clean


def _build_axes(left, top, right, bottom, cx, cz, is_district):
    xs = _make_axis(left, right, cx, is_district, 1.0)
    zs = _make_axis(top, bottom, cz, is_district, 1.0)
    if len(xs) * len(zs) > MAX_GRID_POINTS:
        factor = math.sqrt((len(xs) * len(zs)) / float(MAX_GRID_POINTS)) * 1.04
        xs = _make_axis(left, right, cx, is_district, factor)
        zs = _make_axis(top, bottom, cz, is_district, factor)
    return xs, zs


def _rasterize_polygons(polygons, xs, zs):
    nx, nz = len(xs), len(zs)
    mask = bytearray(nx * nz)
    for poly in polygons or ():
        if not poly or not poly[0]:
            continue
        x_lo = z_lo = math.inf
        x_hi = z_hi = -math.inf
        for ring in poly:
            for pt in ring:
                x, z = pt[0], pt[1]
                if x < x_lo: x_lo = x
                if x > x_hi: x_hi = x
                if z < z_lo: z_lo = z
                if z > z_hi: z_hi = z
        iz0 = bisect_left(zs, z_lo)
        iz1 = bisect_right(zs, z_hi)
        ix0 = bisect_left(xs, x_lo)
        ix1 = bisect_right(xs, x_hi)
        if iz0 >= iz1 or ix0 >= ix1:
            continue
        rows = [[] for _ in range(iz1 - iz0)]
        for ring in poly:
            m = len(ring)
            if m < 3:
                continue
            x1, z1 = ring[m - 1][0], ring[m - 1][1]
            for k in range(m):
                x2, z2 = ring[k][0], ring[k][1]
                if z1 != z2:
                    za, zb = (z1, z2) if z1 < z2 else (z2, z1)
                    r0 = max(iz0, bisect_left(zs, za))
                    r1 = min(iz1, bisect_left(zs, zb))
                    slope = (x2 - x1) / (z2 - z1)
                    for iz in range(r0, r1):
                        rows[iz - iz0].append(x1 + (zs[iz] - z1) * slope)
                x1, z1 = x2, z2
        for off, hits in enumerate(rows):
            if not hits:
                continue
            hits.sort()
            row_base = (iz0 + off) * nx
            h_len = len(hits)
            hi = 0
            inside = False
            for ix in range(ix0, ix1):
                xv = xs[ix]
                while hi < h_len and hits[hi] <= xv:
                    inside = not inside
                    hi += 1
                if inside:
                    mask[row_base + ix] = 1
    return mask


def _mark_rivers(roads, xs, zs, water_mask):
    nx, nz = len(xs), len(zs)
    for road in roads or ():
        if len(road) < 3 or road[0] != 7:
            continue
        pad = max(float(road[1]) * 0.6, 20.0)
        pad2 = pad * pad
        path = road[2]
        for j in range(1, len(path)):
            x1, z1 = path[j - 1][0], path[j - 1][1]
            x2, z2 = path[j][0], path[j][1]
            dx, dz = x2 - x1, z2 - z1
            l2 = dx * dx + dz * dz
            iz0 = bisect_left(zs, min(z1, z2) - pad)
            iz1 = bisect_right(zs, max(z1, z2) + pad)
            ix0 = bisect_left(xs, min(x1, x2) - pad)
            ix1 = bisect_right(xs, max(x1, x2) + pad)
            for iz in range(iz0, iz1):
                zv = zs[iz]
                row = iz * nx
                for ix in range(ix0, ix1):
                    xv = xs[ix]
                    if l2 > 0.0:
                        t = ((xv - x1) * dx + (zv - z1) * dz) / l2
                        if t < 0.0: t = 0.0
                        elif t > 1.0: t = 1.0
                        px, pz = x1 + t * dx, z1 + t * dz
                    else:
                        px, pz = x1, z1
                    ddx, ddz = xv - px, zv - pz
                    if ddx * ddx + ddz * ddz <= pad2:
                        water_mask[row + ix] = 1


def _percentile(sorted_vals, q):
    if not sorted_vals:
        return 0.0
    pos = max(0.0, min(1.0, q)) * (len(sorted_vals) - 1)
    lo = int(math.floor(pos))
    hi = min(len(sorted_vals) - 1, lo + 1)
    frac = pos - lo
    return sorted_vals[lo] * (1.0 - frac) + sorted_vals[hi] * frac


def _prune_specks(h, nx, nz, min_peak):
    if min_peak <= 0.0:
        return
    total = nx * nz
    seen = bytearray(total)
    for start in range(total):
        if seen[start] or h[start] <= 0.0:
            continue
        comp = [start]
        seen[start] = 1
        peak = h[start]
        q = deque([start])
        while q:
            cur = q.popleft()
            iz, ix = divmod(cur, nx)
            if ix > 0:
                nb = cur - 1
                if not seen[nb] and h[nb] > 0.0:
                    seen[nb] = 1; comp.append(nb); q.append(nb)
                    if h[nb] > peak: peak = h[nb]
            if ix + 1 < nx:
                nb = cur + 1
                if not seen[nb] and h[nb] > 0.0:
                    seen[nb] = 1; comp.append(nb); q.append(nb)
                    if h[nb] > peak: peak = h[nb]
            if iz > 0:
                nb = cur - nx
                if not seen[nb] and h[nb] > 0.0:
                    seen[nb] = 1; comp.append(nb); q.append(nb)
                    if h[nb] > peak: peak = h[nb]
            if iz + 1 < nz:
                nb = cur + nx
                if not seen[nb] and h[nb] > 0.0:
                    seen[nb] = 1; comp.append(nb); q.append(nb)
                    if h[nb] > peak: peak = h[nb]
        if peak < min_peak:
            for idx in comp:
                h[idx] = 0.0


def attach(args, data):
    """Download/cache capped Terrarium DEM tiles and attach coarse relief grid as data['dem'].

    Reuses sources.fetch (honors --offline). Degrades to flat terrain on any fetch/decode error.
    """
    origin = data.get('origin')
    bbox = data.get('bbox')
    if not origin or len(origin) != 2 or not bbox or len(bbox) != 4:
        print('Relief: skipped (missing origin or bbox).', flush=True)
        return None
    lon0, lat0 = float(origin[0]), float(origin[1])
    left, top, right, bottom = (float(v) for v in bbox)
    if not all(math.isfinite(v) for v in (lon0, lat0, left, top, right, bottom)):
        print('Relief: skipped (invalid coordinates).', flush=True)
        return None
    if right <= left or bottom <= top:
        print('Relief: skipped (empty bbox).', flush=True)
        return None

    cos_lat0 = max(1e-6, math.cos(math.radians(lat0)))
    lon_min = lon0 + left / (M_PER_DEG * cos_lat0)
    lon_max = lon0 + right / (M_PER_DEG * cos_lat0)
    lat_min = lat0 - bottom / M_PER_DEG
    lat_max = lat0 - top / M_PER_DEG
    span = max(right - left, bottom - top)

    is_district = (
        data.get('scope') == 'district'
        or data.get('source') == 'district'
        or (not getattr(args, 'whole_city', False) and bool(getattr(args, 'area', None)))
    )

    base_z, base_tr = _choose_base_layer(lon_min, lat_min, lon_max, lat_max, is_district)
    base_count = _tile_count(base_tr)
    if base_count > MAX_TILES:
        print(f'Relief: degraded to flat terrain (tile budget {base_count} > {MAX_TILES}).', flush=True)
        return None

    center = data.get('center') or [0.0, 0.0]
    cx = float(center[0]) if len(center) >= 2 and math.isfinite(center[0]) else (left + right) * 0.5
    cz = float(center[1]) if len(center) >= 2 and math.isfinite(center[1]) else (top + bottom) * 0.5
    c_lon = lon0 + cx / (M_PER_DEG * cos_lat0)
    c_lat = lat0 - cz / M_PER_DEG

    core_plan = None
    if not is_district:
        core_plan = _choose_core_layer(
            base_z, MAX_TILES - base_count, c_lon, c_lat, cos_lat0,
            (lon_min, lat_min, lon_max, lat_max), span
        )

    tile_urls = []
    decode_errs = (ValueError, OSError, EOFError, Image.DecompressionBombError)
    try:
        base_layer = _load_layer(args, base_z, base_tr, tile_urls)
    except decode_errs as exc:
        print(f'Relief: degraded to flat terrain ({exc})', flush=True)
        return None

    core_layer = None
    if core_plan is not None:
        core_z, core_tr = core_plan
        core_urls = []
        try:
            core_layer = _load_layer(args, core_z, core_tr, core_urls)
            tile_urls.extend(core_urls)
        except decode_errs as exc:
            print(f'Relief: core refinement skipped, using base tiles ({exc})', flush=True)
            core_layer = None

    xs, zs = _build_axes(left, top, right, bottom, cx, cz, is_district)
    nx, nz = len(xs), len(zs)
    total = nx * nz
    lons = [lon0 + x / (M_PER_DEG * cos_lat0) for x in xs]
    lats = [lat0 - z / M_PER_DEG for z in zs]

    raw = [0.0] * total
    margin = 1.0 / 256.0
    idx = 0
    for iz in range(nz):
        lat = lats[iz]
        for ix in range(nx):
            lon = lons[ix]
            val = _sample_layer(core_layer, lon, lat, margin, False) if core_layer else None
            if val is None:
                val = _sample_layer(base_layer, lon, lat, 0.0, True)
            raw[idx] = val if (val is not None and math.isfinite(val)) else 0.0
            idx += 1

    boundary = data.get('boundary')
    in_bound = _rasterize_polygons(boundary, xs, zs) if boundary else bytearray([1] * total)
    in_vals = [raw[i] for i in range(total) if in_bound[i]]
    if not in_vals:
        in_vals = list(raw)
    in_vals.sort()
    raw_min, raw_max = in_vals[0], in_vals[-1]

    water_polys = [a[2] for a in (data.get('areas') or ()) if len(a) >= 3 and a[0] == 'w']
    water_mask = _rasterize_polygons(water_polys, xs, zs) if water_polys else bytearray(total)
    _mark_rivers(data.get('roads'), xs, zs, water_mask)

    if is_district:
        base_m = _percentile(in_vals, 0.15)
        floor_m = 12.0
        knee_m = 10.0
        gain = 1.0
        min_peak = 4.0
        scale = 10
    else:
        p10 = _percentile(in_vals, 0.10)
        p30 = _percentile(in_vals, 0.30)
        base_m = p30 if (p30 - p10) <= 35.0 else (p10 + 18.0)
        floor_m = 20.0
        knee_m = 14.0
        gain = max(1.15, min(1.60, 1.15 + (span - 15000.0) / 140000.0 * 0.45))
        min_peak = 8.0
        scale = 2

    thresh = base_m + floor_m
    h = [0.0] * total
    for i in range(total):
        if water_mask[i]:
            continue
        u = raw[i] - thresh
        if u > 0.0:
            h[i] = (u * u / (u + knee_m)) * gain

    _prune_specks(h, nx, nz, min_peak)

    h_int = [int(round(v * scale)) for v in h]
    max_in = 0
    for i in range(total):
        if in_bound[i] and h_int[i] > max_in:
            max_in = h_int[i]
    max_h = max_in / float(scale)

    dem = {
        'version': 1,
        'source': 'AWS Terrain Tiles (Terrarium)',
        'url': REGISTRY_URL,
        'tileTemplate': TILE_URL,
        'tiles': tile_urls,
        'zoom': base_z,
        'detailZoom': core_layer['zoom'] if core_layer else None,
        'tileCount': len(tile_urls),
        'unit': 'm',
        'base': round(base_m, 1),
        'floor': round(floor_m, 1),
        'gain': round(gain, 2),
        'rawMin': round(raw_min, 1),
        'rawMax': round(raw_max, 1),
        'maxH': round(max_h, 1),
        'nx': nx,
        'nz': nz,
        'scale': scale,
        'xs': xs,
        'zs': zs,
        'h': h_int,
    }
    data['dem'] = dem
    z_label = f'{base_z}+{core_layer["zoom"]}' if core_layer else str(base_z)
    print(
        f'Relief: z={z_label} tiles={len(tile_urls)} grid={nx}x{nz} '
        f'raw={raw_min:.0f}..{raw_max:.0f}m maxH={max_h:.1f}m',
        flush=True,
    )
    return dem
