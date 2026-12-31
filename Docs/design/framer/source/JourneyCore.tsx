import { motionValue } from "framer"

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
export const ss = (a: number, b: number, x: number) => {
    const t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)
}
const TAU = Math.PI * 2
const fr = (x: number) => x - Math.floor(x)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const hsh = (a: number, b: number) => fr(Math.sin(a * 127.1 + b * 311.7) * 43758.5453)
const gauss = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2))

// ---------------------------------------------------------------- scroll film
// One smoothed clock for the whole page. Grains and text both read it.
export const SCENE_COUNT = 22
export const FADE = 0.45 // screens of scroll either side of a cut spent travelling
export const film = {
    t: Array.from({ length: SCENE_COUNT }, () => motionValue(0)),
    index: 0, // scene in front
    vel: 0, // screens per second, smoothed
    total: motionValue(0),
    chapter: motionValue(0),
    spans: [] as number[],
}
const sections = new Map<HTMLElement, number>()
const frames = new Set<(now: number) => void>()
let raf = 0
let pos = -1
let last = 0

export function reduced() {
    return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches
}

function tick(now: number) {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    const y = window.scrollY
    const calm = reduced()
    if (pos < 0 || calm) pos = y
    const before = pos
    pos += (y - pos) * (1 - Math.exp(-dt * 9))
    if (Math.abs(y - pos) < 0.2) pos = y
    const vh = window.innerHeight || 1
    film.vel += ((pos - before) / vh / dt - film.vel) * 0.15
    const list = [...sections.entries()]
        .filter(([el]) => el.offsetHeight > 0)
        .map(([el, span]) => ({ top: el.getBoundingClientRect().top + y, len: (span / 100) * vh, span }))
        .sort((a, b) => a.top - b.top)
    if (list.length) {
        film.spans = list.map((s) => s.span / 100)
        let idx = 0
        list.forEach((s, i) => {
            const t = (pos - s.top) / s.len
            if (t >= 0) idx = i
            film.t[i]?.set(clamp(t))
        })
        film.index = idx
        film.chapter.set(idx)
        const end = list[list.length - 1]
        film.total.set(clamp(pos / (end.top + end.len)))
    }
    frames.forEach((f) => f(now))
}

export function joinFilm(el: HTMLElement, span: number) {
    sections.set(el, span)
    if (!raf) raf = requestAnimationFrame(tick)
    return () => {
        sections.delete(el)
        if (!sections.size && !frames.size) {
            cancelAnimationFrame(raf)
            raf = 0
        }
    }
}
export function sceneIndex(el: HTMLElement) {
    return [...sections.keys()]
        .filter((e) => e.offsetHeight > 0)
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
        .indexOf(el)
}
// Where on the page a scene starts, so the menu can jump to it.
export function sceneTop(i: number) {
    const tops = [...sections.keys()].filter((e) => e.offsetHeight > 0).map((e) => e.getBoundingClientRect().top + window.scrollY)
    return tops.sort((a, b) => a - b)[i] ?? 0
}
export function onFrame(f: (now: number) => void) {
    frames.add(f)
    if (!raf) raf = requestAnimationFrame(tick)
    return () => void frames.delete(f)
}

// ----------------------------------------------------------------- formations
// Each returns a position in a -1..1 box, a size and a brightness for grain k.
// t is that scene's scroll progress, so every picture is a function of scroll.
type O = { x: number; y: number; s: number; b: number }
type R = { a: number; b: number; c: number; d: number }
type Form = (k: number, q: number, r: R, t: number, o: O) => void

function turn(o: O, x: number, y: number, z: number, rx: number, ry: number) {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx)
    const x1 = x * cy + z * sy
    const z1 = z * cy - x * sy
    const y1 = y * cx - z1 * sx
    const z2 = z1 * cx + y * sx
    const p = 3.4 / (3.4 + z2)
    o.x = x1 * p
    o.y = y1 * p
    o.s = p
    o.b *= clamp(1.02 - z2 * 0.42, 0.25, 1.25)
}

// Belief 1. A heap of records is picked up card by card and sorted.
const sortByHand: Form = (k, q, r, t, o) => {
    const c = k % 120, j = Math.floor(k / 120)
    // Phones carry fewer grains, so each card's grid is sized to what it holds.
    const per = q ? k / q / 120 : 98, nx = Math.round(Math.sqrt(per * 1.75)), ny = Math.max(2, Math.floor(per / nx))
    const gx = ((j % nx) / (nx - 1) - 0.5) * 0.165, gy = ((Math.floor(j / nx) % ny) / (ny - 1) - 0.5) * 0.095
    const h1 = hsh(c, 1), h2 = hsh(c, 2), h3 = hsh(c, 3)
    const e = ss(0.1 + (c / 120) * 0.52, 0.24 + (c / 120) * 0.52, t)
    const px = (h1 + h2 - 1) * 1.05
    const py = 0.98 - h3 * 0.95 * (1 - Math.abs(px) / 1.15)
    const col = c % 10, row = Math.floor(c / 10)
    const X = -0.9 + col * 0.2, Y = -0.9 + row * 0.145 + Math.floor(row / 4) * 0.06
    const ang = (h2 - 0.5) * 3 * (1 - e)
    const ca = Math.cos(ang), sa = Math.sin(ang), arc = Math.sin(e * Math.PI)
    o.x = mix(px, X, e) + gx * ca - gy * sa
    o.y = mix(py, Y, e) - arc * 0.28 + gx * sa + gy * ca
    o.s = 1 + arc * 0.25
    const lit = [0.92, 0.68, 0.46][Math.floor(row / 4)]
    o.b = mix(0.3 + h1 * 0.4, lit, e) + arc * 0.45
}

// Belief 2. Three sieves, each narrower. Little reaches the last.
const SIEVE = [-0.5, 0.12, 0.7], SIEVE_R = [0.98, 0.56, 0.24]
const sieves: Form = (k, q, r, t, o) => {
    const a = r.a * TAU
    if (k % 6 === 0) {
        const i = [0, 0, 0, 1, 1, 2][Math.floor(r.b * 6)]
        const ring = r.c < 0.5 ? 1 : Math.ceil(r.c * 6) / 6
        const an = a + t * 1.5 * (i % 2 ? -1 : 1)
        o.x = Math.cos(an) * SIEVE_R[i] * ring
        o.y = SIEVE[i] + Math.sin(an) * SIEVE_R[i] * ring * 0.2
        o.s = 0.9
        o.b = r.c < 0.5 ? 0.95 : 0.45
        return
    }
    const stop = r.c < 0.62 ? 0 : r.c < 0.9 ? 1 : 2
    const p = fr(r.b + t * (1.5 + r.d * 0.7))
    let y = -1.25 + p * 2.55
    const lim = SIEVE[stop]
    const rad = Math.sqrt(r.d) * mix(mix(0.92, 0.5, ss(-0.62, -0.2, y)), 0.18, ss(0, 0.45, y))
    let x = Math.cos(a) * rad, d = Math.sin(a) * rad * 0.2
    o.b = 0.4 + r.d * 0.3 + (stop === 2 ? 0.5 : 0)
    if (stop < 2 && y > lim) {
        const over = y - lim, R = SIEVE_R[stop]
        // Slides to the rim, tips over it and drops as a curtain.
        const slide = ss(0, 0.3, over), drop = Math.max(0, over - 0.22)
        const out = mix(rad, R * (0.96 + r.d * 0.06), slide) + 0.2 * (1 - Math.exp(-drop * 3))
        x = Math.cos(a) * out
        d = Math.sin(a) * out * 0.2
        y = lim + drop * drop * 1.5
        o.b *= clamp(1.1 - over * 0.85)
    }
    o.x = x
    o.y = y + d
    o.s = stop === 2 ? 1.15 : 0.9
    o.b *= ss(-1.25, -1.05, -1.25 + p * 2.55) * ss(1.3, 1.1, -1.25 + p * 2.55)
}

// Belief 3. The analyst's share of the dial falls away until a tenth is left.
const dial: Form = (k, q, r, t, o) => {
    const open = TAU * (1 - 0.9 * ss(0.2, 0.74, t))
    o.s = 1
    let a: number, d: number
    if (k % 7 === 0) {
        const n = Math.floor(r.a * 60)
        a = (n / 60) * TAU
        d = mix(n % 5 ? 0.93 : 0.86, 1, r.b)
        o.b = a <= open + 0.01 ? 1.05 : 0.38
    } else if (k % 11 === 0) {
        a = open
        d = r.b * 0.84
        o.b = 1.15
    } else {
        a = r.a * TAU
        d = 0.1 + Math.sqrt(r.b) * 0.7
        const g = clamp((a - open) / 1.1)
        o.b = 0.5 + 0.35 * (0.5 + 0.5 * Math.sin(d * 34 - t * 16))
        if (g > 0) {
            const fall = g * g
            o.x = Math.sin(a) * d * (1 + fall * 0.35) + (r.c - 0.5) * fall * 0.7
            o.y = -Math.cos(a) * d + fall * 1.35
            o.b *= 1 - g * g
            return
        }
    }
    o.x = Math.sin(a) * d
    o.y = -Math.cos(a) * d
}

// Belief 4. The socket stays. The model inside is changed three times.
const swap: Form = (k, q, r, t, o) => {
    const m = k % 5
    o.s = 1
    if (m === 4) {
        const u = r.a * 4, side = Math.floor(u), f = (u - side) * 2 - 1
        const w = 0.56 + (r.b < 0.5 ? 0 : 0.07)
        if (r.c < 0.45) {
            o.x = side % 2 ? (side === 1 ? w : -w) : f * w
            o.y = side % 2 ? f * w : side === 0 ? -w : w
            if (side % 2 && Math.abs(f) < 0.72) o.y = Math.sign(f || 1) * w * (0.72 + 0.28 * Math.abs(f))
            o.b = 1.05
        } else {
            o.x = -1.05 + (r.a - 0.5) * 4.1
            o.y = (r.d < 0.5 ? -1 : 1) * (0.8 + Math.floor(r.b * 3) * 0.035)
            o.b = fr(r.a * 9 - t * 3) < 0.25 ? 0.95 : 0.35
        }
        return
    }
    const at = ss(0.14, 0.27, t) + ss(0.36, 0.49, t) + ss(0.58, 0.71, t)
    const cx = (m - at) * 1.32
    let x = r.a * 2 - 1, y = r.b * 2 - 1
    if (m === 0) { const d = Math.sqrt(r.b), a = r.a * TAU; x = Math.cos(a) * d; y = Math.sin(a) * d }
    if (m === 1) { x *= 0.86; y *= 0.86 }
    if (m === 2) { const h = (x + y) / 2; y = (x - y) / 2; x = h; x *= 1.15; y *= 1.15 }
    if (m === 3) { y = Math.sqrt(r.b) * 2 - 1; x = (r.a * 2 - 1) * ((y + 1) / 2) * 1.1; y *= 0.9 }
    const near = 1 - clamp(Math.abs(cx) / 1.1)
    const sc = 0.32 + 0.1 * near
    o.x = cx + x * sc
    o.y = y * sc
    const stripe = [Math.hypot(x, y) * 9, y * 9, (x + y) * 9, x * 9][m]
    o.b = (0.28 + 0.34 * (0.5 + 0.5 * Math.sin(stripe - t * 14))) * (0.7 + near * 0.95) * ss(1.0, 0.6, cx)
}

// Title card. Eight frames on a turning reel, with the title inside it.
// Each frame is a small sketch of one of the eight episodes that follow.
const reelFrame = (j: number, u: number, v: number, t: number) => {
    const x = u * 1.16, d = Math.hypot(x, v), a = fr(Math.atan2(x, -v) / TAU)
    if (j === 0) {
        const w = 0.4 * (1 - 0.78 * gauss(u, 0.08, 0.2)), l = v / w
        return Math.abs(l) < 1 && fr(l * 2.5 + 0.25) < 0.5 ? (fr(u * 2 - t * 5) < 0.4 ? 1 : 0.6) : 0
    }
    if (j === 1) {
        const l = Math.floor((v + 0.45) / 0.3)
        return Math.abs(u) < 0.36 && fr((v + 0.45) / 0.3) < 0.66 ? (Math.floor(fr(t * 3) * 3) === l ? 1 : 0.55) : 0
    }
    if (j === 2) {
        const w = mix(0.4, 0.05, ss(-0.4, 0.35, u))
        const wall = [-0.26, 0, 0.26].some((g) => Math.abs(u - g) < 0.022)
        return wall ? (Math.abs(v) < w + 0.06 ? 1 : 0) : Math.abs(v) < w && fr(u * 6 - t * 8) < 0.6 ? 0.6 : 0
    }
    if (j === 3) {
        const p = fr(a * 6 - t * 2)
        if (d < 0.13) return 1
        if (Math.hypot(d - 0.33, (p - 0.5) * 0.34) < 0.075) return 0.9
        return d < 0.3 && Math.abs(p - 0.5) * d < 0.024 ? 0.5 : 0
    }
    if (j === 4) {
        const l = Math.floor((v + 0.4) * 7.5)
        if (Math.abs(v) > 0.4 || fr((v + 0.4) * 7.5) > 0.55) return 0
        if (u < 0) return u > -0.4 && u < -0.4 + 0.24 + hsh(l, 5) * 0.14 ? 0.5 : 0
        return u > 0.1 && u < 0.4 && l % 2 === 0 ? 1 : 0
    }
    if (j === 5) {
        const l = Math.round(clamp(v / Math.max(0.02, 0.17 * ss(-0.3, 0.2, u)), -2, 2)), y = l * 0.17 * ss(-0.3, 0.2, u)
        if (u > 0.26 && u < 0.4) return Math.abs(v - y) < 0.06 ? 1 : 0
        return u > -0.42 && u < 0.26 && Math.abs(v - y) < 0.026 ? (fr(u * 2 - t * 5) < 0.4 ? 0.95 : 0.55) : 0
    }
    if (j === 6) return Math.abs(d - 0.34) < 0.035 ? 1 : Math.hypot(x + 0.42 - fr(t * 2) * 0.84, v) < 0.1 ? 0.7 : 0
    return Math.abs(d - 0.36) < 0.04 ? (a < 0.92 ? 1 : 0.2) : Math.abs(d - 0.22) < 0.04 ? (a < 0.91 ? 0.7 : 0.2) : 0
}
const reel: Form = (k, q, r, t, o) => {
    const j = k % 8, i = Math.floor(k / 8)
    const per = q ? k / q / 8 : 1600, nx = Math.round(Math.sqrt(per * 1.3)), ny = Math.floor(per / nx)
    const u = (i % nx) / (nx - 1) - 0.5, v = (Math.floor(i / nx) % ny) / (ny - 1) - 0.5
    const a = (j / 8) * TAU + t * 2.6 + u * 0.62
    const edge = Math.abs(u) > 0.47 || Math.abs(v) > 0.46
    // Bright only while the frames are whole, so loose grains never outshine the title.
    const whole = 0.55 + 0.45 * ss(0.12, 0.34, t) * ss(0.84, 0.64, t)
    o.b = (edge ? 0.8 : 0.14 + reelFrame(j, u, v, t) * 0.62) * whole
    // The far side is lifted further, which leaves the title a clear gap.
    const z = -Math.cos(a) * 1.5, lift = z * 0.42 + Math.max(0, z) ** 2 * 0.1, p = 3.6 / (3.6 + z)
    o.x = Math.sin(a) * 1.62 * p
    o.y = (v * 0.8 - lift) * p
    o.s = clamp(p, 0.8, 1.5)
    o.b *= clamp(0.95 - z * 0.3, 0.55, 1.3)
}

