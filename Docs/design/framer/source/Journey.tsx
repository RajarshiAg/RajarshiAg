import * as React from "react"
import type { ComponentType } from "react"
import { RenderTarget, motion, motionValue, useTransform, useMotionValueEvent, type MotionValue } from "framer"
import { SCENES, film, joinFilm, reduced, sceneIndex } from "./JourneyCore.tsx"

// Scroll length of each kind of scene, in vh. Change these to change the pace.
export const PACE = { hero: 120, belief: 150, title: 120, episode: 210, finale: 90 }

const Ctx = React.createContext<MotionValue<number>>(motionValue(0.6))
export const useScene = () => React.useContext(Ctx)
const isStill = () => RenderTarget.current() !== RenderTarget.preview

// ------------------------------------------------------------------- scenes
// On the canvas each scene is one screen. Live, it becomes a long scroll track
// that overlaps the next by one screen, so one pin hands straight to the next.
const scene = (span: number, first = false) => (Component: ComponentType<any>): ComponentType<any> => {
    const Scene = (props: any) => {
        const ref = React.useRef<HTMLElement>(null)
        const [t] = React.useState(() => motionValue(0))
        React.useEffect(() => {
            const el = ref.current
            if (!el || isStill()) return
            const leave = joinFilm(el, span)
            let off = () => {}
            const id = requestAnimationFrame(() => {
                const i = sceneIndex(el)
                if (i < 0) return
                const src = film.t[i], calm = reduced()
                const set = (v: number) => t.set(!calm ? v : first ? (v < 1 ? 0 : 1) : v > 0 && (v < 1 || i === SCENES.length - 1) ? 0.8 : 0)
                set(src.get())
                off = src.on("change", set)
            })
            return () => { cancelAnimationFrame(id); off(); leave() }
        }, [t])
        if (isStill()) return <Component {...props} />
        return (
            <Ctx.Provider value={t}>
                <Component {...props} ref={ref} style={{ ...props.style, height: `${span + 100}vh`, marginTop: first ? 0 : "-100vh", background: "none", overflow: "visible", pointerEvents: "none" }} />
            </Ctx.Provider>
        )
    }
    return Scene
}
export function withHero(C): ComponentType { return scene(PACE.hero, true)(C) }
export function withBelief(C): ComponentType { return scene(PACE.belief)(C) }
export function withTitleCard(C): ComponentType { return scene(PACE.title)(C) }
export function withEpisode(C): ComponentType { return scene(PACE.episode)(C) }
export function withFinale(C): ComponentType { return scene(PACE.finale)(C) }

export function withPin(C): ComponentType {
    return (props: any) => isStill() ? <C {...props} /> : (
        <C {...props} style={{ ...props.style, position: "sticky", top: 0, height: "100vh", width: "100%" }} />
    )
}

// --------------------------------------------------------------- text timing
const move = (stops: number[], opacity: number[], y: number[], x?: number[]) => (C: ComponentType<any>): ComponentType<any> => {
    const Moved = (props: any) => {
        const t = useScene()
        const o = useTransform(t, stops, opacity), dy = useTransform(t, stops, y), dx = useTransform(t, stops, x ?? stops.map(() => 0))
        const visibility = useTransform(o, (v: number) => (v < 0.01 ? "hidden" : "visible"))
        if (isStill()) return <C {...props} />
        return <C {...props} style={{ ...props.style, opacity: o, y: dy, x: dx, visibility }} />
    }
    return Moved
}
// Whole text column: leaves together before the grains travel.
export function withColumn(C): ComponentType { return move([0, 0.03, 0.86, 0.95], [0, 1, 1, 0], [0, 0, 0, -70])(C) }
// The opening rise of the landing text, once per load. It is a CSS animation, so
// it needs neither the picture nor the canvas, and it ends on the scroll values
// above whatever happens. Scrolling hurries it to its end.
let heroRisen = false
const heroRise = (delay: number, Moved: ComponentType<any>): ComponentType<any> => (props: any) => {
    const mark = React.useRef<HTMLStyleElement>(null)
    const [on, setOn] = React.useState(() => !heroRisen)
    React.useEffect(() => {
        if (!on || isStill()) return
        const hurry = () => {
            if (window.scrollY < 4) return
            mark.current?.nextElementSibling?.getAnimations?.().forEach((a) => {
                if ((a as CSSAnimation).animationName !== "journey-hero-rise") return
                const at = Number(a.currentTime ?? 0)
                if (at < delay) a.currentTime = delay
                a.playbackRate = 4
            })
        }
        hurry()
        window.addEventListener("scroll", hurry, { passive: true })
        const id = window.setTimeout(() => { heroRisen = true; setOn(false) }, delay + 1200)
        return () => { window.removeEventListener("scroll", hurry); window.clearTimeout(id) }
    }, [on])
    if (isStill()) return <Moved {...props} />
    return (
        <>
            <style ref={mark}>{"@media (prefers-reduced-motion:no-preference){@keyframes journey-hero-rise{from{opacity:0;translate:0 44px}}}"}</style>
            <Moved {...props} style={on ? { ...props.style, animation: `journey-hero-rise 900ms cubic-bezier(.16,1,.3,1) ${delay}ms backwards` } : props.style} />
        </>
    )
}
export function withHeroText(C): ComponentType { return heroRise(850, move([0, 0.2, 0.5], [1, 1, 0], [0, 0, -30])(C)) }
export function withHeroName(C): ComponentType { return heroRise(550, move([0, 0.35, 0.75], [1, 1, 0], [0, 0, -90])(C)) }
export function withFinaleText(C): ComponentType { return move([0.3, 0.62], [0, 1], [60, 0])(C) }
export function withEvidence(C): ComponentType { return move([0.5, 0.62], [0, 1], [36, 0])(C) }
export function withRole(C): ComponentType { return move([0.08, 0.16], [0, 1], [24, 0])(C) }
// Beats stay on the page. The one being read is at full strength.
export function withBeat1(C): ComponentType { return move([0.27, 0.34, 0.45, 0.5], [0, 1, 1, 0.58], [36, 0, 0, 0])(C) }
export function withBeat2(C): ComponentType { return move([0.43, 0.5, 0.61, 0.66], [0, 1, 1, 0.58], [36, 0, 0, 0])(C) }
export function withBeat3(C): ComponentType { return move([0.59, 0.66], [0, 1], [36, 0])(C) }
export function withFigures(C): ComponentType { return move([0.68, 0.76], [0, 1], [30, 0])(C) }

// ------------------------------------------------------------ chapter footer
export function withFooter(C): ComponentType {
    return (props: any) => isStill() ? <C {...props} /> : (
        <C {...props} style={{ ...props.style, position: "fixed", left: 0, right: 0, bottom: 0, top: "auto", width: "100%", zIndex: 5, pointerEvents: "none" }} />
    )
}
export function withChapterName(C): ComponentType {
    return (props: any) => {
        const [name, set] = React.useState(SCENES[0].name)
        useMotionValueEvent(film.chapter, "change", (i: number) => set(SCENES[i]?.name ?? ""))
        return isStill() ? <C {...props} /> : <C {...props} text={name} />
    }
}
export function withProgress(C): ComponentType {
    return (props: any) => {
        const scaleX = useTransform(film.total, [0, 1], [0, 1])
        return isStill() ? <C {...props} /> : <C {...props} style={{ ...props.style, scaleX, originX: 0 }} />
    }
}
