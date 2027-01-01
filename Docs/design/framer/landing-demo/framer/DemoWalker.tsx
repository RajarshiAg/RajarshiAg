import * as React from "react"
import { RenderTarget } from "framer"
import { WALKER_SIZE, autoScroll, clamp, clock, drawWalker } from "./DemoEngine.tsx"

const CSS = `
.dw{z-index:6}
.dw button{display:flex;align-items:center;margin:0;padding:0;border:0;border-radius:26px;background:none;color:#EDE7D6;cursor:pointer;pointer-events:auto;touch-action:manipulation}
.dw button:active canvas{transform:scale(.94)}
.dw button:focus-visible{outline:2px solid #EDE7D6;outline-offset:3px}
.dw span{position:absolute;right:100%;bottom:8px;padding-right:8px;color:#CB9C5E;font:500 14px/1.4 Outfit,sans-serif;letter-spacing:-.01em;white-space:nowrap;opacity:0;transition:opacity 240ms;pointer-events:none}
.dw .dw-intro span,.dw button:is(:hover,:focus-visible) span{opacity:1}
.dw canvas{display:block;border-radius:50%;background:#0E0E0E;width:52px;height:52px}
.dw-live{--side:82px}
@media (max-width:1199.98px){.dw-live{--side:52px}}
@media (max-width:809.98px){.dw-live{--side:16px}}
`

/**
 * The walking figure who plays the short page by itself.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */
export default function DemoWalker(props: { style?: React.CSSProperties }) {
    const live = RenderTarget.current() === RenderTarget.preview
    const host = React.useRef<HTMLDivElement>(null)
    const mark = React.useRef<HTMLCanvasElement>(null)
    const [playing, setPlaying] = React.useState(false)
    const [front, setFront] = React.useState(0)
    const hovered = React.useRef(false)

    React.useEffect(() => {
        let stride = 0, hover = 0, previous = 0
        const draw = (now: number) => {
            const elapsed = now - previous
            previous = now
            const canvas = mark.current, context = canvas?.getContext("2d")
            if (!canvas || !context) return
            stride = clamp(stride + ((autoScroll.playing ? 1 : -1) * elapsed) / 420)
            hover = clamp(hover + ((hovered.current ? 1 : -1) * elapsed) / 160)
            const ratio = window.devicePixelRatio || 1, size = Math.round(WALKER_SIZE * ratio)
            if (canvas.width !== size) canvas.width = canvas.height = size
            drawWalker(context, { stride, hover, total: clock.total, now }, ratio)
            setFront(clock.chapter())
        }
        if (!live) return draw(0)
        const watch = () => setPlaying(autoScroll.playing)
        autoScroll.watchers.add(watch)
        const stop = clock.onFrame(draw)
        return () => { stop(); autoScroll.watchers.delete(watch) }
    }, [live])

    const caption = playing ? "Stop here" : "Walk me through"
    const toggle = () => { if (live) playing ? autoScroll.pause() : autoScroll.play(host.current!) }
    const place: any = live ? { position: "fixed", right: "var(--side)", left: "auto", top: "auto", bottom: 5 } : { position: "relative" }
    return (
        <div ref={host} className={`dw${live ? " dw-live" : ""}`} style={{ ...props.style, ...place }}>
            <style>{CSS}</style>
            <button type="button" className={!front && !playing ? "dw-intro" : ""} aria-label={`${caption}: automatic scrolling`} onClick={toggle}
                onPointerEnter={(event) => (hovered.current = event.pointerType === "mouse")} onPointerLeave={() => (hovered.current = false)}>
                <span>{caption}</span><canvas ref={mark} />
            </button>
        </div>
    )
}