// 1. The value stream, and the place where it chokes. Items pour in along nine
// lanes faster than triage lets them out, so the queue backs up lane by lane
// while they leave one at a time.
const riverShape = { lanes: 9, perLane: 24, neck: 0.12 }
const river: Form = (k, q, r, t, o) => {
    const { lanes, perLane, neck } = riverShape
    const spread = (x: number) => 0.05 + (0.8 + 0.2 * t) * (x < neck ? ss(0, 0.85, neck - x) : 0)
    const sway = (x: number, l: number) => Math.sin(x * 2.6 + l * 0.7 + t * 5) * 0.07
    if (k % 5 < 2) {
        // The current between the lanes, squeezed to two thin rails past the neck.
        const l = Math.floor(k / 5) % (lanes + 1)
        const x = -1.7 + fr(r.a + t * 1.3) * 3.5, w = spread(x)
        o.x = x
        o.y = mix(((l * 2) / lanes - 1 + sway(x, l - 0.5)) * w, l % 2 ? 0.11 : -0.11, ss(neck, neck + 0.18, x)) + (r.b - 0.5) * 0.02
        o.s = 0.7
        o.b = (0.2 + r.d * 0.22) * ss(-1.3, -0.95, x) * (r.c < 0.3 ? 1 : ss(neck + 0.15, neck, x))
        return
    }
    const i = Math.floor(k / 5) * 3 + (k % 5) - 2
    const c = i % (lanes * perLane), j = Math.floor(i / (lanes * perLane))
    const l = c % lanes, m = Math.floor(c / lanes)
    const wait = m + ((l * 4) % lanes) / lanes - t * 4.2 // places left in the queue
    const queued = neck - (Math.floor(wait) + ss(0, 0.6, fr(wait))) * 0.135
    const arriving = -1.75 + (3 + t * 13 - m - hsh(c, 3) * 0.5) * 0.4
    const x = wait < 0 ? neck - wait * lanes * 0.24 : Math.min(queued, arriving)
    const w = spread(x), out = ss(neck, neck + 0.2, x), held = ss(0.06, -0.06, queued - arriving)
    const size = 1 + out * 0.3
    const gx = ((j % 6) / 5 - 0.5) * 0.1 * size, gy = ((Math.floor(j / 6) % 4) / 3 - 0.5) * 0.062 * size
    const tilt = (spread(x + 0.03) - spread(x - 0.03)) / 0.06 * ((l - 4) / 4.5)
    o.x = x + gx
    o.y = ((l - 4) / 4.5 + sway(x, l)) * w * (1 - out) + gx * clamp(tilt, -1.2, 1.2) + gy
    o.s = 1.08 * size
    const press = ss(-0.95, 0.05, x) * held
    o.b = mix((0.42 + hsh(c, 5) * 0.2 + press * 0.62) * ss(-1.3, -1, x), 1.1, out)
}

// 2. Auctions CMS. Interface, service and database, designed as one thing.
// Records rise from the tables to the workspace, edits go back down, and each
// layer lights up where one passes through it.
const SHEETS_LANE = [[0.92, 0.72], [0.32, 0.92], [0.72, 0.12], [0.52, 0.52], [0.92, 0.32]]
const sheets: Form = (k, q, r, t, o) => {
    const gap = 0.2 + 0.52 * ss(0.1, 0.42, t)
    const a = 0.56 + t * 0.55, ca = Math.cos(a), sa = Math.sin(a)
    const place = (u: number, v: number, level: number) => {
        const X = (u - 0.5) * 1.2, Y = (v - 0.5) * 1.2
        turn(o, X * ca - Y * sa, level * gap, -X * sa - Y * ca, -0.47, 0)
        o.x -= 0.12
    }
    const phase = (l: number) => fr(l * 0.37 + 0.1 + t * 2.4)
    const height = (l: number, p: number) => (ss(0.1, 0.42, p) + ss(0.55, 0.87, p) - 1) * (l % 2 ? 1 : -1)
    const shown = (p: number) => ss(0, 0.08, p) * ss(1, 0.92, p)
    const m = k % 10
    if (m === 9) {
        const l = Math.floor(k / 10) % 5, [lu, lv] = SHEETS_LANE[l], p = phase(l), at = height(l, p)
        if (r.c < 0.4) {
            const y = r.a * 2 - 1
            o.b = (0.42 + 0.3 * ss(0.6, 0.78, t) + 0.6 * gauss(y, at, 0.16)) * ss(0.2, 0.42, t)
            place(lu, lv, y)
            o.s = 0.8
        } else {
            o.b = 1.25 * shown(p)
            // A record: a short key, a gap, then its value.
            const f = r.a < 0.25 ? r.a * 0.88 : 0.34 + (r.a - 0.25) * 0.88
            place(lu + (f - 0.5) * 0.26, lv + (Math.floor(r.b * 5) / 4 - 0.5) * 0.075, at)
        }
        return
    }
    // The grid follows the grain count, so a phone gets whole sheets too.
    const side = Math.floor(Math.sqrt((q > 0 ? k / q : 13500) * 0.3))
    const j = m % 3, i = Math.floor(k / 10) * 3 + Math.floor(m / 3)
    const u = (i % side) / (side - 1), v = (Math.floor(i / side) % side) / (side - 1)
    let hit = 0
    for (let l = 0; l < 5; l++) {
        const [lu, lv] = SHEETS_LANE[l], p = phase(l)
        const here = j === 1 ? Math.floor(u * 5) === Math.floor(lu * 5) && Math.floor(v * 5) === Math.floor(lv * 5) : Math.abs(v - lv) < 0.035
        if (here) hit = Math.max(hit, (1 - clamp(Math.abs(height(l, p) - (j - 1)) / 0.3)) * shown(p))
    }
    let b = 0.12
    if (j === 0) {
        const row = Math.floor(v * 10), wd = 0.4 + hsh(row, 7) * 0.55
        const written = ss(row / 15, row / 15 + 0.12, t * 1.35 - 0.15)
        if (u < 0.2) b = fr(v * 10) < 0.5 && u > 0.06 ? 0.45 : 0.12
        else if (u > 0.26 && fr(v * 10) < 0.5 && u - 0.26 < wd * 0.7 * written) b = 0.72
        if (u > 0.2) b = Math.max(b, hit * 1.15)
    } else if (j === 1) {
        if (fr(u * 5) > 0.18 && fr(v * 5) > 0.18) b = mix(0.24 + 0.12 * hsh(Math.floor(u * 5), Math.floor(v * 5)), 1.1, hit)
    } else {
        const rr = Math.floor(v * 9)
        if (fr(v * 9) < 0.6) b = fr(u * 5) < 0.82 ? 0.3 + 0.24 * hsh(rr, Math.floor(u * 5)) : 0.1
        b = Math.max(b, hit * 1.1)
    }
    const rim = 1.01 / (side - 1)
    o.b = u < rim || u > 1 - rim || v < rim || v > 1 - rim ? 0.9 : b
    place(u, v, j - 1)
}

// 3. Classification. A yes or no about each item, cheapest test first.
const GATE = [-0.72, -0.1, 0.52]
const classify: Form = (k, q, r, t, o) => {
    const m = k % 8
    if (m === 0) {
        const i = Math.floor(r.b * 3), a = r.a * TAU, R = [0.7, 0.5, 0.32][i]
        o.x = GATE[i] + Math.cos(a) * R * 0.2
        o.y = -0.2 + Math.sin(a) * R + (r.c - 0.5) * 0.02
        o.s = 0.9
        // a glint runs round each ring as it reads what passes
        o.b = (Math.cos(a) > 0 ? 0.9 : 0.5) + 0.4 * Math.max(0, Math.cos(a - t * 14 - i * 1.6)) ** 8
        return
    }
    // two grains in seven pack nine to a tile: whole items you can follow to a verdict
    const tile = m < 3, n = Math.floor(k / 8) * 2 + m - 1, id = Math.floor(n / 9), j = n % 9
    const ra = tile ? hsh(id, 1) : r.a, rb = tile ? hsh(id, 2) : r.b
    const rc = tile ? hsh(id, 3) : r.c, rd = tile ? hsh(id, 4) : r.d
    const out = rc < 0.48 ? 0 : rc < 0.77 ? 1 : rc < 0.88 ? 2 : 3
    let x = -1.8 + fr(ra + t * (1.1 + rd * 0.25)) * 3.7
    const w = mix(mix(0.62, 0.4, ss(-0.95, -0.45, x)), 0.1, ss(-0.2, 0.75, x))
    const lane = Math.round((rb * 2 - 1) * 2) / 2
    let y = -0.2 + mix((rb * 2 - 1) * w, lane * 0.1 + (tile ? 0 : (rd - 0.5) * 0.02), ss(0.4, 0.8, x))
    y += Math.sin(x * 5 + rb * 9 + t * 6) * 0.08 * ss(0.4, -1.2, x)
    let b = tile ? 0.72 : 0.26 + rd * 0.22, spin = 0
    if (out < 3 && x > GATE[out]) {
        const g = x - GATE[out]
        x = GATE[out] + g * (0.3 + rd * 0.35)
        y += g * g * 1.7 + g * 0.25
        spin = g * (rb > 0.5 ? 4 : -4)
        // gone before the text that sits under the picture on a phone
        b *= clamp(1.15 - g * 0.85) * ss(1.35, 0.6, y)
    } else if (out === 3) b = mix(b, 1.1, ss(-0.5, 0.6, x))
    if (tile) {
        const u = ((j % 3) - 1) * 0.026, v = (Math.floor(j / 3) - 1) * 0.026
        x += u * Math.cos(spin) - v * Math.sin(spin)
        y += u * Math.sin(spin) + v * Math.cos(spin)
    }
    o.b = b * ss(-1.25, -0.85, x)
    o.x = x
    o.y = y
    o.s = tile || out === 3 ? 1.15 : 0.85
}

// 4. LangGraph platform. A central repo, and six copies cloned out of it one
// by one. Each lands in a loop of its own, which then runs at its own pace.
const hub: Form = (k, q, r, t, o) => {
    const TILT = 0.9, CORE = 0.25, REACH = 0.9
    const spin = 0.35 + t * 2.1, n = k % 20, m = Math.floor(k / 20)
    // a cube seen from above: every grain sits on one of the three visible faces
    const cube = (X: number, Y: number, Z: number, h: number, cells: number, c: number, glow: number) => {
        const f = c % 3, g = Math.floor(c / 3), gu = g % cells, gv = Math.floor(g / cells)
        const u = (gu / (cells - 1)) * 2 - 1, v = (gv / (cells - 1)) * 2 - 1
        const ca = Math.cos(spin), sa = Math.sin(spin), third = Math.floor(cells / 3)
        const edge = gu === 0 || gv === 0 || gu === cells - 1 || gv === cells - 1
        const tile = Math.min(2, Math.floor(gu / third)) + Math.min(2, Math.floor(gv / third)) * 3
        let lx = u, ly = -1, lz = v, shade = 1
        if (f) {
            const nx = f === 1 ? ca : -sa, nz = f === 1 ? sa : ca
            const sign = nx * X + nz * (Z + 3.4 * Math.cos(TILT)) < 0 ? 1 : -1
            lx = f === 1 ? sign : u
            lz = f === 1 ? u : sign
            ly = v
            shade = 0.56 - nx * sign * 0.2
        }
        o.b = shade * (edge ? 1.05 : gu % third === 0 || gv % third === 0 ? 0.2 : 0.62 + 0.26 * Math.sin(tile * 1.9 + f - t * 12)) + glow
        turn(o, X + (lx * ca - lz * sa) * h, Y + ly * h, Z + (lx * sa + lz * ca) * h, TILT, 0)
        o.s *= h / (cells - 1) / 0.0104 // grains grow with the cube, so a face never opens up
    }
    if (n < 5) return cube(0, 0, 0, CORE, 25, ((m * 5 + n) * 397) % 1875, 0)
    const j = m % 6
    const e = ss(0.08 + j * 0.1, 0.25 + j * 0.1, t), arc = Math.sin(e * Math.PI)
    // opposite sides fill in turn, so the ring stays balanced as it grows
    const a = ((j % 2) * 3 + Math.floor(j / 2)) * (TAU / 6) + spin
    const X = Math.cos(a) * REACH, Z = Math.sin(a) * REACH
    if (n < 14) {
        const c = (Math.floor(m / 6) * 9 + n - 5) * 397
        cube(X * e, -arc * 0.42, Z * e, mix(CORE, 0.145, e), 15, c % 675, arc * 0.3)
    } else if (n < 17) {
        const w = r.a * TAU, run = fr(r.a - (j % 2 ? -1 : 1) * t * (2.2 + j * 0.45))
        const R = 0.228 + (r.b < 0.5 ? 0 : 0.018)
        o.b = 0.3 + e * (0.2 + 0.7 * ss(0.62, 1, j % 2 ? 1 - run : run))
        turn(o, X + Math.cos(w) * R, 0.145, Z + Math.sin(w) * R, TILT, 0)
        o.s *= 0.8
    } else {
        const f = mix(0.3, 0.72, r.a)
        o.b = (0.26 + (fr(r.a * 1.5 - t * 6 + j * 0.3) < 0.25 ? 0.8 : 0)) * ss(f - 0.1, f + 0.05, e)
        turn(o, X * f, 0.145, Z * f, TILT, 0)
        o.s *= 0.8
    }
}

