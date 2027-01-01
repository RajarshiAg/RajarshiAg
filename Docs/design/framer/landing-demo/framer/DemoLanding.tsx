import * as React from "react"
import type { ComponentType } from "react"
import { RenderTarget } from "framer"
import { TEXT_MOTION, clock, interpolate, makeScene, sceneName, spanOf } from "./DemoEngine.tsx"

// How the short landing page moves. Timing is the live site's: a scene's text arrives as
// one block, holds still to be read, and leaves as one block.
const SceneContext = React.createContext<any>(null)
const isStill = () => RenderTarget.current() !== RenderTarget.preview

// On the canvas each scene is one screen. Live, it is a long track that overlaps the next.
const scene = (kind: string, first = false) => (Component: ComponentType<any>): ComponentType<any> =>
    React.forwardRef<any, any>((props, ref) => {
        const own = React.useRef<HTMLElement>(null)
        const [handle] = React.useState<any>(() => makeScene(kind))
        React.useEffect(() => {
            if (isStill() || !own.current) return
            handle.element = own.current
            return clock.join(handle)
        }, [handle])
        if (isStill()) return <Component {...props} ref={ref} />
        const style = { ...props.style, height: `${(spanOf(kind) + 1) * 100}svh`, marginTop: first ? 0 : "-100svh", background: "none", overflow: "visible", pointerEvents: "none" }
        return <SceneContext.Provider value={handle}><Component {...props} ref={own} style={style} /></SceneContext.Provider>
    })
export function withDemoHero(C): ComponentType { return scene("hero", true)(C) }
export function withDemoBelief(C): ComponentType { return scene("belief")(C) }
export function withDemoProof(C): ComponentType { return scene("proof")(C) }
export function withDemoEpisode(C): ComponentType { return scene("episode")(C) }
export function withDemoAbout(C): ComponentType { return scene("about")(C) }
export function withDemoContact(C): ComponentType { return scene("contact")(C) }

const pinned: any = { position: "sticky", top: 0, height: "100svh", width: "100%" }
export function withDemoPin(C): ComponentType {
    return React.forwardRef<any, any>((props, ref) => <C {...props} ref={ref} style={isStill() ? props.style : { ...props.style, ...pinned }} />)
}
// The live landing text keeps its own margins on a wide screen.
export function withDemoHeroPin(C): ComponentType {
    return React.forwardRef<any, any>((props, ref) => (
        <>
            {!isStill() && <style>{"@media (min-width:1200px){.demo-hero-pin{align-items:center!important;padding:calc(56px + clamp(48px,6svh,80px)) calc((100% - min(1680px,92%))/2 + clamp(20px,3.5vw,64px)) calc(48px + clamp(32px,4svh,48px))!important}}"}</style>}
            <C {...props} ref={ref} className={`${props.className ?? ""} demo-hero-pin`} style={isStill() ? props.style : { ...props.style, ...pinned }} />
        </>
    ))
}

const text = (motion: string) => (Component: ComponentType<any>): ComponentType<any> =>
    React.forwardRef<any, any>((props, ref) => {
        const own = React.useRef<HTMLElement>(null)
        const handle = React.useContext(SceneContext)
        React.useLayoutEffect(() => {
            const element = own.current
            if (isStill() || !element || !handle) return
            handle.text = element
            const { stops, opacity, y } = TEXT_MOTION[motion]
            return clock.onText(handle, (t: number) => {
                const shown = interpolate(t, stops, opacity)
                element.style.opacity = shown.toFixed(3)
                element.style.transform = `translateY(${interpolate(t, stops, y).toFixed(2)}px)`
                element.style.visibility = shown < 0.01 ? "hidden" : "visible"
            })
        }, [handle])
        return <Component {...props} ref={isStill() ? ref : own} />
    })
export function withDemoColumn(C): ComponentType { return text("column")(C) }
export function withDemoHeroColumn(C): ComponentType { return text("hero")(C) }
export function withDemoFinale(C): ComponentType { return text("finale")(C) }

// A native button that takes clicks inside a scene and fills like the contact buttons.
const BUTTON = `.demo-button{pointer-events:auto!important;background:linear-gradient(#CB9C5E55,#CB9C5E55) no-repeat 0 0/0 100% #0E0E0E!important;transition:background-size 260ms steps(12),transform 120ms}
.demo-button:hover{background-size:100% 100%!important}.demo-button:active{transform:scale(.98)}.demo-button:focus-visible{outline:2px solid #EDE7D6;outline-offset:3px}
@media (prefers-reduced-motion:reduce){.demo-button{transition:none}}`
export function withDemoButton(C): ComponentType {
    return React.forwardRef<any, any>((props, ref) => isStill() ? <C {...props} ref={ref} /> : (
        <><style>{BUTTON}</style><C {...props} ref={ref} className={`${props.className ?? ""} demo-button`} /></>
    ))
}

// ------------------------------------------------------------ chapter footer
export function withDemoFooter(C): ComponentType {
    return React.forwardRef<any, any>((props, ref) => (
        <C {...props} ref={ref} style={isStill() ? props.style : { ...props.style, position: "fixed", left: 0, right: 0, bottom: 0, top: "auto", width: "100%", zIndex: 5, pointerEvents: "none" }} />
    ))
}
export function withDemoChapterName(C): ComponentType {
    return React.forwardRef<any, any>((props, ref) => {
        const [front, setFront] = React.useState(0)
        React.useEffect(() => isStill() ? undefined : clock.onFrame(() => setFront(clock.chapter())), [])
        return isStill() ? <C {...props} ref={ref} /> : <C {...props} ref={ref} text={sceneName(front)} />
    })
}
export function withDemoProgress(C): ComponentType {
    return React.forwardRef<any, any>((props, ref) => {
        const own = React.useRef<HTMLElement>(null)
        React.useEffect(() => isStill() ? undefined : clock.onFrame(() => {
            if (own.current) own.current.style.transform = `scaleX(${clock.total})`
        }), [])
        return <C {...props} ref={isStill() ? ref : own} style={isStill() ? props.style : { ...props.style, transformOrigin: "0 50%" }} />
    })
}
