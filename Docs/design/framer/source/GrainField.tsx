import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { Field, RAMP, SCENES, FADE, SCENE_COUNT, box, clamp, film, onFrame, reduced, ss } from "./JourneyCore.tsx"

const VERT = `attribute vec4 g;uniform vec2 r;uniform float d;varying float b;void main(){gl_Position=vec4(g.x/r.x*2.-1.,1.-g.y/r.y*2.,0.,1.);gl_PointSize=g.z*d;b=g.w;}`
const FRAG = `precision mediump float;varying float b;void main(){if(b<.07)discard;vec3 c=vec3(${RAMP[0][1].map((v) => (v / 255).toFixed(4)).join(",")});${RAMP.slice(1)
    .map(([p, c], i) => `c=mix(c,vec3(${c.map((v) => (v / 255).toFixed(4)).join(",")}),clamp((b-${RAMP[i][0].toFixed(3)})/${(p - RAMP[i][0]).toFixed(3)},0.,1.));`)
    .join("")}gl_FragColor=vec4(c,1.);}`

function css(b: number) {
    let i = 1
    while (i < RAMP.length - 1 && RAMP[i][0] < b) i++
    const [p0, c0] = RAMP[i - 1], [p1, c1] = RAMP[i], t = clamp((b - p0) / (p1 - p0))
    return `rgb(${c0.map((v, k) => Math.round(v + (c1[k] - v) * t)).join(",")})`
}

function load(src: string) {
    return new Promise<HTMLImageElement | null>((done) => {
        if (!src) return done(null)
        const img = new Image()
        img.crossOrigin = "anonymous"
        img.onload = () => done(img)
        img.onerror = () => done(null)
        img.src = src
    })
}

// ---------------------------------------------------------------- opening
// Once per load, at the top of the page: grains fly in from near and far and
// build the portrait from the shoulders up. Works on the finished frame, so it
// costs nothing once it is over.
const OPENING = 1800, OPENING_CUT = 260 // ms; the cut is how fast scrolling ends it
let openingPlayed = false

// p runs 0..1 over the opening, keep 1..0 as scrolling blends it out
function openingPose(d: Float32Array, W: number, H: number, p: number, keep: number) {
    const up = ss(0, 0.1, p)
    for (let i = 0; i < d.length; i += 4) {
        const lit = d[i + 3]
        if (lit < 0.07) continue
        const n = i / 4, h1 = (n * 0.61803399) % 1, h2 = (n * 0.75487767) % 1
        const x = d[i], y = d[i + 1]
        const u = clamp((p - (1 - y / H) * 0.3 - (x / W) * 0.12 - h1 * 0.16) / 0.42)
        if (u >= 1) continue
        const away = (1 - u) ** 3 * keep
        // Half start close to the lens, half start deep behind the picture.
        const near = h2 > 0.5, depth = near ? 0.7 + h1 * 1.5 : -0.35 - h1 * 0.5
        const zoom = 1 + depth * away, turn = (0.5 + h2 * 0.7) * away
        const rx = (x - W / 2) * zoom, ry = (y - H / 2) * zoom, c = Math.cos(turn), s = Math.sin(turn)
        d[i] = W / 2 + rx * c - ry * s
        d[i + 1] = H / 2 + rx * s + ry * c
        d[i + 2] *= 1 + (near ? 1.1 : -0.55) * away
        const glint = Math.max(0, 1 - Math.abs(u - 0.72) / 0.28) ** 2 * 0.42
        d[i + 3] = lit * (1 - (1 - up * (0.36 + 0.64 * ss(0, 0.6, u))) * keep) + glint * keep
    }
}

function placeLabels(root: HTMLElement, scene: number, t: number, W: number, H: number, show: number) {
    const list = SCENES[scene].labels ?? [], b = box(scene, W, H)
    const spots = list.slice(0, 3).map((l, i) => {
        const el = root.children[i] as HTMLElement
        if (el.textContent !== l.text) el.textContent = l.text
        el.style.fontSize = l.big ? (W < 1000 ? "17px" : "26px") : W < 1000 ? "11px" : "13px"
        el.style.padding = W < 810 ? "1px 6px" : "3px 8px"
        const w = el.offsetWidth, x = b.cx + l.x * b.S - (l.align === "center" ? w / 2 : l.align === "right" ? w : 0)
        return { x: clamp(x, 6, Math.max(6, W - w - 6)), y: b.cy + l.y * b.S, w }
    })
    // Small screens: stacked labels that would touch are spread about their middle.
    let spread = 1
    for (let i = 1; i < spots.length; i++) {
        const p = spots[i - 1], q = spots[i], gap = Math.abs(q.y - p.y)
        if (gap > 4 && gap < 20 && p.x < q.x + q.w && q.x < p.x + p.w) spread = Math.max(spread, 20 / gap)
    }
    const mid = spots.reduce((sum, p) => sum + p.y, 0) / (spots.length || 1)
    for (let i = 0; i < 3; i++) {
        const el = root.children[i] as HTMLElement, l = list[i], p = spots[i]
        if (!l) { el.style.opacity = "0"; continue }
        const from = l.from ?? 0.1
        el.style.opacity = (ss(from, from + 0.08, t) * ss(1, 0.88, t) * show).toFixed(3)
        el.style.transform = `translate(${p.x}px,${Math.max(10, mid + (p.y - mid) * spread)}px) translateY(-50%)`
    }
}