// 5. Extraction. Facts lift out of a paragraph and become fields.
const SPAN = [[1, 0.12, 0.3], [4, 0.55, 0.36], [7, 0.05, 0.4], [10, 0.4, 0.3], [13, 0.2, 0.42]]
const extract: Form = (k, q, r, t, o) => {
    o.s = 0.95
    if (k % 9 === 0) {
        const j = Math.floor(r.b * 5), u = r.a * 2.6, on = ss(0.31 + j * 0.108, 0.42 + j * 0.108, t)
        const y0 = -0.8 + j * 0.4
        if (u < 2) { o.x = 0.38 + (u / 2) * 0.69; o.y = y0 + (r.c < 0.5 ? -0.13 : 0.13) }
        else { o.x = r.c < 0.5 ? 0.38 : 1.07; o.y = y0 + ((u - 2) / 0.6 - 0.5) * 0.26 }
        o.b = mix(0.3, 0.95, on)
        return
    }
    const line = k % 15, thick = (Math.floor(r.b * 4) - 1.5) * 0.016
    let u = r.a
    const len = line === 5 || line === 14 ? 0.55 : line === 9 ? 0.8 : 1
    u *= len
    const w = u * 7 + hsh(line, 3) * 3, word = Math.floor(w), size = 0.6 + hsh(word, line) * 0.3
    u = (word + fr(w) * size - hsh(line, 3) * 3) / 7
    const X = -1.12 + u * 1.26, Y = -0.95 + line * 0.136 + thick
    o.x = X
    o.y = Y
    // the reading line reaches each fact just before it lifts
    const scan = gauss(line, 1.4 + (t - 0.2) * 27.8, 0.75)
    o.b = 0.36 + scan * 0.35
    for (let j = 0; j < 5; j++) {
        const s = SPAN[j]
        if (s[0] !== line || u < s[1] || u > s[1] + s[2]) continue
        // leading words leave first, so a fact stretches across the gap
        const f = (u - s[1]) / s[2], from = 0.2 + j * 0.108 + (1 - f) * 0.07
        const e = ss(from, from + 0.17, t), arc = Math.sin(e * Math.PI)
        o.x = mix(X, 0.45 + f * 0.55, e)
        o.y = mix(Y, -0.8 + j * 0.4 + thick * 2, e) - arc * (0.08 + j * 0.05)
        o.s = 1 + arc * 0.5 + e * 0.15
        o.b = 1.08
    }
}

// 6. Financial extraction. One pipeline, then others ask for it.
const branches: Form = (k, q, r, t, o) => {
    const l = k % 5, end = ([2, 1, 3, 0, 4][l] - 2) * 0.46
    const from = 0.04 + l * 0.13
    // Each branch grows out of the shared trunk; its block fills once it lands.
    const tip = l ? mix(-0.5, 0.84, ss(from, from + 0.12, t)) : 0.84
    const x = -1.7 + fr(r.a + t * 1.1) * (tip + 1.7)
    const beat = (at: number) => fr(t * 4.6 - (at + 1.7) * 0.8 - l * 0.13 * ss(-0.5, 0.6, at))
    const pulse = Math.exp(-beat(x) * 7)
    const trunk = ss(-0.4, -1.3, x)
    o.x = x
    o.y = end * ss(-0.55, 0.6, x) + (r.b - 0.5) * mix(0.07, 0.34, trunk) * (1 + pulse * 0.9) + Math.sin(x * 4 + t * 7) * 0.05 * ss(0, -1, x)
    o.s = 0.95 + pulse * 0.2
    o.b = 0.36 + r.d * 0.26 + pulse * 0.75
    if (r.c > 0.3) return
    const ix = Math.floor(fr(r.a * 7.3) * 13), iy = Math.floor(r.b * 13)
    const edge = ix % 12 === 0 || iy % 12 === 0
    const row = iy % 3 === 0 && ix > 1 && ix < 5 + hsh(l, iy) * 7
    const wave = beat(0.84) * 2.4 - ix / 12
    const lit = wave > 0 ? Math.exp(-wave * 2.2) : 0
    const e = l ? ss(from + 0.09 + r.d * 0.05, from + 0.14 + r.d * 0.05, t) : 1
    o.x = mix(o.x, 0.98 + (ix / 12 - 0.5) * 0.32, e)
    o.y = mix(o.y, end + (iy / 12 - 0.5) * 0.32, e)
    o.s = mix(o.s, 1, e)
    o.b = mix(o.b, edge ? 0.72 + lit * 0.4 : row ? 0.55 + lit * 0.6 : 0.16 + lit * 0.3, e)
}

// 7. Governance. Models without an evaluation ricochet off the rim and break up; evaluated ones go through and line up.
const gate: Form = (k, q, r, t, o) => {
    o.s = 1
    const due = (j: number) => 0.16 + j * 0.105 // when model j meets the ring
    const lane = (j: number) => (j % 4 ? 0.48 : -0.48) // where a rejected model strikes the rim
    if (k % 4 === 0) {
        const a = r.a * TAU + t * 2, w = r.b * TAU, R = 0.78 + Math.cos(w) * 0.09
        o.b = 1
        turn(o, Math.sin(w) * 0.09, Math.sin(a) * R, Math.cos(a) * R, 0, 0.42)
        let glow = 0.42 + 0.3 * (Math.sin(a * 24) > 0 ? 1 : 0)
        for (let j = 0; j < 7; j++) {
            const since = t - due(j)
            if (since < -0.02) continue
            const near = j % 2 ? 0.45 : o.x < 0 ? gauss(o.y, lane(j), 0.2) : 0
            glow += near * ss(-0.02, 0, since) * Math.exp(-Math.max(0, since) * 16)
        }
        o.b *= glow
        return
    }
    const j = k % 7, pass = j % 2 === 1, u = (t - due(j)) * 5
    const z = r.a * 2 - 1, a = r.b * TAU + t * 5, h = Math.sqrt(1 - z * z)
    const lit = Math.max(0, -Math.sin(a) * h)
    let cx: number, cy = 0, R = 0.2, squash = 1
    if (pass) {
        const done = ss(-0.1, 0.35, u), rest = ss(0.2, 1.1, u)
        cx = u < 0 ? u : Math.min(0.9, 1.04 * (1 - Math.exp(-u / 0.9)))
        cy = (j - 3) * 0.24 * rest
        R *= 1 + (r.c - 0.5) * 0.3 * (1 - done)
        o.b = mix(0.52 + lit * 0.35, 0.72 + 0.45 * lit, done)
    } else {
        const y = lane(j), up = Math.sign(y), g = Math.max(0, u)
        cx = u < 0 ? -0.55 + u : -0.55 - 0.45 * (1 - Math.exp(-g * 2.4))
        cy = u < 0 ? y * ss(-1, 0, u) : y + up * 0.42 * (1 - Math.exp(-g * 1.3))
        squash = 1 - 0.4 * gauss(u, 0.03, 0.1)
        R *= 1 + (r.c - 0.5) * (0.7 + g * 1.1)
        o.b = (0.36 + r.d * 0.22 + 0.5 * gauss(u, 0.04, 0.12)) * ss(1.7, 0.5, u)
    }
    turn(o, cx + Math.cos(a) * h * R * squash, cy + (z * R) / squash, Math.sin(a) * h * R, 0, 0.12)
    if (u < 0) o.b *= ss(-1.1, -0.75, cx)
    // the near rim hides a model that is still behind it
    const rim = Math.hypot(o.x / 0.41, o.y / 0.87)
    if (pass && u < 0.1 && o.x < 0 && rim < 1 && Math.hypot(o.x / 0.24, o.y / 0.69) > 1) o.s = o.b = 0
}

// 8. Funds extraction. Two rings, drawn to the measured recall and precision.
// Each arc is at its true length by the time its label is up, then only light moves.
const rings: Form = (k, q, r, t, o) => {
    const i = r.d < 0.57 ? 0 : 1, val = i ? 0.91 : 0.92
    const a = r.a * TAU, R = i ? 0.715 : 0.95
    const d = Math.floor(r.b * 6) / 5 - 0.5
    const drawn = val * (i ? ss(0.06, 0.3, t) : ss(0, 0.2, t))
    const on = r.a < drawn
    // A light runs start to end along the filled arc, its tail behind it.
    const behind = fr((t * 2.6 + i * 0.5) - r.a / val)
    const lit = on ? Math.exp(-behind * 6) * ss(0, 0.02, behind) * ss(0.2, 0.36, t) : 0
    const rad = R + d * (0.13 + lit * 0.05)
    o.x = Math.sin(a) * rad
    o.y = -Math.cos(a) * rad
    o.s = on ? 0.95 + lit * 0.3 : 0.65
    o.b = on ? 0.6 + 0.08 * Math.sin(a * 40 - t * 40 + d * 5) + lit * 0.5 : 0.2
}

// 9. The impact opens. The reel comes round once more, then its eight frames
// fold, land one by one and close into a single deep frame around the title.
const resolve: Form = (k, q, r, t, o) => {
    const total = q ? k / q : 13500, phone = total < 7000
    const j = k % 8, i = Math.floor(k / 8), per = total / 8
    const nx = Math.round(Math.sqrt(per * 1.6)), ny = Math.floor(per / nx)
    const u = (i % nx) / (nx - 1) - 0.5, v = (Math.floor(i / nx) % ny) / (ny - 1) - 0.5
    const e = ss(0.25 + j * 0.026, 0.41 + j * 0.026, t)
    const spin = 5.2 - 3.4 * (1 - t) ** 2.4 + (j / 8) * TAU
    // On the reel, as in the first title card.
    const a = spin + u * 0.62, z = -Math.cos(a) * 1.5, p = 3.6 / (3.6 + z)
    const lift = z * 0.42 + Math.max(0, z) ** 2 * 0.1
    const rx = Math.sin(a) * 1.62 * p, ry = (v * 0.8 - lift) * p
    const rim = Math.abs(u) > 0.47 || Math.abs(v) > 0.46
    const rb = (rim ? 0.8 : 0.14 + reelFrame(j, u, v, t) * 0.62) * clamp(0.95 - z * 0.3, 0.55, 1.3) * (0.55 + 0.45 * ss(0.1, 0.28, t))
    if (e <= 0) { o.x = rx; o.y = ry; o.s = clamp(p, 0.8, 1.5); o.b = rb; return }
    // In the frame. The panel creases: one part is the face, the rest the wall behind it.
    const w = v + 0.5, crease = phone ? 0.3 : 0.34, face = w <= crease
    const f = w / crease, back = (w - crease) / (1 - crease)
    const wide = phone ? 0.1 : 0.2, deep = phone ? 0.2 : 0.75
    const inset = face ? f * wide : wide
    const hx = phone ? 0.89 : 1.46, hy = phone ? 1.22 : 0.86, loop = (hx + hy) * 4
    let s = fr((spin + u * (TAU / 8) * (nx / (nx - 1))) / TAU + hx / loop) * loop
    let X: number, Y: number
    if (s < 2 * hx) { X = s / hx - 1; Y = 1 }
    else if ((s -= 2 * hx) < 2 * hy) { X = 1; Y = 1 - s / hy }
    else if ((s -= 2 * hy) < 2 * hx) { X = 1 - s / hx; Y = -1 }
    else { s -= 2 * hx; X = -1; Y = s / hy - 1 }
    const sweep = ss(0.32, 0.86, t)
    const side = Math.abs(X) === 1 ? 0.8 : 1
    // Light travels up the wall from the back, and once round the face.
    const wave = Math.max(0, Math.sin((back * 2.2 + t * 5) * TAU)) ** 3
    const behind = fr(t * 1.7 - (spin + u * 0.785) / TAU), chase = Math.exp(-behind * 5) * ss(0, 0.05, behind)
    o.b = face
        ? (f < 0.12 || f > 0.88 ? 1.12 : 0.62 + chase * 0.45)
        : ((back > 0.95 ? 0.9 : 0.34 + wave * 0.5) * side)
    turn(o, X * (hx - inset), Y * (hy - inset), face ? -0.12 : -0.12 + back * deep, mix(0.16, -0.12, sweep), mix(-0.3, 0.26, sweep) * (phone ? 0.45 : 1))
    // At the end the frame comes past the viewer, so its grains leave around the title.
    const land = Math.sin(e * Math.PI), pass = ss(0.6, 1, t), grow = 1 + land * 0.06 + pass * (phone ? 0.5 : 0.75)
    o.x = mix(rx, o.x, e) * grow
    o.y = mix(ry, o.y, e) * grow
    o.s = mix(clamp(p, 0.8, 1.5), o.s * 1.22, e)
    o.b = (mix(rb, o.b, e) + land * 0.2) * (1 - pass * 0.5)
}

