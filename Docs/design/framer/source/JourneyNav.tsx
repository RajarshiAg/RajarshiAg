import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget, useMotionValueEvent } from "framer"
import { clamp, film, onFrame, reduced, sceneTop } from "./JourneyCore.tsx"

// scene: where the section starts. at: scroll progress inside it at which its text is up.
const LINKS = [
    { label: "How I work", scene: 1, at: 0.66 },
    { label: "What I did", scene: 5, at: 0.55 },
    { label: "The impact", scene: 14, at: 0.55 },
    { label: "About", scene: 18, at: 0.78 },
    { label: "Contact", scene: 21, at: 0.85 },
]
const GLIDE = 160 // ms. The film's own smoothing adds the long soft landing after it.
const HIDE_SPEED = 1 // screens per second
const HIDE_SPEED_PHONE = 0.12 // the picture sits right under the menu there

const CSS = `
.jn-bar{position:relative;width:100%;container-type:inline-size;pointer-events:none;transition:transform .35s cubic-bezier(.2,.7,.2,1),opacity .25s}
.jn-bar[data-away=true]{transform:translateY(-100%);opacity:0}
.jn-fade{position:absolute;inset:0 0 auto;height:104px;background:linear-gradient(to bottom,rgba(14,14,14,.94),rgba(14,14,14,.86) 45%,rgba(14,14,14,.4) 74%,rgba(14,14,14,0))}
.jn-row{position:relative;display:flex;align-items:center;justify-content:space-between;padding:14px 7.5cqw 0}
.jn-links{display:flex;gap:12px;margin:0 -10px 0 0;padding:0;list-style:none}
.jn button{appearance:none;background:none;border:0;margin:0;cursor:pointer;pointer-events:auto;min-width:44px;min-height:44px;font-family:Outfit,sans-serif;font-size:15px;font-weight:500;line-height:1.2;color:#A29A87;-webkit-tap-highlight-color:transparent;transition:color .2s}
.jn button:hover,.jn button[aria-current]{color:#EDE7D6}
.jn button:focus-visible{outline:2px solid #CB9C5E;outline-offset:2px}
.jn .jn-name{font-family:"Dancing Script",cursive;font-size:26px;font-weight:600;color:#EDE7D6;padding:0 10px;margin-left:-10px;white-space:nowrap}
.jn .jn-link{position:relative;padding:0 10px;white-space:nowrap}
.jn-link::after{content:"";position:absolute;left:50%;bottom:4px;width:6px;height:6px;margin-left:-3px;background:#CB9C5E;opacity:0;transition:opacity .2s}
.jn-link[aria-current]::after{opacity:1}
.jn .jn-menu{display:none;color:#EDE7D6;padding:0 10px;margin-right:-10px}
.jn-panel{position:fixed;inset:0;overflow-y:auto;overscroll-behavior:contain;background:#0E0E0E;pointer-events:auto;display:flex;animation:jn-in .2s ease-out}
.jn-panel ul{margin:auto 0;padding:96px 24px 48px;list-style:none;width:100%}
.jn .jn-big{display:flex;align-items:center;gap:16px;width:100%;padding:8px 0;font-size:clamp(34px,11.5vw,64px);font-weight:500;line-height:1.1;letter-spacing:-.035em;text-align:left;color:#EDE7D6}
.jn-big[aria-current]::after{content:"";width:12px;height:12px;background:#CB9C5E}
@keyframes jn-in{from{opacity:0}}
@container (max-width:809.98px){.jn-row{padding:4px 24px 0}.jn-fade{height:72px}.jn-links{display:none}.jn .jn-menu{display:block}}
@media (prefers-reduced-motion:reduce){.jn-bar,.jn button,.jn-link::after{transition:none}.jn-panel{animation:none}}
`

