import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { clock, drawStill, playFilm } from "./DemoEngine.tsx"

const CSS = `
.dg{container-type:inline-size;overflow:hidden;background:#0E0E0E;pointer-events:none}
.dg canvas{position:absolute;inset:0;display:block;width:100%;height:100%}
.dg-veil{--middle:38%;position:absolute;inset:0;background:linear-gradient(to right,rgba(14,14,14,.15) 0%,rgba(14,14,14,.42) 12%,rgb(14 14 14/var(--middle)) 32%,transparent 55%),linear-gradient(to bottom,transparent calc((var(--stage) - 48px)*.94),#0E0E0E calc(var(--stage) - 48px)),linear-gradient(to bottom,#0E0E0E 0%,transparent calc((var(--stage) - 48px)*.12))}
@container (max-width:1199.98px){.dg-veil{--middle:50%}}
@container (max-width:809.98px){.dg-veil{background:linear-gradient(to bottom,transparent 46%,rgba(14,14,14,.62) 60%,rgba(14,14,14,.62) 100%),linear-gradient(to bottom,#0E0E0E 0%,transparent 8%)}}
.dg span{position:absolute;left:0;top:0;opacity:0;padding:3px 8px;background:#0E0E0E;color:#EDE7D6;font:13px/1.4 "JetBrains Mono",monospace;font-variant-numeric:tabular-nums;white-space:nowrap}
.dg span.big{font-size:26px}
@container (max-width:999.98px){.dg span{font-size:11px}.dg span.big{font-size:17px}}
@container (max-width:809.98px){.dg span{padding:1px 6px}}
`

/**
 * The live site's grains: your tuned portrait and the pictures of the chosen scenes.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function DemoGrain(props: { mode?: "film" | "still"; scene?: number; at?: number; textTop?: number; style?: React.CSSProperties }) {
    const { mode = "film", scene = 0, at = 0.6, textTop = 0, style } = props
    const still = RenderTarget.current() !== RenderTarget.preview
    const hidden = still ? mode === "film" : mode === "still"
    const host = React.useRef<HTMLDivElement>(null)
    const canvas = React.useRef<HTMLCanvasElement>(null)
    const veil = React.useRef<HTMLDivElement>(null)
    const labels = React.useRef<HTMLDivElement>(null)

    React.useEffect(() => {
        const stage = host.current
        if (hidden || !stage || !canvas.current || !veil.current || !labels.current) return
        const tags = Array.from(labels.current.children) as HTMLElement[]
        if (!still) return playFilm(stage, canvas.current, tags, veil.current, clock)
        drawStill(canvas.current, tags, veil.current, { scene, at, textTop, width: stage.clientWidth || 1200, height: stage.clientHeight || 800 })
    }, [hidden, still, scene, at, textTop])

    if (hidden) return <div style={{ ...style, pointerEvents: "none" }} />
    const place: any = still ? { "--stage": "100%", position: "relative" } : { "--stage": "100svh", position: "fixed", left: 0, top: 0, width: "100%", height: "100lvh", zIndex: 0 }
    return (
        <div ref={host} className="dg" aria-hidden style={{ ...style, ...place }}>
            <style>{CSS}</style>
            <canvas ref={canvas} />
            <div ref={veil} className="dg-veil" />
            <div ref={labels}><span /><span /><span /></div>
        </div>
    )
}

addPropertyControls(DemoGrain, {
    mode: { type: ControlType.Enum, options: ["film", "still"], optionTitles: ["Film", "Storyboard"], displaySegmentedControl: true, defaultValue: "film" },
    scene: { type: ControlType.Number, min: 0, max: 21, step: 1, displayStepper: true, defaultValue: 0 },
    at: { type: ControlType.Number, title: "Progress", min: 0, max: 1, step: 0.05, defaultValue: 0.6 },
    textTop: { type: ControlType.Number, title: "Text top", min: 0, max: 1200, step: 1, defaultValue: 0 },
})