// 10. Analyst time per item, before and after. The 31 is ten slices deep. Nine
// pour off the back, the point drops in, and the one slice left reads 3.1.
const minutesCut = { thick: 0.12, half: 0.13, dot: 0.235, floor: 0.93, open: 0.125 }
// Whether a point lies inside the 3 (d = 0) or the 1 (d = 1), before they part.
const minutesInk = (d: number, x: number, y: number) => {
    if (d) {
        const u = x - 0.735
        if (y < -0.88 || y > 0.82 || u > 0.14) return false
        return u > -0.14 || (u > -0.43 && y > -0.88 - (u + 0.14) * 0.75 && y < -0.56 - (u + 0.14) * 0.75)
    }
    const u = x + 0.37, up = y + 0.42, low = y - 0.3
    if (Math.abs(Math.hypot(u, up) - 0.33) < 0.13 && (u > -0.1 || up < -0.08)) return true
    return Math.abs(Math.hypot(u, low) - 0.39) < 0.13 && (u > -0.1 || low > 0.08)
}
type MinutesCells = { p: number; face: number[][]; rim: number[][]; seen: number[][] }
const minutesMemo = new Map<number, MinutesCells>()
// The numerals as whole grid cells, at the pitch this screen's grain count can fill.
const minutesCells = (total: number) => {
    const kept = minutesMemo.get(total)
    if (kept) return kept
    const p = 2.5 / Math.sqrt(total), face: number[][] = [], rim: number[][] = []
    for (let d = 0; d < 2; d++)
        for (let y = -0.88 + p / 2; y < 0.83; y += p)
            for (let x = d ? 0.31 : -0.89; x < (d ? 0.88 : 0.16); x += p) {
                if (!minutesInk(d, x, y)) continue
                const nx = +!minutesInk(d, x + p, y) - +!minutesInk(d, x - p, y)
                const ny = +!minutesInk(d, x, y + p) - +!minutesInk(d, x, y - p)
                face.push([x, y, d, nx || ny ? 1 : 0])
                if (nx || ny) rim.push([x, y, d, nx, ny])
            }
    const cells = { p, face, rim, seen: rim.filter((c) => c[3] > 0 || c[4] < 0) }
    minutesMemo.set(total, cells)
    return cells
}
const minutes: Form = (k, q, r, t, o) => {
    const { thick, half, dot, floor, open } = minutesCut
    const { p, face, rim, seen } = minutesCells(q ? Math.round(k / q) : 13500)
    const m = k % 20, g = Math.floor(k / 20)
    const apart = open * ss(0.44, 0.49, t), left = ss(0.26, 0.5, t)
    const rx = 0.2, ry = mix(0.56, 0.3, left) - 0.72 * ss(0.48, 0.98, t)
    const mid = 0.4 * (1 - left) // the block turns about its own depth as it thins
    const sweep = -1.7 + fr(t * 1.7 + 0.2) * 3.4
    const shine = (x: number, y: number) => gauss(x + y * 0.35, sweep, 0.2)
    if (m < 6) {
        const c = face[(g * 6 + m) % face.length], x = c[0] + (c[2] ? apart : -apart)
        o.b = (c[3] ? 1 : 0.7) + shine(x, c[1]) * 0.42
        return turn(o, x, c[1], -mid, rx, ry)
    }
    const cam = 3.4 * Math.cos(rx), cx = cam * Math.sin(ry), cy = -3.4 * Math.sin(rx), cz = -cam * Math.cos(ry)
    const facing = (x: number, y: number, z: number, nx: number, ny: number) => (cx - x) * nx + (cy - y) * ny > 0 && z + mid >= 0
    if (m < 8) {
        const i = g * 2 + m - 6, c = rim[i % rim.length], x = c[0] + (c[2] ? apart : -apart)
        const z = ((Math.floor(i / rim.length) % 3) + 1) * (thick / 3.6) - mid
        o.b = facing(x, c[1], z, c[3], c[4]) ? 0.46 + shine(x, c[1]) * 0.4 : 0
        turn(o, x, c[1], z, rx, ry)
        if (!o.b) o.s = 0
        return
    }
    if (m === 8) {
        // The point falls between the digits, lands, and gives one small bounce.
        const f = clamp((t - 0.44) / 0.07), u = clamp((t - 0.51) / 0.05)
        const y = 0.82 - half - 1.75 * (1 - f * f) - 0.09 * 4 * u * (1 - u)
        const n = Math.round((half * 2) / p), side = Math.floor(g / (n * n)), i = g % (n * n)
        const a = ((i % n) + 0.5) / n * 2 - 1, b = (Math.floor(i / n) + 0.5) / n * 2 - 1
        const edge = Math.max(Math.abs(a), Math.abs(b)) > 1 - 1.5 / n
        const nx = side === 1 ? (ry > 0 ? 1 : -1) : 0
        const X = dot + (nx || a) * half, Y = y + (nx ? b : side ? -1 : b) * half
        const z = side ? ((nx ? a : b) * 0.5 + 0.5) * thick : 0
        o.b = (side ? 0.5 : edge ? 1.1 : 0.92) + shine(X, Y) * 0.35 + 0.3 * gauss(t, 0.52, 0.03)
        o.b *= ss(0, 0.35, f)
        return turn(o, X, Y, z - mid, rx, ry)
    }
    // The nine slices behind. Only the walls the viewer can see are built.
    const i = g * 11 + m - 9, j = i % 9, n = Math.floor(i / 9)
    const total = q ? k / q : 13500, layers = Math.round(clamp((total * 0.55) / 9 / seen.length, 1, 3))
    const c = seen[n % seen.length], layer = Math.floor(n / seen.length) % layers
    const from = 0.24 + (8 - j) * 0.017 + (0.82 - c[1]) * 0.035 + r.a * 0.02
    const e = clamp((t - from) / 0.11), z = (j + 1 + (layer + 0.4) / (layers + 0.5)) * thick - mid
    // Half of what falls settles as a dark pool of rings under the numerals.
    const rings = 11, ring = Math.sqrt(r.b), at = Math.ceil(ring * rings) / rings, an = r.c * TAU
    const fall = e * e, spread = ss(0.7, 1, fall)
    const x = mix(c[0], Math.cos(an) * at * 1.02 + 0.03, spread), y = mix(c[1], floor, fall)
    const Z = mix(z, Math.sin(an) * at * 0.9, spread)
    // Whether a digit's face stands between this grain and the viewer, part way along.
    const behind = (w: number) => {
        const sx = x + (cx - x) * w, sy = y + (cy - y) * w
        return w > 0 && (minutesInk(0, sx + apart, sy) || minutesInk(1, sx - apart, sy) || (t > 0.5 && Math.abs(sx - dot) < half + p && Math.abs(sy - 0.82 + half) < half + p))
    }
    const toFace = (-mid - Z) / (cz - Z)
    if (e >= 1) {
        const wave = (t - 0.51) * 3.4, hit = Math.hypot(x - dot, Z)
        const lit = t > 0.51 ? gauss(fr(hit * 0.62 - wave * 0.62 + 0.5), 0.5, 0.13) * ss(0.51, 0.54, t) : 0
        o.b = r.d < 0.5 && !behind(toFace) ? (0.2 + lit * 0.5) * (1.1 - at * 0.35) : 0
        turn(o, x, y - lit * 0.02, Z, rx, ry)
        o.s *= o.b ? 0.8 : 0
        return
    }
    let hidden = e < 0.5 && Z + mid < 0
    if (e < 0.02) hidden = !facing(c[0], c[1], z, c[3], c[4])
    for (let h = 1; h < 9 && !hidden; h++) hidden = behind((h / 8) * toFace)
    const lead = layer === 0 ? 0.92 : layer === 1 ? 0.55 : 0.36
    o.b = hidden ? 0 : mix(lead * (c[4] < 0 ? 1.1 : 0.85) + shine(c[0] + z * 0.4, c[1]) * 0.35, r.d < 0.5 ? 0.3 : 0, spread)
    turn(o, x, y, Z, rx, ry)
    if (hidden) o.s = 0
}

// 11. A hundred records, split by how each one is created. One slab of a hundred
// blocks, ten to a row, parts into seven rows that stream on, two that pass under
// a scanning light, and one that waits at a gate and is let through one by one.
const split: Form = (k, q, r, t, o) => {
    const PITCH = 0.138, ROW = 0.172, HALF = 0.053, TALL = 0.062, TILT = 0.95, GATE_X = 0.42
    const total = q > 0 ? k / q : 13500, unit = total > 9000 ? 0.0191 : 0.0297 // one grain, in box units
    const apart = 0.31 * ss(0.14, 0.32, t), yaw = 0.17 - 0.1 * t
    const put = (x: number, y: number, z: number) => {
        // part of the turn's sideways slide is taken back, so the near lane stays in frame
        turn(o, (x + 0.05 - z * yaw * 0.75) * 0.94, y * 0.94, z * 0.94, TILT, yaw)
        o.y -= 0.03
    }
    const laneZ = (row: number) => (4.5 - row) * ROW + (row < 7 ? apart : row < 9 ? 0 : -apart)
    const scan = mix(1.02, -1.02, ss(0.34, 0.76, t)) // the light crosses the pair of rows once
    const go = clamp((t - 0.42) / 0.36) * 3, step = Math.min(2, Math.floor(go))
    const passed = step + ss(0.2, 0.8, go - step), open = Math.sin(ss(0.05, 0.95, go - step) * Math.PI)
    if (k % 10 === 0) {
        const n = Math.floor(k / 10), m = Math.floor(n / 10), kind = n % 10, all = total / 100
        const there = ss(0.24, 0.36, t)
        if (kind < 3) {
            // a rail in front of each lane
            o.b = 0.42 * there
            put(-1.02 + (m / all) * 2.04, 0, laneZ([6, 8, 9][kind]) - 0.092)
            o.s = 0.6
            return
        }
        const u = (m * 4 + (kind % 4)) / (all * 4 - 1), gantry = kind < 7
        const mid = gantry ? 0 : laneZ(9), reach = gantry ? ROW / 2 + 0.105 : 0.105, high = gantry ? 0.17 : 0.13
        const z0 = gantry ? (laneZ(7) + laneZ(8)) / 2 : mid
        const e = (gantry ? u : (m * 3 + kind - 7) / (all * 3 - 1)) * 3, side = (n % 2) * unit * 0.7
        o.b = (gantry ? 1.2 : 1.05) * there
        if (e < 1) put((gantry ? scan : GATE_X) + side, -high * e, z0 - reach)
        else if (e < 2) put((gantry ? scan : GATE_X) + side, -high * (e - 1), z0 + reach)
        else if (gantry) put(scan + side, -high, z0 + (e * 2 - 5) * reach)
        else {
            // the arm swings up from the far post each time one is let through
            const a = open * 1.35, d = (e - 2) * reach * 2
            put(GATE_X + side, -0.1 - Math.sin(a) * d, z0 + reach - Math.cos(a) * d)
        }
        o.s = 0.72
        return
    }
    const i = k - Math.floor(k / 10) - 1, c = i % 100, col = c % 10, row = Math.floor(c / 10)
    const per = Math.floor((total * 0.9) / 100) - 1
    const n = Math.floor(Math.sqrt(per / 2)), h = Math.max(2, Math.min(Math.round(n * 0.6), Math.floor((per - n * n) / (2 * n))))
    const g = Math.floor(i / 100) % (n * n + 2 * n * h), z = laneZ(row)
    let x = (col - 4.5) * PITCH - 0.27, tone: number
    if (row < 7) {
        // the front of the column leaves first, so gaps run back through it
        const from = 0.24 + (9 - col) * 0.032 + hsh(row, 4) * 0.05
        x += 0.56 * ss(from, from + 0.3, t)
        tone = 0.6 + 0.5 * Math.max(0, Math.sin(x * 4.2 - t * 26 + row * 0.5)) ** 3 * ss(0.2, 0.36, t)
    } else if (row < 9) {
        x += 0.52 * ss(0.26, 0.8, t)
        const seen = ss(-0.03, 0.03, x - scan)
        tone = mix(0.6, mix(0.5, 0.84, seen), ss(0.2, 0.34, t))
    } else {
        const place = 9 - col, through = clamp(passed - place)
        x += -0.04 * ss(0.2, 0.34, t) + passed * PITCH + through * 0.1
        tone = mix(0.6, mix(0.46, 0.96, through), ss(0.2, 0.34, t))
    }
    let lx: number, ly: number, lz: number, shade: number
    if (g < n * n) {
        const a = g % n, b = Math.floor(g / n)
        lx = (a / (n - 1)) * 2 - 1
        lz = (b / (n - 1)) * 2 - 1
        ly = -TALL
        shade = a === 0 || b === 0 || a === n - 1 || b === n - 1 ? 1.08 : 0.84
    } else {
        const f = g - n * n, wall = f < n * h, a = f % n, v = (Math.floor(f / n) % h) / h
        const across = (a / (n - 1)) * 2 - 1
        lx = wall ? across : 3.4 * Math.cos(TILT) * Math.sin(yaw) > x - z * yaw * 0.75 ? 1 : -1
        lz = wall ? -1 : across
        ly = -TALL * v
        shade = wall ? 0.48 : 0.34
    }
    o.b = tone * shade
    const X = x + lx * HALF
    if (row === 7 || row === 8) o.b += 0.6 * gauss(X, scan, 0.045) * ss(0.24, 0.36, t)
    put(X, ly, z + lz * HALF)
    o.s *= ((2 * HALF * 0.94) / (n - 1) / unit) * 0.98
}

