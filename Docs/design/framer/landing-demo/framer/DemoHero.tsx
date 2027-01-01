import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// The live site's landing text, with its sizes and its opening rise.
const CSS = `
.dh{width:100%;color:#EDE7D6;font-family:Outfit,sans-serif;letter-spacing:-.01em}
.dh h1,.dh p{margin:0}
.dh h1{perspective:1000px;font-family:"Dancing Script",cursive;font-size:clamp(60px,25.6px + 8.5*var(--vw),136px);font-weight:700;line-height:1.15;letter-spacing:.015em}
.dh-line{display:block;padding:.08em 0 .28em;margin:-.08em 0 -.28em}
.dh-word{display:inline-block;pointer-events:auto;transition:transform 380ms cubic-bezier(.2,.8,.2,1),color 200ms}
.dh-title{overflow:hidden;margin-top:clamp(18px,2.4*var(--vh),28px)!important;color:#CB9C5E;font-size:clamp(21.6px,9.6px + 2*var(--vw),36px);font-weight:700;line-height:1.2;letter-spacing:-.015em}
.dh-rise{display:inline-block}
.dh-other{display:flex;flex-wrap:wrap;align-items:baseline;gap:10px;overflow:hidden;margin-top:clamp(8px,1.2*var(--vh),14px)!important}
.dh-second{font-size:clamp(19.2px,14.4px + .7*var(--vw),24.8px);font-weight:600}
.dh-slash{color:#CB9C5E;font-size:19px;opacity:.6}
.dh-lesser{font-family:"JetBrains Mono",monospace;font-size:clamp(13.6px,12px + .3*var(--vw),15.7px);letter-spacing:.08em;text-transform:uppercase}
.dh-dot{margin:0 8px;color:#CB9C5E;opacity:.7}
.dh-sub{max-width:65ch;margin-top:clamp(16px,2.2*var(--vh),28px)!important;font-size:clamp(18.4px,6.4px + 1.1*var(--vw),23.2px);line-height:1.5}
.dh-small{max-width:720px}
.dh-tablet{width:60%;min-width:420px}
.dh-small h1{font-size:104px;line-height:.95;letter-spacing:-.01em}
.dh-small .dh-title{margin-top:30px!important;font-size:26px;font-weight:600;line-height:1.15;letter-spacing:-.025em}
.dh-small .dh-other{display:block;margin-top:10px!important;font-size:17px;font-weight:500;line-height:1.4}
.dh-small .dh-sub{max-width:460px;margin-top:10px!important;font-size:17px;line-height:1.4}
.dh-phone h1{font-size:clamp(64px,10.8*var(--vh),84px)}
.dh-phone .dh-title{margin-top:18px!important;font-size:24px}
.dh-phone .dh-other,.dh-phone .dh-sub{font-size:15px}
@media (prefers-reduced-motion:no-preference){
.dh-word:hover{color:#CB9C5E;transform:translate3d(var(--shift-x,0),var(--shift-y,-6px),24px) rotateX(var(--tilt-x,0deg)) rotateY(var(--tilt-y,0deg)) scale(1.04);transition-duration:60ms}
.dh-live .dh-line,.dh-live .dh-rise{animation:dh-rise 1100ms cubic-bezier(.16,1,.3,1) backwards;animation-delay:calc(400ms + var(--order)*180ms)}
.dh-live .dh-line{animation-name:dh-name}}
@keyframes dh-rise{from{transform:translateY(105%)}}
@keyframes dh-name{from{opacity:0;transform:translateY(105%)}}
`

const tilt = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return
    const word = event.currentTarget, box = word.getBoundingClientRect()
    const across = ((event.clientX - box.left) / box.width - 0.5) * 2, down = ((event.clientY - box.top) / box.height - 0.5) * 2
    word.style.setProperty("--tilt-x", `${-down * 16}deg`)
    word.style.setProperty("--tilt-y", `${across * 18}deg`)
    word.style.setProperty("--shift-x", `${across * 6}px`)
    word.style.setProperty("--shift-y", `${down * 4}px`)
}
const order = (n: number) => ({ "--order": n }) as React.CSSProperties

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function DemoHero(props: { name?: string; title?: string; otherTitles?: string; subhead?: string; size?: "desktop" | "tablet" | "phone"; style?: React.CSSProperties }) {
    const { name = "", title = "", otherTitles = "", subhead = "", size = "desktop", style } = props
    const live = RenderTarget.current() === RenderTarget.preview
    const [second, ...lesser] = otherTitles.split(" / ")
    const units: any = live ? { "--vw": "1vw", "--vh": "1svh" } : { "--vw": "12px", "--vh": "8px" }
    return (
        <div className={`dh dh-${size}${size === "desktop" ? "" : " dh-small"}${live ? " dh-live" : ""}`} style={{ ...style, ...units }}>
            <style>{CSS}</style>
            <h1>{name.split(" ").map((word, i) => <span key={i} className="dh-line" style={order(i)}><span className="dh-word" onPointerMove={tilt}>{word}</span>{" "}</span>)}</h1>
            <p className="dh-title"><span className="dh-rise" style={order(2)}>{title}</span></p>
            {size === "desktop"
                ? <p className="dh-other">
                    <span className="dh-rise dh-second" style={order(3)}>{second}</span>
                    {lesser.length > 0 && <span className="dh-slash" aria-hidden>/</span>}
                    <span className="dh-rise dh-lesser" style={order(4)}>{lesser.map((word, i) => <React.Fragment key={word}>{i > 0 && <span className="dh-dot" aria-hidden>·</span>}{word}</React.Fragment>)}</span>
                </p>
                : <p className="dh-other">{otherTitles}</p>}
            <p className="dh-sub">{subhead}</p>
        </div>
    )
}

addPropertyControls(DemoHero, {
    name: { type: ControlType.String, defaultValue: "Rajarshi Agarwal" },
    title: { type: ControlType.String, defaultValue: "Applied AI Engineer" },
    otherTitles: { type: ControlType.String, title: "Other titles", defaultValue: "Full-stack engineer / Platform owner / Model governance" },
    subhead: { type: ControlType.String, displayTextArea: true, defaultValue: "I design AI systems, own the platform they run on, and govern what they cost." },
    size: { type: ControlType.Enum, options: ["desktop", "tablet", "phone"], defaultValue: "desktop" },
})
