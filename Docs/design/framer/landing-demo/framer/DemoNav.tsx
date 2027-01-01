import * as React from "react"
import { addPropertyControls, ControlType, Link, RenderTarget } from "framer"
import { autoScroll, clock } from "./DemoEngine.tsx"
import { SCENES } from "./DemoScenes.tsx"

// Sections of the menu, read off the scenes. at: the point in a scene at which its text is up.
const LINKS = SCENES.flatMap(({ menu, kind }, scene) => (menu ? [{ label: menu, scene, at: kind === "contact" ? 0.85 : 0.6 }] : []))
const HIDE_SPEED = 1 // screens per second
const HIDE_SPEED_PHONE = 0.12 // the picture sits right under the menu there

const CSS = `
.dn-bar{position:relative;width:100%;container-type:inline-size;pointer-events:none;transition:transform .35s cubic-bezier(.2,.7,.2,1),opacity .25s}
.dn-bar[data-away=true]{transform:translateY(-100%);opacity:0}
.dn-fade{position:absolute;inset:0 0 auto;height:104px;background:linear-gradient(to bottom,rgba(14,14,14,.94),rgba(14,14,14,.86) 45%,rgba(14,14,14,.4) 74%,rgba(14,14,14,0))}
.dn-row{position:relative;display:flex;align-items:center;justify-content:space-between;padding:14px 7.5cqw 0}
.dn-links{display:flex;gap:12px;margin:0 -10px 0 0;padding:0;list-style:none}
.dn :is(button,a){appearance:none;background:none;border:0;margin:0;cursor:pointer;pointer-events:auto;min-width:44px;min-height:44px;font-family:Outfit,sans-serif;font-size:15px;font-weight:500;line-height:1.2;color:#A29A87;-webkit-tap-highlight-color:transparent;transition:color .2s}
.dn a{display:flex;align-items:center;justify-content:center;box-sizing:border-box;text-decoration:none}
.dn a:hover,.dn button:hover,.dn button[aria-current]{color:#EDE7D6}
.dn :is(button,a):focus-visible{outline:2px solid #CB9C5E;outline-offset:2px}
.dn .dn-name{font-family:"Dancing Script",cursive;font-size:26px;font-weight:600;color:#EDE7D6;padding:0 10px;margin-left:-10px;white-space:nowrap}
.dn .dn-link{position:relative;padding:0 10px;white-space:nowrap}
.dn-link::after{content:"";position:absolute;left:50%;bottom:4px;width:6px;height:6px;margin-left:-3px;background:#CB9C5E;opacity:0;transition:opacity .2s}
.dn-link[aria-current]::after{opacity:1}
.dn .dn-menu{display:none;color:#EDE7D6;padding:0 10px;margin-right:-10px}
.dn-panel{position:fixed;inset:0;overflow-y:auto;overscroll-behavior:contain;background:#0E0E0E;pointer-events:auto;display:flex;animation:dn-in .2s ease-out}
.dn-panel ul{margin:auto 0;padding:96px 24px 48px;list-style:none;width:100%}
.dn .dn-big{display:flex;align-items:center;justify-content:flex-start;gap:16px;width:100%;padding:8px 0;font-size:clamp(34px,11.5vw,64px);font-weight:500;line-height:1.1;letter-spacing:-.035em;text-align:left;color:#EDE7D6}
.dn-big[aria-current]::after{content:"";width:12px;height:12px;background:#CB9C5E}
@keyframes dn-in{from{opacity:0}}
@container (max-width:999.98px){.dn-links{gap:0}}
@container (max-width:809.98px){.dn-row{padding:4px 24px 0}.dn-fade{height:72px}.dn-links{display:none}.dn .dn-menu{display:block}}
@media (prefers-reduced-motion:reduce){.dn-bar,.dn :is(button,a),.dn-link::after{transition:none}.dn-panel{animation:none}}
`

/**
 * Fixed top menu. Jumps to a chapter of the page and marks the current one.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function DemoNav(props: { name?: string; fullStory?: string; style?: React.CSSProperties }) {
    const { name = "Rajarshi Agarwal", fullStory, style } = props
    const still = RenderTarget.current() !== RenderTarget.preview
    const nav = React.useRef<HTMLElement>(null)
    const bar = React.useRef<HTMLDivElement>(null)
    const menu = React.useRef<HTMLButtonElement>(null)
    const panel = React.useRef<HTMLDivElement>(null)
    const jump = React.useRef(false)
    const [chapter, setChapter] = React.useState(0)
    const [open, setOpen] = React.useState(false)
    const id = React.useId()

    let current = -1
    LINKS.forEach((l, i) => { if (chapter >= l.scene) current = i })

    const show = (visible: boolean) => { if (bar.current) bar.current.dataset.away = String(!visible) }

    // Hide on a quick scroll down, come back on the way up.
    React.useEffect(() => {
        if (still) return
        return clock.onFrame(() => {
            setChapter(clock.chapter())
            jump.current ||= clock.gliding
            if (jump.current) {
                jump.current = clock.gliding || Math.abs(clock.velocity) >= 0.1
                return
            }
            const limit = window.innerWidth < 810 ? HIDE_SPEED_PHONE : HIDE_SPEED
            if (clock.velocity < -0.1 || window.scrollY < 40) show(true)
            else if ((clock.velocity > limit || autoScroll.playing) && !nav.current?.querySelector(":focus-visible")) show(false)
        })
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
            const all = [...(nav.current?.querySelectorAll<HTMLElement>("button,a") ?? [])].filter((b) => b.offsetWidth > 0)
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
        jump.current = true
        show(true)
        clock.jumpTo(scene, at)
    }

    const link = (l: (typeof LINKS)[number], i: number, className: string) => (
        <li key={l.label}>
            <button type="button" className={className} aria-current={i === current ? "true" : undefined} onClick={() => go(l.scene, l.at)}>{l.label}</button>
        </li>
    )
    const story = (className: string) => fullStory && (
        <li><Link href={fullStory}><a className={className}>Full story</a></Link></li>
    )
    const live: React.CSSProperties = still ? { position: "relative", width: "100%" } : { position: "fixed", top: 0, left: 0, right: 0, width: "100%", height: 0, zIndex: 10, pointerEvents: "none" }
    return (
        <nav ref={nav} className="dn" aria-label="Main" style={{ ...style, ...live }} onFocus={() => show(true)}>
            <style>{CSS}</style>
            {open && (
                <div ref={panel} id={id} className="dn-panel">
                    <ul>{LINKS.map((l, i) => link(l, i, "dn-big"))}{story("dn-big")}</ul>
                </div>
            )}
            <div ref={bar} className="dn-bar">
                {!open && <div className="dn-fade" aria-hidden />}
                <div className="dn-row">
                    <button type="button" className="dn-name" aria-label={`${name}, back to top`} onClick={() => go(0, 0)}>{name}</button>
                    <ul className="dn-links">{LINKS.map((l, i) => link(l, i, "dn-link"))}{story("dn-link")}</ul>
                    <button ref={menu} type="button" className="dn-menu" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => !still && setOpen(!open)}>{open ? "Close" : "Menu"}</button>
                </div>
            </div>
        </nav>
    )
}

addPropertyControls(DemoNav, {
    fullStory: { type: ControlType.Link, title: "Full story" },
    name: { type: ControlType.String, defaultValue: "Rajarshi Agarwal" },
})