// 12. Coverage. A solid globe turning with scroll. The first markets are lit
// from the start, then the light spreads out from them over all three regions.
// The map is Natural Earth in 1.5 degree cells, run-length coded. Kinds: 0 sea,
// 1 land, 2 North America, 3 EMEA, 4 APAC, 5 the US, 6 the UK and DACH.
const globeMap =
    "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx#^xxxxxxxxxxxxxxx*z3*zz%13xxxxxxxxxxxxxx1z:1zzHxq;x#&xx8;xxxxxxxx*%*%*3#O8zzVxTBxxxx*-xxxxxxx,x#%8O?zzVxc-xxxx8-xxxxxxx#:#,131,8%x*zz%xxxx;xF{&x1;xxxx[3x1%*%x[zlxxxq-x?{;xxxxxx?V#%#,*3#,*H#,x#zVxxxq-[-F{{IM4xxx(x[%*^F,*sqzVxxxj4M4#{{m*{xx8}/F:*%8^*A83*O[zHxx8_xc4#{{{{IM;*-M}=zA#,#,8,#:*31%#:cz,xx8{48&1{-#{{{{{mF}(zzzFOFzxxF{B*{I#{{{{{I1-8}=zze#%8O*%MVjIx?P*I8{{{{{{{-q}(zzV*,#%FA[Ox-x?P*{{{{{{{{j}6zzHc31%qAxxFW*{{{{{{{{q}6zzAjAx1,xxF_1{{{{{{m?Bx?K[(%(zz%jH*,xxxMW8{{{{{{-*&*-8-xx6xzz%jexxj0c4?{{{{{tq4xq(x?(zz3Mexxj0M-#41{{{{{{q;xxxFzzH*z,xxM)#0M)8&#{{{{{{x;xxx8%*zzA*z3xx?-#71-E{{{{{I.t[-xxxczzA#z3xxT>#-L{{{{{B<m[&xxxjzzz,#3*%xxT)14>{{{{5-<&'WJ_#&xxxxT%#}Kz:#,83xxMWL{{{W||5Ixxxxq}}z%M%xxMIS{{{P||J;xxxxq}}(^/Axxx{W*-#P1{P||X4xxxxx}}/:D*%xxx1_*_MB1{P||Q;1.xxxx[}}/,Kxxx*W?-1PTB1{I||Q&?5xxxx[}}axxx1PT-*I*;*I1{4||XM'xxxxj}}Yxxx8Ic&*4*{-*{&||C#'#.T.xxxxj}}Kxxx?Ix#-*{-1{&||5?.M'xxxxx}}=xxxT41Bq{m||u1.?5xxxxx}}=xxxT-#Wx8{;|||8.*Cxxxxx1}}(xxxTtx8{4|||'M.xxxxxT,}axxx[{48&T{B|||'F'xxxxxc%#A}6xxx[{B#{{-|||'xxxxxx8%#V=*(?(xxxT{{{*P|||'xxxxxx?%#V(c(xxxF{{B#f*P|||xxxxxxF%#O(c/xxx?{{I#_?4|||xxxxxxM%*Oxxxx1{{P*_*-M||XxxxxxxqHxxxx*{{_*{M||J*'xxxxxxjAq$xxx*{{f#{&F|*|'xxxxxxx8A?,F+xxx{{f*tc`8`*'xxxxxxxFA13[2xx[{{f*mjQMXxxxxxxxjH+xxx[{{m*_qJTX[.xxxxxxx*%*%@xxxF{{m1Ix#CjQT'xxxxxxxM@xxxF{{{#;x85qXM.xxxxxxx[+xxxF{{{-xM5x'#CxxxxxxxxF$M$#$xxc{{{1-x8.x15xxxxxxxxM+?+#GxxF{{{;x8.x8'xxxxxxxxc+#rxx?{{{4xM'q'x*.xxxxxxxxyxx?{{{-xM'x'x*'xxxxxxxxy9xx1I1{{4xxF'*.T.xxxxxxxx?y@xxx#{{xxF.#.M.xxxxxxxxFy@xxx#{txxT.#'?Cxxxxxxxx8yNxxx{fxxj58JF'xxxxxxx[ydxxj{_xxx.8Cc'xxxxxxxFyrxx[{Wxxx#51C#.M.#.xxxxxxx*yy+xxM{Pxxx*5?'1.MQxxxxxxqyy9xxF{Bxxx8.xTCxxxxxxjyy@xx?{BxxxF'*'x8Jxxxxxxjyy9xxF{;xxx[.x1<#.xxxxxxjyy+xxM{BxxxxxF.xxxxxxcyy$xxT{BxxxxxxxxxxxxFyyxxT{BxxxxT<8'xxxxxxx*yrxxT{I?&xxxq'#C1.xxxxxxx1ykxxT{I8-xxxjX15xxxxxxx8y]xxT{;8;xxxcn#5xxxxxxx?yUxxT{4?;xxx[|<xxxxxxx8yNxxc{&M-xxxT|Qxxxxxxx1yNxxc{-?4xxxF|gxxxxxxx*y@xxx{&?4xxx?|uxxxxxxx#y+xxx1{F-xxxF||xxxxxxxy+xxx1txxxx*||xxxxxxxy+xxx1txxxx*||xxxxxxqy+xxx?fxxxx8|uxxxxxxqy$xxxMWxxxx?|uxxxxxxqyxxxTPxxxxFQ?|xxxxxxqrxxx[BxxxxTCT'#`xxxxxxxdxxxxxxxxxxXxxxxxxxkxxxxxxxxxx#Qxxxxxxxdxxxxxxxxxx1<x?5xxxxxMUxxxxxxxxxxxx#.xxxxxTGxxxxxxxxxxc.x1'xxxxxcGxxxxxxxxxxc.x*.xxxxxc@xxxxxxxxxxxx.xxxxxj@xxxxxxxxxxxx5xxxxxjGxxxxxxxxxxxxxxxxxx@xxxxxxxxxxxxxxxxxx#9xxxxxxxxxxxxxxxxxx*9xxxxxxxxxxxxxxxxxx19xxxxxxxxxxxxxxxxxx19xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx8$xxxxxxxxxxxxxxxxxx1+xxxxxq9xM$T9*@1dxxxxxxxx+xxxxxMy9MyyyNxxxxxxx*Gxxxxjyr8yyyy9xxxxxxM2#9xxc$*+#yyyG*yyyyyxxxxM2x8+#9xxFyyyyyyyyyGxxx1$#NTyyxx8yyyyyyyyy@xxFyyyyxx?yyyyyyyyyGxx#+*yyykxx8yyyyyyyyyrxc$1yyyyxF9?yyyyyyyyyy9xxFyyy][$8Gcyyyyyyyyydxx8yyyy][+1yyyyyyyyyyGxx8yyyyyyyyyyyyyyyyGxT+8Gxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxq"
const globeCells = (() => {
    const cells = new Uint8Array(240 * 120)
    let n = 0
    for (let i = 0; i < globeMap.length; i++) {
        const c = globeMap.charCodeAt(i), v = c - (c > 92 ? 36 : 35), run = Math.floor(v / 7) + 1
        cells.fill(v % 7, n, n + run)
        n += run
    }
    return cells
})()
const globeTilt = 0.34, globeRoll = 0.2
// Where each region's light starts, how far it has to reach, and when.
const globeLight = [[39, -96, 1.15, 0.31, 0.42], [50, 9, 1.6, 0.39, 0.55], [28, 66, 1.95, 0.51, 0.68]].map(([la, lo, reach, from, to]) => {
    const a = (la * Math.PI) / 180, b = (lo * Math.PI) / 180
    return { x: Math.cos(a) * Math.cos(b), y: Math.cos(a) * Math.sin(b), z: Math.sin(a), reach, from, to }
})
// Rows of latitude, each holding only the stretch that can face the viewer, so
// every grain is on the near side at one even spacing whatever the grain count.
const globeRows = { total: 0, lat: new Float32Array(0), at: new Float32Array(0), half: new Float32Array(0) }
const globeLay = (total: number) => {
    const n = Math.round(Math.PI / Math.sqrt(TAU / total)), half: number[] = [], sum = [0]
    for (let i = 0; i < n; i++) {
        const la = Math.PI / 2 - ((i + 0.5) / n) * Math.PI
        half.push(Math.acos(clamp(-Math.tan(la) * Math.tan(globeTilt), -1, 1)))
        sum.push(sum[i] + half[i] * Math.cos(la))
    }
    globeRows.total = total
    globeRows.lat = new Float32Array(total)
    globeRows.at = new Float32Array(total)
    globeRows.half = new Float32Array(total)
    for (let i = 0; i < n; i++) {
        const a = Math.round((sum[i] / sum[n]) * total), b = Math.round((sum[i + 1] / sum[n]) * total)
        for (let k = a; k < b; k++) {
            globeRows.lat[k] = Math.PI / 2 - ((i + 0.5) / n) * Math.PI
            globeRows.at[k] = (k - a + 0.5) / (b - a)
            globeRows.half[k] = half[i]
        }
    }
}
const globe: Form = (k, q, r, t, o) => {
    const total = q ? Math.round(k / q) : globeRows.total || 13500
    if (globeRows.total !== total) globeLay(total)
    const la = globeRows.lat[k], half = globeRows.half[k]
    const facing = -1.2 + 0.7 * t + 2.5 * ss(0.25, 0.8, t) // longitude at the centre
    // A grain that turns out of sight on the left comes back in on the right.
    const lo = (fr(globeRows.at[k] - facing / (2 * half)) * 2 - 1) * half
    const cl = Math.cos(la), sl = Math.sin(la), geo = facing + lo
    const cell = clamp(Math.floor((0.5 - la / Math.PI) * 120), 0, 119) * 240 + Math.floor(fr(geo / TAU + 0.5) * 240) % 240
    const kind = globeCells[cell]
    const X = cl * Math.sin(lo), Z = cl * Math.cos(lo)
    const Y = sl * Math.cos(globeTilt) - Z * Math.sin(globeTilt), z = Math.max(0, Z * Math.cos(globeTilt) + sl * Math.sin(globeTilt))
    let lit = 0, edge = 0
    if (kind > 1) {
        const g = globeLight[kind === 4 ? 2 : kind === 3 || kind === 6 ? 1 : 0]
        const d = Math.acos(clamp(cl * Math.cos(geo) * g.x + cl * Math.sin(geo) * g.y + sl * g.z, -1, 1)) / g.reach
        const front = ss(g.from, g.to, t) * 1.15
        lit = kind > 4 ? 1 : ss(d - 0.02, d + 0.1, front)
        edge = front > 0 && front < 1.15 ? gauss(d, front - 0.05, 0.07) : 0
    }
    // Light from the upper left gives the ball its roundness.
    const sun = clamp(z * 0.72 - X * 0.42 + Y * 0.42)
    const grid = Math.min(Math.abs(fr(geo / (Math.PI / 6) + 0.5) - 0.5) * cl, Math.abs(fr(la / (Math.PI / 6) + 0.5) - 0.5)) < 0.025 ? 0.09 : 0
    if (kind) o.b = mix(0.33 + sun * 0.35, 0.93 + sun * 0.27, lit) + edge * 0.25 + (r.d - 0.5) * 0.08
    else o.b = 0.09 + sun * 0.1 + grid + 0.2 * ss(0.3, 0.05, z)
    // Land stands a little proud of the sea, and lit land a little more.
    const R = 0.9 * (kind ? 1.012 + lit * 0.02 : 1)
    o.x = (X * Math.cos(globeRoll) - Y * Math.sin(globeRoll)) * R
    o.y = -(Y * Math.cos(globeRoll) + X * Math.sin(globeRoll)) * R
    o.s = (kind ? 1.12 : 0.98) * mix(0.75, 1, ss(0, 0.5, z))
}

// 13. About. An open book whose pages lift, curl over and settle as you scroll.
// Three leaves are in the air at a time. A leaf that lands on the left is reused
// on the right with the same page on it, so the turning never visibly restarts.
const BOOK_N = 120, BOOK_R = 1.4, BOOK_LONG = 1.34
const bookNear = new Float32Array(BOOK_N * BOOK_N)
const bookNow = { t: -1, yaw: 0, left: 0, right: 0, p: [0, 0, 0], tip: [0, 0, 0], up: [0, 0, 0] }
const bookAt = { x: 0, h: 0, a: 0 }