/**
 * Fixed top menu. Jumps to a chapter of the page and marks the current one.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function JourneyNav(props: { name?: string; style?: React.CSSProperties }) {
    const { name = "Rajarshi Agarwal", style } = props
    const still = RenderTarget.current() !== RenderTarget.preview
    const nav = React.useRef<HTMLElement>(null)
    const bar = React.useRef<HTMLDivElement>(null)
    const menu = React.useRef<HTMLButtonElement>(null)
    const panel = React.useRef<HTMLDivElement>(null)
    const jump = React.useRef({ on: false, raf: 0 })
    const [chapter, setChapter] = React.useState(0)
    const [open, setOpen] = React.useState(false)
    const id = React.useId()
    useMotionValueEvent(film.chapter, "change", setChapter)

    let current = -1
    LINKS.forEach((l, i) => { if (chapter >= l.scene) current = i })

    const show = (visible: boolean) => { if (bar.current) bar.current.dataset.away = String(!visible) }

    // Hide on a quick scroll down, come back on the way up.
    React.useEffect(() => {
        if (still) return
        setChapter(film.chapter.get())
        const j = jump.current
        const halt = () => { cancelAnimationFrame(j.raf); j.raf = 0 }
        window.addEventListener("wheel", halt, { passive: true })
        window.addEventListener("touchstart", halt, { passive: true })
        const off = onFrame(() => {
            if (j.on) {
                if (!j.raf && Math.abs(film.vel) < 0.1) j.on = false
                return
            }
            const limit = window.innerWidth < 810 ? HIDE_SPEED_PHONE : HIDE_SPEED
            if (film.vel < -0.1 || window.scrollY < 40) show(true)
            else if (film.vel > limit && !nav.current?.querySelector(":focus-visible")) show(false)
        })
        return () => {
            halt()
            off()
            window.removeEventListener("wheel", halt)
            window.removeEventListener("touchstart", halt)
        }
    }, [still])

    // While the phone menu is open: focus inside, page still, Escape closes.
    React.useEffect(() => {
        if (!open || still) return
        const root = document.documentElement, before = root.style.overflow, button = menu.current
        root.style.overflow = "hidden"
        const list = panel.current
        const first = list?.querySelector<HTMLElement>("[aria-current]") ?? list?.querySelector<HTMLElement>("button")
        first?.focus({ preventScroll: true })
        const key = (e: KeyboardEvent) => {
            if (e.key === "Escape") return setOpen(false)
            if (e.key !== "Tab") return
            const all = [...(nav.current?.querySelectorAll<HTMLElement>("button") ?? [])].filter((b) => b.offsetWidth > 0)
            const at = all.indexOf(document.activeElement as HTMLElement)
            e.preventDefault()
            all[(at + (e.shiftKey ? -1 : 1) + all.length) % all.length]?.focus()
        }
        const wide = matchMedia("(min-width: 810px)")
        const close = () => setOpen(false)
        document.addEventListener("keydown", key)
        wide.addEventListener("change", close)
        return () => {
            root.style.overflow = before
            document.removeEventListener("keydown", key)
            wide.removeEventListener("change", close)
            button?.focus({ preventScroll: true })
        }
    }, [open, still])

    const go = (scene: number, at: number) => {
        if (still) return
        setOpen(false)
        const j = jump.current, from = window.scrollY
        const to = scene ? sceneTop(scene) + at * (film.spans[scene] ?? 1.2) * window.innerHeight : 0
        const put = (top: number) => window.scrollTo({ top, behavior: "instant" as ScrollBehavior })
        cancelAnimationFrame(j.raf)
        j.raf = 0
        j.on = true
        show(true)
        if (reduced()) return put(to)
        const start = performance.now()
        const step = (now: number) => {
            const p = clamp((now - start) / GLIDE)
            put(from + (to - from) * p * p * (3 - 2 * p))
            j.raf = p < 1 ? requestAnimationFrame(step) : 0
        }
        j.raf = requestAnimationFrame(step)
    }

    const link = (l: (typeof LINKS)[number], i: number, className: string) => (
        <li key={l.label}>
            <button type="button" className={className} aria-current={i === current ? "true" : undefined} onClick={() => go(l.scene, l.at)}>{l.label}</button>
        </li>
    )
    const live: React.CSSProperties = still ? { position: "relative", width: "100%" } : { position: "fixed", top: 0, left: 0, right: 0, width: "100%", height: 0, zIndex: 10, pointerEvents: "none" }
    return (
        <nav ref={nav} className="jn" aria-label="Main" style={{ ...style, ...live }} onFocus={() => show(true)}>
            <style>{CSS}</style>
            {open && (
                <div ref={panel} id={id} className="jn-panel">
                    <ul>{LINKS.map((l, i) => link(l, i, "jn-big"))}</ul>
                </div>
            )}
            <div ref={bar} className="jn-bar">
                {!open && <div className="jn-fade" aria-hidden />}
                <div className="jn-row">
                    <button type="button" className="jn-name" aria-label={`${name}, back to top`} onClick={() => go(0, 0)}>{name}</button>
                    <ul className="jn-links">{LINKS.map((l, i) => link(l, i, "jn-link"))}</ul>
                    <button ref={menu} type="button" className="jn-menu" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => !still && setOpen(!open)}>{open ? "Close" : "Menu"}</button>
                </div>
            </div>
        </nav>
    )
}

addPropertyControls(JourneyNav, {
    name: { type: ControlType.String, defaultValue: "Rajarshi Agarwal" },
})
