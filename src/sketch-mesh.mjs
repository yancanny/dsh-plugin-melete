// Decode Melete .mesh.gz payloads after gzip. Matches the offline preview.
export function decodeSketchMesh(data) {
  let off = 0
  const next = () => {
    let val = 0
    let shift = 0
    let bite = 0
    do {
      bite = data[off++]
      val |= (bite & 127) << shift
      shift += 7
    } while (bite & 128)
    return val >>> 0
  }
  const count = next()
  const length = next()
  const size = count * 3
  const q = new Float32Array(size)
  const n = new Float32Array(size)
  const t = new Uint32Array(length)
  for (let axis = 0; axis < 3; axis++) {
    let last = 0
    for (let i = axis; i < size; i += 3) {
      const code = next()
      last += (code >>> 1) ^ -(code & 1)
      q[i] = last / 32
    }
  }
  let max = -1
  for (let i = 0; i < t.length; i++) {
    const index = max + 1 - next()
    if (index > max) max = index
    t[i] = index * 3
  }
  for (let i = 0; i < t.length; i += 3) {
    const u = t[i]
    const v = t[i + 1]
    const w = t[i + 2]
    const ax = q[v] - q[u]
    const ay = q[v + 1] - q[u + 1]
    const az = q[v + 2] - q[u + 2]
    const bx = q[w] - q[u]
    const by = q[w + 1] - q[u + 1]
    const bz = q[w + 2] - q[u + 2]
    const nx = ay * bz - az * by
    const ny = az * bx - ax * bz
    const nz = ax * by - ay * bx
    const mag = Math.hypot(nx, ny, nz) || 1
    n[u] += nx / mag
    n[u + 1] += ny / mag
    n[u + 2] += nz / mag
    n[v] += nx / mag
    n[v + 1] += ny / mag
    n[v + 2] += nz / mag
    n[w] += nx / mag
    n[w + 1] += ny / mag
    n[w + 2] += nz / mag
  }
  for (let i = 0; i < n.length; i += 3) {
    const mag = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1
    n[i] /= mag
    n[i + 1] /= mag
    n[i + 2] /= mag
  }
  return { q, n, t, vertices: count, faces: length / 3 }
}