// Height of the resting pages: a deep gutter, a swell beside it, a flat outer edge.
const bookTop = (x: number) => {
    const u = Math.min(1, Math.abs(x)), H = x < 0 ? bookNow.left : bookNow.right
    return 0.03 + H * (1 - Math.exp(-u * 11)) + 0.085 * Math.sin(Math.PI * Math.sqrt(u)) * (1 - u * 0.5)
}
// Point s along a leaf that is p of the way over. The free edge leads, then trails.
const bookLeaf = (p: number, s: number, v: number) => {
    const q = clamp(p + (v - 0.5) * 0.13 * Math.sin(p * Math.PI))
    const a0 = q * Math.PI, c = 1.15 * Math.sin(q * TAU) - 0.3 * Math.sin(a0) + 0.0011
    const fly = ss(0, 0.16, q) * ss(1, 0.84, q), side = q < 0.5 ? 1 : -1
    const x = mix(side * s, (Math.sin(a0 + c * s) - Math.sin(a0)) / c, fly)
    const h = mix(bookTop(side * s), 0.05 + (Math.cos(a0) - Math.cos(a0 + c * s)) / c, fly)
    bookAt.x = x
    bookAt.h = Math.max(h, bookTop(x) + 0.004)
    bookAt.a = mix(q < 0.5 ? 0 : Math.PI, a0 + c * s, fly)
}
const bookPut = (o: O, x: number, h: number, z: number) => {
    turn(o, x * 0.88, -h * 0.94, z * 0.9, 0.86, bookNow.yaw)
    o.y += 0.27
}
// Leaves pass in front of each other and of the book, so each scroll position
// first notes the nearest surface everywhere; grains behind it are left out.
const bookPose = (t: number) => {
    if (bookNow.t === t) return
    bookNow.t = t
    bookNow.yaw = 0.3 - t * 0.5
    bookNow.left = mix(0.07, 0.2, t)
    bookNow.right = mix(0.2, 0.07, t)
    for (let j = 0; j < 3; j++) {
        bookNow.p[j] = ss(0.02, 0.98, fr(t * 2.1 + 0.16 + j / 3))
        bookLeaf(bookNow.p[j], 1, 0.5)
        bookNow.tip[j] = bookAt.x
        bookNow.up[j] = bookAt.h
    }
    bookNear.fill(0)
    const o: O = { x: 0, y: 0, s: 0, b: 0 }, g = BOOK_N / 2 / BOOK_R
    const tri = (a: number[], b: number[], c: number[]) => {
        const D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if (Math.abs(D) < 1e-6) return
        const x1 = Math.min(BOOK_N - 1, Math.max(a[0], b[0], c[0])), y1 = Math.min(BOOK_N - 1, Math.max(a[1], b[1], c[1]))
        for (let y = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))); y <= y1; y++)
            for (let x = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))); x <= x1; x++) {
                const m = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / D
                const n = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / D
                if (m < 0 || n < 0 || m + n > 1) continue
                const near = a[2] + (b[2] - a[2]) * m + (c[2] - a[2]) * n, i = y * BOOK_N + x
                if (near > bookNear[i]) bookNear[i] = near
            }
    }
    // Surfaces 0 to 2 are leaves, 3 the resting pages, 4 the cut edge facing us.
    for (let f = 0; f < 5; f++) {
        const nu = f < 3 ? 14 : 28, nv = f < 3 ? 4 : 1, pts: number[][] = []
        for (let v = 0; v <= nv; v++)
            for (let u = 0; u <= nu; u++) {
                if (f < 3) {
                    bookLeaf(bookNow.p[f], u / nu, v / nv)
                    bookPut(o, bookAt.x, bookAt.h, (0.5 - v / nv) * BOOK_LONG)
                } else {
                    const x = (u / nu) * 2 - 1
                    bookPut(o, x, bookTop(x) * (f === 4 ? 1 - v : 1), (f === 4 ? -0.5 : 0.5 - v) * BOOK_LONG)
                }
                pts.push([(o.x + BOOK_R) * g, (o.y + BOOK_R) * g, o.s])
            }
        for (let v = 0; v < nv; v++)
            for (let u = 0; u < nu; u++) {
                const i = v * (nu + 1) + u
                tri(pts[i], pts[i + 1], pts[i + nu + 1])
                tri(pts[i + 1], pts[i + nu + 2], pts[i + nu + 1])
            }
    }
}
// What is printed at a spot: title, paragraphs, and the light reading along them.
const bookPrint = (f: number, row: number, sub: number, left: boolean, t: number) => {
    const paper = 0.67
    const line = row - 1, x = (f - 0.1) / 0.8
    if (line < 0 || line > 11 || x < 0 || x > 1 || sub >= 0.5) return paper
    const wide = line % 4 === 3 ? 0.55 : 1, start = line % 4 === 0 ? 0.1 : 0
    if (x < start || x > wide) return paper
    const behind = (fr(t * 1.9 + (left ? 0 : 0.5)) * 14 - line - x)
    return mix(0.17, 1.5, behind > 0 ? Math.exp(-behind * 0.95) : Math.exp(behind * 30))
}
const book: Form = (k, q, r, t, o) => {
    bookPose(t)
    const all = q > 0 ? k / q : 13500, m = k % 50, z0 = BOOK_LONG / 2
    if (m >= 45) {
        const set = Math.floor(k / 50)
        if (m < 47) {
            // the cut edges of all the pages below
            const n = Math.floor(all / 25), rows = Math.max(3, Math.round(Math.sqrt(n) / 5)), cols = Math.floor(n / rows)
            const i = set * 2 + m - 45, w = (i % rows) / rows, x = ((Math.floor(i / rows) % cols) / (cols - 1)) * 2 - 1
            o.b = i % rows % 2 ? 0.34 : 0.68
            bookPut(o, x, bookTop(x) * (w + 0.5 / rows), -z0)
        } else {
            // the cover boards, a rim showing all round
            const n = Math.floor((all * 3) / 50), i = set * 3 + m - 47, lane = i % 2
            const hw = 1.05 + lane * 0.025, hz = z0 + 0.05 + lane * 0.025, way = (Math.floor(i / 2) / Math.floor(n / 2)) * 4 * (hw + hz)
            const a = way % (4 * (hw + hz))
            const x = a < 2 * hw ? a - hw : a < 2 * hw + 2 * hz ? hw : a < 4 * hw + 2 * hz ? 3 * hw + 2 * hz - a : -hw
            const z = a < 2 * hw ? -hz : a < 2 * hw + 2 * hz ? a - 2 * hw - hz : a < 4 * hw + 2 * hz ? hz : 4 * hw + 3 * hz - a
            o.b = 0.4 + lane * 0.12
            bookPut(o, x, 0, z)
        }
    } else {
        // Every page is a full grid sized from the grain count.
        const slot = Math.floor(m / 9), i = Math.floor(k / 50) * 9 + (m % 9), n = all * 0.18
        const per = Math.max(2, Math.round(Math.sqrt(n * BOOK_LONG) / 14)), rows = per * 14, cols = Math.floor(n / rows)
        const u = (i % cols) / (cols - 1), row = Math.floor(i / cols) % rows, v = row / (rows - 1)
        const z = (0.5 - v) * BOOK_LONG
        let left = slot === 4, lit = 0
        if (slot < 3) {
            bookLeaf(bookNow.p[slot], u, v)
            const a = bookAt.a, nx = -Math.sin(a), nh = Math.cos(a)
            const cx = 3.6 * Math.cos(0.86) * Math.sin(bookNow.yaw) - bookAt.x, ch = 3.6 * Math.sin(0.86) - bookAt.h
            left = nx * cx + nh * ch < 0
            lit = (left ? -1 : 1) * (nx * -0.55 + nh * 0.83)
        } else {
            const x = left ? -u : u
            bookAt.x = x
            bookAt.h = bookTop(x)
            const slope = (bookTop(x + (left ? -0.02 : 0.02)) - bookAt.h) / 0.02 * (left ? -1 : 1)
            lit = (slope * 0.55 + 0.83) / Math.hypot(1, slope)
            // turning leaves shade the page they hang over
            for (let j = 0; j < 3; j++) {
                const tip = bookNow.tip[j] * (left ? -1 : 1), up = bookNow.up[j]
                if (tip > 0) lit *= 1 - 0.4 * ss(tip + 0.12, tip - 0.12, u) * ss(0.2, 0.32, up) * (1 - up * 0.6)
            }
        }
        const ink = bookPrint(left ? 1 - u : u, Math.floor(row / per), (row % per) / per, left, t)
        o.b = ink * (ink > 0.9 ? 1 : 0.42 + 0.72 * clamp(lit)) + (u > 0.985 ? 0.2 : 0)
        bookPut(o, bookAt.x, bookAt.h, z)
    }
    const gx = Math.round(((o.x + BOOK_R) * BOOK_N) / 2 / BOOK_R), gy = Math.round(((o.y + BOOK_R) * BOOK_N) / 2 / BOOK_R)
    if (gx >= 0 && gy >= 0 && gx < BOOK_N && gy < BOOK_N && o.s < bookNear[gy * BOOK_N + gx] - (m < 27 ? 0.022 : 0.007)) o.s = o.b = 0
}

// 14. Speech research. A voice streams in as a solid, turned like wood on a
// lathe. Its leading end comes apart into sounds, and each one drops into a line.
const voiceShape = { x0: -0.98, cut: -0.3, w: 0.2, first: 0.05, step: 0.027, rows: 4, perRow: 6, y: -0.5, yaw: 0.3 }
const voiceAmp = (s: number) =>
    0.09 + 0.33 * Math.abs(Math.sin(s * 3.1)) ** 1.4 * (0.62 + 0.38 * Math.sin(s * 1.27 + 1)) + 0.022 * Math.sin(s * 31)
const voiceWidth = (j: number) => 0.2 + hsh(j, 4) * 0.11
const voice: Form = (k, q, r, t, o) => {
    const { x0, cut, w, first, step, rows, perRow, y: Y, yaw } = voiceShape
    const speed = w / step, all = q > 0 ? k / q : 13500, five = Math.floor(k / 5)
    // light from above, and dark grooves that travel with the sound
    const skin = (s: number, a: number, R: number) => {
        const groove = fr(s / 0.06) < 0.3 ? 0.5 : 1
        return (0.3 + 0.42 * Math.max(0, Math.sin(-a + 0.5)) + R * 0.75) * groove + 0.45 * Math.max(0, Math.sin(-a * 1.1 + 0.35)) ** 14
    }
    if (k % 5 < 2) {
        const i = five * 2 + (k % 5), L = 1.75, cols = Math.round(Math.sqrt(all * 0.52)), high = Math.floor((all * 0.4) / cols)
        const x = cut + fr((i % cols) / cols - (t * speed) / L) * L, s = x + t * speed, R = voiceAmp(s)
        const a = ((Math.floor(i / cols) % high) / (high - 1) - 0.5) * Math.PI
        o.b = skin(s, a, R)
        turn(o, x, Y + Math.sin(a) * R, -Math.cos(a) * R, 0, yaw)
        return
    }
    const i = five * 3 + (k % 5) - 2, n = rows * perRow, j = i % n, start = first + j * step
    const u = (t - start) / 0.1, e = ss(0, 1, u), arc = Math.sin(e * Math.PI)
    // A block shows its front, its top and its right side.
    const bw = voiceWidth(j), bh = 0.14, bd = 0.12
    const g = Math.sqrt((bw * bh + bw * bd + bh * bd) / ((all * 0.6) / n))
    const nx = Math.max(2, Math.floor(bw / g)), ny = Math.max(2, Math.floor(bh / g)), nz = Math.max(2, Math.floor(bd / g))
    const c = Math.floor(i / n) % (nx * ny + nx * nz + ny * nz), f = c < nx * ny ? 0 : c < nx * ny + nx * nz ? 1 : 2
    const d = f === 0 ? c : f === 1 ? c - nx * ny : c - nx * ny - nx * nz, m = f === 2 ? nz : nx
    const p = (d % m) / (m - 1) - 0.5, v = Math.floor(d / m) / ((f === 1 ? nz : ny) - 1) - 0.5
    const lx = (f === 2 ? 0.5 : p) * bw, ly = f === 1 ? -bh / 2 : v * bh, lz = f === 0 ? -bd / 2 : (f === 1 ? v : p) * bd
    // Until it is let go, the same grains are a slice of the voice.
    const cx = x0 + Math.max(-0.3, start - t) * speed, free = ss(cut + 0.12, cut - 0.3, cx)
    const s0 = x0 + start * speed, sx = f === 2 ? 0.5 : p, R = voiceAmp(s0 + sx * w)
    const a = (f === 0 ? (v + 0.5) * 0.62 - 0.12 : (v + 0.5) * 0.38 - 0.5) * Math.PI
    const rr = R * (1 - free * 0.12), round = Math.SQRT2 * rr
    const hx = x0 + Math.max(0, start - t) * speed + sx * w * (1 - free * 0.55)
    const hy = Y + (f === 2 ? v * round * Math.sqrt(2 - 4 * p * p) : Math.sin(a) * rr)
    const hz = f === 2 ? p * round * Math.sqrt(2 - 4 * v * v) : -Math.cos(a) * rr
    // Its place in the line. Every line starts at the same margin.
    const row = Math.floor(j / perRow), nth = j % perRow
    let X = -0.98 + bw / 2
    for (let b = 0; b < nth; b++) X += voiceWidth(row * perRow + b) + (hsh(row * perRow + b, 9) < 0.35 ? 0.11 : 0.035)
    const roll = (1 - e) * e * 5, cr = Math.cos(roll), sr = Math.sin(roll)
    const tx = X + lx * cr - ly * sr, ty = 0.2 + row * 0.235 + lx * sr + ly * cr - arc * 0.16
    const read = gauss(row * perRow + nth, (t - 0.15) / step - 1.5, 1.6) * ss(0.9, 1, u)
    const tone = f === 1 ? 0.98 : f === 2 ? 0.3 : 0.42 + hsh(j, 6) * 0.22
    o.b = mix(mix(f === 2 ? 0.18 : skin(s0 + p * w, a, R), f === 2 ? 0.2 : 1, free * 0.45), tone + read * 0.4, e) + arc * 0.3
    const from = { x: 0, y: 0, s: 1, b: 1 }
    turn(from, hx, hy, hz, 0, yaw)
    const bright = o.b
    turn(o, tx, ty, lz, -0.3, 0)
    o.x = mix(from.x, o.x, e)
    o.y = mix(from.y, o.y + 0.03, e)
    o.s = mix(from.s * 1.25, o.s, e) * (1 + arc * 0.2)
    o.b = bright
    // slices still inside the voice are not drawn twice
    if (cx > cut + w) o.s = o.b = 0
}