/**
 * The portrait's own dither grains, carried through the whole page by scroll.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function GrainField(props: { image?: { src?: string }; mode: "film" | "still"; scene: number; at: number; style?: React.CSSProperties }) {
    const { image, mode = "film", scene = 0, at = 0.6, style } = props
    const src = image?.src ?? ""
    const still = RenderTarget.current() !== RenderTarget.preview
    const wrap = React.useRef<HTMLDivElement>(null)
    const canvas = React.useRef<HTMLCanvasElement>(null)
    const tags = React.useRef<HTMLDivElement>(null)

    React.useEffect(() => {
        const host = wrap.current, cv = canvas.current, tg = tags.current
        if (!host || !cv || !tg || (!still && mode === "still")) return
        let stop = () => {}
        let dead = false
        load(src).then((img) => {
            if (dead) return
            const size = () => [host.clientWidth || 1200, host.clientHeight || 800]
            let [W, H] = size()
            let field = new Field(W, H, img)
            if (still) {
                cv.width = W * 2
                cv.height = H * 2
                const g = cv.getContext("2d")!
                g.scale(2, 2)
                field.compute(scene, at, scene, at, 0, 5200, 0, -999, -999)
                const d = field.data
                for (let i = 0; i < d.length; i += 4) {
                    if (d[i + 3] < 0.07) continue
                    g.fillStyle = css(d[i + 3])
                    g.fillRect(d[i] - d[i + 2] / 2, d[i + 1] - d[i + 2] / 2, d[i + 2], d[i + 2])
                }
                placeLabels(tg, scene, at, W, H, 1)
                return
            }
            const gl = cv.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true })
            if (!gl) return
            const prog = gl.createProgram()!
            for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
                const s = gl.createShader(type)!
                gl.shaderSource(s, code)
                gl.compileShader(s)
                gl.attachShader(prog, s)
            }
            gl.linkProgram(prog)
            gl.useProgram(prog)
            gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
            const loc = gl.getAttribLocation(prog, "g")
            gl.enableVertexAttribArray(loc)
            gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0)
            const fit = () => {
                const d = Math.min(2, window.devicePixelRatio || 1)
                cv.width = W * d
                cv.height = H * d
                gl.viewport(0, 0, cv.width, cv.height)
                gl.uniform2f(gl.getUniformLocation(prog, "r"), W, H)
                gl.uniform1f(gl.getUniformLocation(prog, "d"), d)
            }
            fit()
            let mx = -999, my = -999
            const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { mx = e.clientX; my = e.clientY } }
            window.addEventListener("pointermove", move)
            const ro = new ResizeObserver(() => {
                const [w, h] = size()
                // Phone toolbars change height as you scroll. Ignore that.
                if (w === W && Math.abs(h - H) < 130) return
                W = w; H = h
                field = new Field(W, H, img)
                fit()
            })
            ro.observe(host)
            const calm = reduced()
            let opening = !calm && !openingPlayed && window.scrollY < 4, born = 0, cut = 0
            if (!opening) openingPlayed = true
            const off = onFrame((now) => {
                const i = film.index, t = film.t[i].get(), last = Math.min(SCENE_COUNT, film.spans.length || 1) - 1
                const w = FADE / (film.spans[i] || 1.4)
                let a = i, b = i, m = 0
                if (t > 1 - w && i < last) { b = i + 1; m = ((t - 1 + w) / w) * 0.5 }
                else if (t < w && i > 0) { a = i - 1; m = 0.5 + (t / w) * 0.5 }
                let ta = a === i ? t : 1, tb = b === i ? t : 0
                if (calm) { a = b = i; m = 0; ta = tb = 0.7 }
                field.compute(a, ta, b, tb, m, calm ? 5200 : now, calm ? 0 : clamp(film.vel, -3, 3), mx, my)
                if (opening) {
                    born ||= now
                    if (!cut && window.scrollY >= 4) cut = now
                    const p = (now - born) / OPENING, keep = cut ? 1 - (now - cut) / OPENING_CUT : 1
                    if (p >= 1 || keep <= 0) { opening = false; openingPlayed = true }
                    else openingPose(field.data, W, H, p, keep)
                }
                gl.clearColor(0, 0, 0, 0)
                gl.clear(gl.COLOR_BUFFER_BIT)
                gl.bufferData(gl.ARRAY_BUFFER, field.data, gl.DYNAMIC_DRAW)
                gl.drawArrays(gl.POINTS, 0, field.n)
                placeLabels(tg, i, calm ? 0.7 : t, W, H, 1)
            })
            stop = () => {
                off()
                ro.disconnect()
                window.removeEventListener("pointermove", move)
                gl.getExtension("WEBGL_lose_context")?.loseContext()
            }
        })
        return () => { dead = true; stop() }
    }, [src, mode, scene, at, still])

    if (!still && mode === "still") return null
    const live: React.CSSProperties = still ? {} : { position: "fixed", inset: 0, width: "100vw", height: "100vh" }
    return (
        <div ref={wrap} aria-hidden style={{ ...style, position: "relative", overflow: "hidden", background: "#0E0E0E", pointerEvents: "none", ...live }}>
            <canvas ref={canvas} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
            <div ref={tags}>
                {[0, 1, 2].map((i) => (
                    <span key={i} style={{ position: "absolute", left: 0, top: 0, opacity: 0, whiteSpace: "nowrap", color: "#EDE7D6", background: "#0E0E0E", padding: "3px 8px", fontFamily: '"JetBrains Mono", monospace', fontVariantNumeric: "tabular-nums" }} />
                ))}
            </div>
        </div>
    )
}

addPropertyControls(GrainField, {
    mode: { type: ControlType.Enum, options: ["film", "still"], optionTitles: ["Film", "Storyboard"], displaySegmentedControl: true },
    image: { type: ControlType.ResponsiveImage, title: "Portrait" },
    scene: { type: ControlType.Number, min: 0, max: 21, step: 1, displayStepper: true, defaultValue: 0 },
    at: { type: ControlType.Number, title: "Progress", min: 0, max: 1, step: 0.05, defaultValue: 0.6 },
})