export function hashSketch(seed) {
  let hash = 2166136261
  for (const ch of String(seed || '')) {
    hash ^= ch.codePointAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function paintSketch(canvas, mesh, { yaw = 0, pitch = 0.1, mode = 'plaster', quick = false, slices = false } = {}) {
  const ctx = canvas.getContext('2d')
  const viewW = canvas.clientWidth || 320
  const viewH = canvas.clientHeight || 280
  if (!viewW || !viewH || !mesh) return
  const cap = quick ? 280 : mode === 'plaster' ? 420 : 520
  const ratio = Math.min(quick ? 0.7 : 1.15, cap / Math.min(viewW, viewH))
  const w = Math.max(80, Math.round(viewW * ratio))
  const h = Math.max(80, Math.round(viewH * ratio))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const { q, n, t } = mesh
  const scale = (Math.min(w, h) / 270)
  const cx = Math.cos(yaw)
  const sx = Math.sin(yaw)
  const cy = Math.cos(pitch)
  const sy = Math.sin(pitch)
  if (mode !== 'plaster') {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = mode === 'night' ? '#0e1218' : '#f4efe4'
    ctx.fillRect(0, 0, w, h)
    const ink = mode === 'night' ? '#f0d7a4' : '#2a2620'
    ctx.fillStyle = ink
    ctx.strokeStyle = ink
    const step = quick ? 9 : 3
    const dots = mesh.points || (mesh.points = samplePoints(q, t, mode === 'night' ? 2800 : 4200))
    for (let i = 0; i < dots.length; i += step) {
      const x = dots[i]
      const y = dots[i + 1]
      const z = dots[i + 2]
      const a = x * sx + z * cx
      const px = w / 2 + scale * (x * cx - z * sx)
      const py = h / 2 - scale * (y * cy - a * sy)
      ctx.globalAlpha = mode === 'night' ? 0.72 : 0.55
      ctx.fillRect(px, py, quick ? 1.2 : 1.6, quick ? 1.2 : 1.6)
    }
    ctx.globalAlpha = 1
    if (slices) strokeSlices(ctx, q, t, w, h, scale, yaw, pitch, mode === 'night')
    return
  }
  const p = new Float32Array(q.length)
  const light = new Float32Array(q.length / 3)
  const lx = -0.55
  const inv = 1 / Math.hypot(lx, 0.66, 0.5)
  for (let i = 0, v = 0; i < q.length; i += 3, v++) {
    const a = q[i] * sx + q[i + 2] * cx
    p[i] = w / 2 + scale * (q[i] * cx - q[i + 2] * sx)
    p[i + 1] = h / 2 - scale * (q[i + 1] * cy - a * sy)
    p[i + 2] = scale * (q[i + 1] * sy + a * cy)
    const nx = n[i] * cx - n[i + 2] * sx
    const k = n[i] * sx + n[i + 2] * cx
    const ny = n[i + 1] * cy - k * sy
    const nz = n[i + 1] * sy + k * cy
    const d = (nx * lx + ny * 0.66 + nz * 0.5) * inv
    light[v] = 0.34 + 0.62 * Math.pow(Math.max(0, (d + 0.28) / 1.28), 0.8)
  }
  const depth = new Float32Array(w * h).fill(-9999)
  const tone = new Float32Array(w * h)
  for (let i = 0; i < t.length; i += 3) {
    const u = t[i]
    const v = t[i + 1]
    const m = t[i + 2]
    const x = p[u]
    const y = p[u + 1]
    const ax = p[v] - x
    const ay = p[v + 1] - y
    const bx = p[m] - x
    const by = p[m + 1] - y
    const det = ax * by - bx * ay
    if (Math.abs(det) < 1e-6) continue
    const x0 = Math.max(0, Math.ceil(x + Math.min(0, ax, bx)))
    const x1 = Math.min(w - 1, x + Math.max(0, ax, bx))
    const y0 = Math.max(0, Math.ceil(y + Math.min(0, ay, by)))
    const y1 = Math.min(h - 1, y + Math.max(0, ay, by))
    const lu = light[u / 3]
    const lv = light[v / 3]
    const lm = light[m / 3]
    for (let yy = y0; yy <= y1; yy++) {
      for (let xx = x0; xx <= x1; xx++) {
        const s = ((xx - x) * by - (yy - y) * bx) / det
        const f = ((yy - y) * ax - (xx - x) * ay) / det
        if (s < 0 || f < 0 || s + f > 1) continue
        const z = (1 - s - f) * p[u + 2] + s * p[v + 2] + f * p[m + 2]
        const off = yy * w + xx
        if (depth[off] >= z) continue
        depth[off] = z
        tone[off] = (1 - s - f) * lu + s * lv + f * lm
      }
    }
  }
  const image = ctx.createImageData(w, h)
  for (let i = 0; i < depth.length; i++) {
    if (depth[i] < -999) continue
    const val = Math.max(0, Math.min(1, tone[i]))
    const j = i * 4
    image.data[j] = 236 * val + 18
    image.data[j + 1] = 232 * val + 16
    image.data[j + 2] = 224 * val + 14
    image.data[j + 3] = 255
  }
  ctx.putImageData(image, 0, 0)
  if (slices) strokeSlices(ctx, q, t, w, h, scale, yaw, pitch, false)
}

function samplePoints(q, t, count) {
  const out = new Float32Array(count * 3)
  const stride = Math.max(3, Math.floor(t.length / count) * 3)
  let n = 0
  for (let i = 0; i < t.length && n < count; i += stride) {
    const u = t[i]
    out[n * 3] = q[u]
    out[n * 3 + 1] = q[u + 1]
    out[n * 3 + 2] = q[u + 2]
    n++
  }
  return out
}

function strokeSlices(ctx, q, t, w, h, scale, yaw, pitch, night) {
  ctx.save()
  ctx.strokeStyle = night ? 'rgba(240,215,164,.45)' : 'rgba(40,48,42,.35)'
  ctx.lineWidth = 1
  ctx.beginPath()
  const bands = 18
  let minY = Infinity
  let maxY = -Infinity
  for (let i = 1; i < q.length; i += 3) {
    if (q[i] < minY) minY = q[i]
    if (q[i] > maxY) maxY = q[i]
  }
  const cx = Math.cos(yaw)
  const sx = Math.sin(yaw)
  const cy = Math.cos(pitch)
  const sy = Math.sin(pitch)
  for (let band = 1; band < bands; band++) {
    const y = minY + (maxY - minY) * (band / bands)
    for (let i = 0; i < t.length; i += 12) {
      const u = t[i]
      const a = q[u] * sx + q[u + 2] * cx
      const px = w / 2 + scale * (q[u] * cx - q[u + 2] * sx)
      const py = h / 2 - scale * (y * cy - a * sy)
      ctx.moveTo(px - 1.5, py)
      ctx.lineTo(px + 1.5, py)
    }
  }
  ctx.stroke()
  ctx.restore()
}