// 15. The workflow. A pencil draws the plan line by line, then is laid down,
// and the building climbs out of those lines by itself, block by block.
const DRIVE_CH = 0.1, DRIVE_FLIGHT = 0.05, DRIVE_G = 0.5
// x0, x1, z0, z1, courses, build starts, build ends
const DRIVE_BOX = [
    [-0.12, 0.2, -0.06, 0.26, 13, 0.5, 0.77],
    [-0.6, -0.12, -0.06, 0.3, 7, 0.48, 0.69],
    [0.2, 0.6, -0.34, 0.3, 4, 0.47, 0.63],
    [-0.6, -0.02, -0.34, -0.06, 2, 0.45, 0.56],
]
// Pencil strokes in order: the four outlines, two doors, then the dimensions.
const DRIVE_PEN = (() => {
    const runs: number[][][] = DRIVE_BOX.map(([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d], [a, c]])
    for (const [x, z, f] of [[-0.02, -0.34, 1], [0.2, -0.34, -1]])
        runs.push(Array.from({ length: 7 }, (_, i) => [x + f * Math.sin((i / 6) * 1.57) * 0.11, z - Math.cos((i / 6) * 1.57) * 0.11]))
    runs.push([[-0.6, -0.5], [0.6, -0.5]], [[0.74, -0.34], [0.74, 0.3]])
    for (const x of [-0.6, -0.02, 0.2, 0.6]) runs.push([[x, -0.535], [x, -0.465]])
    for (const z of [-0.34, 0.3]) runs.push([[0.7, z], [0.78, z]])
    const segs: { a: number[]; b: number[]; ink: boolean; len: number; at: number }[] = []
    let at = 0
    const add = (a: number[], b: number[], ink: boolean) => {
        const len = Math.hypot(b[0] - a[0], b[1] - a[1])
        segs.push({ a, b, ink, len, at })
        at += len * (ink ? 1 : 0.35)
    }
    runs.forEach((p, i) => {
        if (i) { const e = runs[i - 1]; add(e[e.length - 1], p[0], false) }
        for (let j = 1; j < p.length; j++) add(p[j - 1], p[j], true)
    })
    return { segs, ink: segs.filter((s) => s.ink), total: at, inked: segs.reduce((n, s) => n + (s.ink ? s.len : 0), 0) }
})()
// Front, right and top of each volume, each given grains by its area.
const DRIVE_FACE = (() => {
    const list = DRIVE_BOX.flatMap(([a, b, c, d, n], i) => [[i, 0, b - a, n * DRIVE_CH], [i, 1, d - c, n * DRIVE_CH], [i, 2, b - a, d - c]])
    const sum = list.reduce((n, f) => n + f[2] * f[3], 0)
    let at = 0
    return list.map(([i, side, w, h]) => { const from = at; at += (w * h) / sum; return { i, side, w, h, from, to: at } })
})()
// Camera and wall heights depend on scroll alone, so they are worked out once per t.
const driveView = { t: -1, rx: 0.56, ry: 0, eye: [0, 0, 0], risen: [0, 0, 0, 0] }
const driveAt = (t: number) => {
    const V = driveView
    if (V.t === t) return V
    V.t = t
    V.ry = 0.5 + t * 0.55
    V.eye = [3.4 * Math.cos(V.rx) * Math.sin(V.ry), -3.4 * Math.sin(V.rx), -3.4 * Math.cos(V.rx) * Math.cos(V.ry)]
    V.risen = DRIVE_BOX.map((B) => B[4] * clamp((t - B[5] - DRIVE_FLIGHT) / (B[6] - B[5] - DRIVE_FLIGHT)) * DRIVE_CH)
    return V
}
const drive: Form = (k, q, r, t, o) => {
    const N = q > 0 ? k / q : 13500, { rx, ry, eye, risen } = driveAt(t)
    // Height is measured up from the sheet. Whatever stands behind a finished wall is dropped.
    const put = (x: number, h: number, z: number, own: number) => {
        const y = DRIVE_G - h, dx = eye[0] - x, dy = eye[1] - y, dz = eye[2] - z
        turn(o, x, y, z, rx, ry)
        if (own >= 0) o.s *= 1.16
        for (let i = 0; i < 4; i++) {
            const H = risen[i]
            if (i === own || H < 0.02) continue
            const B = DRIVE_BOX[i], e = 0.006
            const ax = (B[0] + e - x) / dx, bx = (B[1] - e - x) / dx, az = (B[2] + e - z) / dz, bz = (B[3] - e - z) / dz
            const near = Math.max(Math.min(ax, bx), Math.min(az, bz), 0)
            const far = Math.min(Math.max(ax, bx), Math.max(az, bz), (DRIVE_G - H + e - y) / dy)
            if (far > near) { o.s = o.b = 0; return }
        }
    }
    const pen = clamp((t - 0.1) / 0.34) * DRIVE_PEN.total
    const kind = k % 40, m = Math.floor(k / 40)
    if (kind === 0) {
        // The pencil. It follows the line, then lies along the edge of the sheet.
        const s = DRIVE_PEN.segs.find((g) => pen <= g.at + g.len * (g.ink ? 1 : 0.35)) ?? DRIVE_PEN.segs[DRIVE_PEN.segs.length - 1]
        const f = clamp((pen - s.at) / (s.len * (s.ink ? 1 : 0.35)))
        const e = ss(0.44, 0.52, t), lift = s.ink ? 0 : Math.sin(f * Math.PI) * 0.05
        const px = mix(mix(s.a[0], s.b[0], f), -0.74, e), pz = mix(mix(s.a[1], s.b[1], f), -0.61, e)
        const ph = mix(lift, 0.025, e) + Math.sin(e * Math.PI) * 0.25
        const a = mix(0.85, 0, e), n = Math.max(20, Math.floor(N / 40 / 5)), u = ((Math.floor(m / 5) % n) / (n - 1)) * 0.7
        const w = ((m % 5) / 4 - 0.5) * 0.05 * clamp(u / 0.09, 0.1)
        const dx = Math.cos(a) * mix(Math.cos(ry), 1, e), dz = Math.cos(a) * Math.sin(ry) * (1 - e)
        o.b = u < 0.09 ? 1.25 : u > 0.62 ? 1.1 : u > 0.58 ? 0.3 : [0.62, 0.95, 1.15, 0.78, 0.55][m % 5]
        put(px + dx * u, ph + Math.sin(a) * u, pz + dz * u, -1)
        // width is laid out on screen, across the shaft
        const ox = o.x, oy = o.y, os = o.s, ob = o.b
        o.b = 1
        turn(o, px + dx * (u + 0.1), DRIVE_G - ph - Math.sin(a) * (u + 0.1), pz + dz * (u + 0.1), rx, ry)
        const vx = o.x - ox, vy = o.y - oy, vl = Math.hypot(vx, vy) || 1
        o.x = ox - (vy / vl) * w
        o.y = oy + (vx / vl) * w
        o.s = os
        o.b = ob
        return
    }
    if (kind < 6) {
        // The sheet: its edge and a faint ruled grid.
        const X = 0.86, Z = 0.68
        let x: number, z: number
        if (r.d < 0.34) {
            const u = r.a * (X + Z) * 2, side = r.b < 0.5 ? -1 : 1
            if (u < X * 2) { x = u - X; z = side * Z } else { z = u - X * 2 - Z; x = side * X }
            o.b = 0.72
        } else {
            const u = r.a * (9 * Z + 7 * X)
            if (u < 9 * Z) { x = (Math.floor(r.b * 9) - 4) * 0.172; z = (r.c * 2 - 1) * Z } else { z = (Math.floor(r.b * 7) - 3) * 0.17; x = (r.c * 2 - 1) * X }
            o.b = 0.25
        }
        return put(x, 0, z, -1)
    }
    if (kind < 10) {
        // Pencil lines, each grain at a fixed place along the strokes.
        let u = r.a * DRIVE_PEN.inked, j = 0
        while (j < DRIVE_PEN.ink.length - 1 && u > DRIVE_PEN.ink[j].len) u -= DRIVE_PEN.ink[j++].len
        const s = DRIVE_PEN.ink[j], f = u / s.len, fresh = pen - s.at - u, w = (r.b - 0.5) * 0.012
        o.b = fresh > 0 ? 0.92 + 0.3 * Math.exp(-fresh * 3) : 0
        return put(mix(s.a[0], s.b[0], f) + w, 0, mix(s.a[1], s.b[1], f) + w, -1)
    }
    const M = Math.floor(N / 40) * 30, idx = m * 30 + kind - 10, at = (idx + 0.5) / M
    const F = DRIVE_FACE.find((g) => at < g.to) ?? DRIVE_FACE[DRIVE_FACE.length - 1]
    const [x0, x1, z0, , courses, t0, t1] = DRIVE_BOX[F.i], i = Math.floor(idx - F.from * M), n = (F.to - F.from) * M
    const nx = Math.max(2, Math.round(Math.sqrt((n * F.w) / F.h))), ny = Math.max(2, Math.floor(n / nx))
    const u = ((i % nx) + 0.5) / nx, v = ((Math.floor(i / nx) % ny) + 0.5) / ny
    const first = DRIVE_PEN.ink[F.i * 4].at
    if (F.side === 2) {
        const x = x0 + u * F.w, z = z0 + v * F.h, H = risen[F.i], up = ss(0, 0.05, H)
        const rim = Math.min(u * F.w, (1 - u) * F.w, v * F.h, (1 - v) * F.h) < 0.024
        const drawn = ss(0, 0.2, pen - first - (F.w + F.h) * 2 * (0.4 + v * 0.6))
        o.b = mix((fr((x + z) * 11) < 0.4 ? 0.46 : 0.1) * drawn, rim ? 1.12 : 0.82, up)
        return put(x, H, z, F.i)
    }
    const wide = Math.round(F.w / 0.13), lv = Math.min(courses - 1, Math.floor(v * courses)), shift = (lv % 2) * 0.5
    const bu = u * wide + shift, id = Math.floor(bu), order = (F.side + u * 0.999) / 2
    const step = (t1 - t0 - DRIVE_FLIGHT) / courses
    const go = t0 + (lv + Math.floor(order * 6) / 6) * step, e = ss(0, 1, (t - go) / DRIVE_FLIGHT), fly = Math.sin(e * Math.PI)
    // Until its turn a block lies flat in its own pencil line.
    const h = (lv + fly * 0.9) * DRIVE_CH * e + (v * courses - lv) * DRIVE_CH * ss(0, 0.4, e)
    const x = F.side ? x1 + fly * 0.16 : x0 + u * F.w, z = F.side ? z0 + u * F.w : z0 - fly * 0.16
    const seam = fr(bu) * (F.w / wide) < F.w / nx || fr(v * courses) * ny < courses
    const sweep = gauss(h, -0.2 + fr((t - 0.52) * 3.2) * 1.9, 0.09) * ss(0.52, 0.56, t)
    const wall = seam ? 0.16 : (F.side ? 0.44 : 0.68) + (hsh(id + F.side * 9, lv + F.i * 17) - 0.5) * 0.2 + sweep * 0.4
    // Only the grains that hold still under fast scrolling show there, so the line stays a line.
    const inked = Math.abs(r.b - 0.3) < 0.14 && pen - first - (F.side ? DRIVE_BOX[F.i][1] - x0 : 0) - u * F.w > 0 ? 0.92 : 0
    o.b = mix(mix(inked, 1.2, ss(0, 0.2, e)), wall, ss(0.75, 1, e))
    put(x, h, z, F.i)
}

export type Label = { text: string; x: number; y: number; from?: number; to?: number; align?: "left" | "center" | "right"; big?: boolean }
type Scene = { form: Form | null; side: -1 | 0 | 1; name: string; labels?: Label[] }
export const SCENES: Scene[] = [
    { form: null, side: 1, name: "Rajarshi Agarwal" },
    { form: sortByHand, side: 1, name: "How I work" },
    {
        form: sieves, side: -1, name: "How I work",
        labels: [
            { text: "vector matching", x: 0, y: -0.84, from: 0.12, align: "center" },
            { text: "gradient boosting", x: 0.62, y: 0.12, from: 0.24 },
            { text: "agents", x: 0.32, y: 0.72, from: 0.36 },
        ],
    },
    { form: dial, side: 1, name: "How I work", labels: [{ text: "analyst time", x: 0, y: 1.13, from: 0.15, align: "center" }] },
    { form: swap, side: -1, name: "How I work", labels: [{ text: "the platform stays", x: 0, y: -1, from: 0.15, align: "center" }] },
    { form: reel, side: 0, name: "What I did" },
    { form: river, side: 1, name: "Learning the domain", labels: [{ text: "triage", x: 0.12, y: 0.24, from: 0.35, align: "center" }] },
    {
        form: sheets, side: -1, name: "Auctions CMS",
        labels: [
            { text: "Angular", x: 0.74, y: -0.6, from: 0.3 },
            { text: "Node", x: 0.78, y: 0.06, from: 0.36 },
            { text: "PostgreSQL", x: 0.88, y: 0.8, from: 0.42 },
        ],
    },
    {
        form: classify, side: 1, name: "Auction classification",
        labels: [
            { text: "vector matching", x: -0.72, y: -1.0, from: 0.15, align: "center" },
            { text: "gradient boosting", x: -0.1, y: -0.8, from: 0.25, align: "center" },
            { text: "agents", x: 0.52, y: -0.62, from: 0.35, align: "center" },
        ],
    },
    { form: hub, side: -1, name: "Shared LangGraph platform", labels: [{ text: "central repo", x: 0, y: 0.5, from: 0.15, align: "center" }] },
    {
        form: extract, side: 1, name: "Auction extraction",
        labels: [
            { text: "article", x: -1.12, y: -1.1, from: 0.12 },
            { text: "auction record", x: 0.38, y: -1.1, from: 0.28 },
        ],
    },
    { form: branches, side: -1, name: "Financial extraction" },
    { form: gate, side: 1, name: "Model selection and governance", labels: [{ text: "evaluation pipeline", x: 0, y: -1.02, from: 0.15, align: "center" }] },
    {
        form: rings, side: -1, name: "Funds extraction",
        labels: [
            { text: "92% recall", x: 0, y: -0.11, from: 0.1, align: "center", big: true },
            { text: "91% precision", x: 0, y: 0.11, from: 0.22, align: "center", big: true },
        ],
    },
    { form: resolve, side: 0, name: "The impact" },
    { form: minutes, side: 1, name: "The impact", labels: [{ text: "minutes of analyst time per item", x: 0, y: 1.17, from: 0.12, align: "center" }] },
    {
        form: split, side: -1, name: "The impact",
        labels: [
            { text: "70 automatic", x: -0.72, y: -0.96, from: 0.3 },
            { text: "20 autofilled, then checked", x: -0.84, y: 0.115, from: 0.32 },
            { text: "10 manual", x: -0.92, y: 0.65, from: 0.34 },
        ],
    },
    {
        form: globe, side: 1, name: "The impact",
        labels: [
            { text: "North America", x: -1.08, y: -0.96, from: 0.32 },
            { text: "EMEA", x: 1.08, y: -0.96, from: 0.42, align: "right" },
            { text: "APAC", x: 1.08, y: 0.96, from: 0.54, align: "right" },
        ],
    },
    { form: book, side: -1, name: "About" },
    {
        form: voice, side: 1, name: "About",
        labels: [
            { text: "speech", x: 0.45, y: -1.1, from: 0.15, align: "center" },
            { text: "text", x: -0.98, y: 1.2, from: 0.45 },
        ],
    },
    {
        form: drive, side: -1, name: "About",
        labels: [
            { text: "plan", x: -0.86, y: 0.86, from: 0.16, align: "center" },
            { text: "build", x: 0.42, y: -0.72, from: 0.64 },
        ],
    },
    { form: null, side: 1, name: "Contact" },
]

export function box(i: number, W: number, H: number) {
    const side = SCENES[i].side
    if (W < 810 && i > 5 && i !== 13 && i !== 14 && i < 21) {
        const room = Math.max(120, H - 480) // chapter text needs about 480px at the bottom
        return { cx: W * 0.5, cy: Math.min(H * 0.235, room * 0.545), S: Math.min(W * 0.4, H * 0.17, room * 0.45) }
    }
    if (W < 810) return { cx: W * 0.5, cy: side ? H * 0.235 : H * 0.5, S: side ? Math.min(W * 0.4, H * 0.17) : W * 0.5 }
    const slim = W < 1200 // narrow screens: keep picture and labels out of the text column
    const S = Math.min(W * (slim ? 0.17 : 0.225), H * 0.385)
    return { cx: W * (0.5 + side * (slim ? 0.255 : 0.225)), cy: H * 0.5, S: side ? S : Math.min(W * 0.27, H * 0.5) }
}

// ---------------------------------------------------------------------- field
const BAYER = [0, 48, 12, 60, 3, 51, 15, 63, 32, 16, 44, 28, 35, 19, 47, 31, 8, 56, 4, 52, 11, 59, 7, 55, 40, 24, 36, 20, 43, 27, 39, 23, 2, 50, 14, 62, 1, 49, 13, 61, 34, 18, 46, 30, 33, 17, 45, 29, 10, 58, 6, 54, 9, 57, 5, 53, 42, 26, 38, 22, 41, 25, 37, 21]
const LEVEL = [0, 0.33, 0.6, 0.8]

export class Field {
    n = 0
    cols = 0
    rows = 0
    cell = 6
    W = 0
    H = 0
    data = new Float32Array(0) // x, y, size, brightness
    private tone = new Float32Array(0)
    private alpha = new Float32Array(0)
    private rnd = new Float32Array(0)
    private rank = new Int32Array(0)
    private thr = new Float32Array(0)
    private built = 0

    constructor(W: number, H: number, img: HTMLImageElement | null) {
        this.W = W
        this.H = H
        const phone = W < 810
        this.cell = Math.max(phone ? 5 : 6, Math.sqrt((W * H) / (phone ? 12000 : 25000)))
        this.cols = Math.ceil(W / this.cell)
        this.rows = Math.ceil(H / this.cell)
        const n = (this.n = this.cols * this.rows)
        this.data = new Float32Array(n * 4)
        this.rnd = new Float32Array(n * 4)
        this.rank = new Int32Array(n)
        this.thr = new Float32Array(n)
        this.tone = new Float32Array(n)
        this.alpha = new Float32Array(n)
        let seed = 7
        const rand = () => {
            seed = (seed + 0x6d2b79f5) | 0
            let x = Math.imul(seed ^ (seed >>> 15), 1 | seed)
            x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
            return ((x ^ (x >>> 14)) >>> 0) / 4294967296
        }
        for (let i = 0; i < n * 4; i++) this.rnd[i] = rand()
        for (let i = 0; i < n; i++) this.rank[i] = i
        for (let i = n - 1; i > 0; i--) {
            const j = Math.floor(rand() * (i + 1)), a = this.rank[i]
            this.rank[i] = this.rank[j]
            this.rank[j] = a
        }
        for (let i = 0; i < n; i++) {
            const c = i % this.cols, r = Math.floor(i / this.cols)
            this.thr[i] = ((BAYER[(r % 8) * 8 + (c % 8)] + 0.5) / 64) * 0.82 + this.rnd[i * 4] * 0.18
        }
        this.built = Math.floor(n * 0.54)
        if (img) this.readPortrait(img, phone)
    }

    private readPortrait(img: HTMLImageElement, phone: boolean) {
        const { cols, rows, n } = this
        const ratio = img.naturalWidth / img.naturalHeight
        let fitW = phone ? cols * 1.12 : rows * 0.96 * ratio
        let px = phone ? (cols - fitW) / 2 : cols - fitW * 0.9
        // Narrow desktop: the face spans 0.256 to 0.736 of the image, so hold it between the text and the right edge.
        const clear = cols * 0.2 + 340 / this.cell
        if (!phone && px + fitW * 0.256 < clear) {
            fitW = Math.min(fitW, (cols - clear) / 0.48)
            px = clear - fitW * 0.256
        }
        const fitH = fitW / ratio, py = phone ? rows * 0.03 : rows - fitH
        const cv = document.createElement("canvas")
        cv.width = cols
        cv.height = rows
        const g = cv.getContext("2d", { willReadFrequently: true })
        if (!g) return
        g.imageSmoothingQuality = "high"
        g.drawImage(img, px, py, fitW, fitH)
        const d = g.getImageData(0, 0, cols, rows).data
        const lum = new Float32Array(n)
        for (let i = 0; i < n; i++) {
            this.alpha[i] = d[i * 4 + 3] / 255
            lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255
        }
        const sharp = lum.slice(), face: number[] = []
        for (let r = 2; r < rows - 2; r++)
            for (let c = 2; c < cols - 2; c++) {
                const i = r * cols + c, rel = (r - py) / fitH
                if (this.alpha[i] < 0.2 || rel < 0.14 || rel > 0.66) continue
                const near = (lum[i - 1] + lum[i + 1] + lum[i - cols] + lum[i + cols]) / 4
                const far = (lum[i - 2] + lum[i + 2] + lum[i - 2 * cols] + lum[i + 2 * cols]) / 4
                const diff = lum[i] - (near * 0.55 + far * 0.45)
                sharp[i] = clamp(lum[i] + diff * (diff < 0 ? 1.28 : 0.77))
                face.push(sharp[i])
            }
        face.sort((a, b) => a - b)
        const lo = face[Math.floor(face.length * 0.12)] ?? 0.1, hi = face[Math.floor(face.length * 0.9)] ?? 0.7
        for (let i = 0; i < n; i++) {
            const c = i % cols, r = Math.floor(i / cols), rel = (r - py) / fitH
            const f = clamp((sharp[i] - lo) / Math.max(0.12, hi - lo)) ** 1.1 * 0.92
            const body = lum[i] < 0.45 ? 0.16 + lum[i] * 0.22 : 0.42 + lum[i] * 0.14
            this.tone[i] = mix(f, body, clamp((rel - 0.66) / 0.06))
            this.alpha[i] *= clamp((c - px) / (fitW * 0.16)) * clamp((py + fitH - r) / (phone ? fitH * 0.3 : fitH * 0.03))
        }
    }

    // scene a at ta, travelling to scene b at tb by m (0..1)
    compute(a: number, ta: number, b: number, tb: number, m: number, now: number, wind: number, mx: number, my: number) {
        const { n, cols, cell, W, H, rnd, rank, data, built } = this
        const A = SCENES[a], B = SCENES[b], ba = box(a, W, H), bb = box(b, W, H)
        const o: O = { x: 0, y: 0, s: 1, b: 0 }, R: R = { a: 0, b: 0, c: 0, d: 0 }
        const tm = now * 0.0013
        const phone = W < 810
        const travel = m > 0 && m < 1
        for (let i = 0; i < n; i++) {
            const k = rank[i], i4 = i * 4
            const c = i % cols, r = (i / cols) | 0
            const hx = (c + 0.5) * cell, hy = (r + 0.5) * cell
            const r1 = rnd[i4], r2 = rnd[i4 + 1]
            const ie = c + 6 * Math.sin(r * 0.08 + tm * 0.6), de = r + 6 * Math.cos(c * 0.09 - tm * 0.5)
            const wave = ((Math.sin(ie * 0.09 + tm * 0.9) + Math.sin(de * 0.11 - tm * 0.7) + Math.sin((ie + de) * 0.06 + tm * 0.5)) / 3) * 0.5 + 0.12
            const dx = hx - mx, dy = hy - my, dd = dx * dx + dy * dy
            const glow = dd < 32000 ? 0.34 * (1 - dd / 32000) ** 2 : 0
            const home = k >= built
            let e = m
            if (travel) {
                const del = (hx / W) * 0.34 + r1 * 0.3 + (1 - hy / H) * 0.12
                e = ss(0, 1, clamp((m * 1.76 - del) / 1))
            }
            let x0 = hx, y0 = hy, s0 = 1, b0 = 0, x1 = hx, y1 = hy, s1 = 1, b1 = 0
            if (e < 1) {
                if (A.form && !home) {
                    R.a = r1; R.b = r2; R.c = rnd[i4 + 2]; R.d = rnd[i4 + 3]
                    A.form(k, k / built, R, ta, o)
                    x0 = ba.cx + o.x * ba.S; y0 = ba.cy + o.y * ba.S; s0 = o.s; b0 = o.b
                } else b0 = this.homeTone(i, wave + glow, A, hx, hy, phone)
            }
            if (e > 0) {
                if (B.form && !home) {
                    R.a = r1; R.b = r2; R.c = rnd[i4 + 2]; R.d = rnd[i4 + 3]
                    B.form(k, k / built, R, tb, o)
                    x1 = bb.cx + o.x * bb.S; y1 = bb.cy + o.y * bb.S; s1 = o.s; b1 = o.b
                } else b1 = this.homeTone(i, wave + glow, B, hx, hy, phone)
            }
            let x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e
            let s = s0 + (s1 - s0) * e, br = b0 + (b1 - b0) * e
            if (e > 0 && e < 1 && !(home && A.form && B.form)) {
                const g = Math.sin(e * Math.PI), an = 2.4 * Math.sin(hx * 0.0042 + a) + 2.4 * Math.cos(hy * 0.005 - a) + r2 * 1.3
                x += Math.cos(an) * g * W * 0.12
                y += Math.sin(an) * g * H * 0.17
                br += g * 0.12
                s *= 1 - g * 0.15
            }
            if (!home || (!A.form && e < 1)) {
                y += wind * (r2 - 0.3) * (A.form || e > 0 ? 34 : 10)
                if (A.form && !home) {
                    const ux = x - mx, uy = y - my, u2 = ux * ux + uy * uy
                    if (u2 < 12000) { const f = (1 - u2 / 12000) ** 2 * 0.5; x += ux * f; y += uy * f; br += f * 0.4 }
                }
            }
            data[i4] = x
            data[i4 + 1] = y
            data[i4 + 2] = s * (cell - 1)
            data[i4 + 3] = br
        }
    }

    private homeTone(i: number, wave: number, S: Scene, hx: number, hy: number, phone: boolean) {
        let tone = wave
        if (S.form) {
            const text = phone ? hy / this.H : S.side ? (S.side > 0 ? 1 - hx / this.W : hx / this.W) : 0.4
            tone = wave * (0.62 - 0.66 * ss(0.3, 0.62, text))
        } else {
            const a = this.alpha[i]
            tone = wave * (1 - a) * (phone ? 1 - 0.8 * ss(0.5, 0.75, hy / this.H) : 1 - 0.35 * ss(0.5, 0.1, hx / this.W)) + (this.tone[i] + (wave - 0.1) * 0.13) * a
        }
        return LEVEL[clamp(Math.floor(tone * 3 + this.thr[i]), 0, 3)]
    }
}

export const RAMP: [number, number[]][] = [
    [0, [14, 14, 14]], [0.15, [32, 24, 15]], [0.35, [66, 48, 29]], [0.6, [116, 83, 48]],
    [0.8, [164, 121, 74]], [0.96, [208, 161, 98]], [1.15, [237, 231, 214]],
]
