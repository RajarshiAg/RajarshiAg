import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { clock } from "./DemoEngine.tsx"

const CSS = `
.da{display:flex;flex-wrap:wrap;gap:12px;width:100%}
.da>:not(style){box-sizing:border-box;appearance:none;display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin:0;padding:0 22px;border:1px solid #CB9C5E;border-radius:0;background:transparent;color:#EDE7D6;font-family:Outfit,sans-serif;font-size:16px;font-weight:500;line-height:1.2;letter-spacing:-.01em;text-decoration:none;white-space:nowrap;cursor:pointer;pointer-events:auto;transition:background-color .2s,color .2s}
.da>.da-main:not(style){background:#CB9C5E;color:#0E0E0E}
.da>:not(style):hover{background:#EDE7D6;border-color:#EDE7D6;color:#0E0E0E}
.da>:not(style):focus-visible{outline:2px solid #EDE7D6;outline-offset:3px}
@media (max-width:809.98px){.da>:not(style){flex:1 1 auto;padding:0 14px;font-size:15px}}
@media (prefers-reduced-motion:reduce){.da>:not(style){transition:none}}
`

/**
 * Resume download and a jump to the contact scene.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function DemoActions(props: { resume?: string; resumeLabel?: string; contactLabel?: string; style?: React.CSSProperties }) {
    const { resume, resumeLabel = "Download my resume", contactLabel = "Work with me", style } = props
    const contact = () => {
        if (RenderTarget.current() !== RenderTarget.preview) return
        clock.jumpTo(clock.scenes.length - 1, 0.85)
    }
    return (
        <div className="da" style={style}>
            <style>{CSS}</style>
            {resume
                ? <a className="da-main" href={resume} target="_blank" rel="noopener">{resumeLabel}</a>
                : <button type="button" className="da-main" aria-disabled="true">{resumeLabel}</button>}
            <button type="button" onClick={contact}>{contactLabel}</button>
        </div>
    )
}

addPropertyControls(DemoActions, {
    resume: { type: ControlType.Link, title: "Resume PDF" },
    resumeLabel: { type: ControlType.String, title: "Resume text", defaultValue: "Download my resume" },
    contactLabel: { type: ControlType.String, title: "Contact text", defaultValue: "Work with me" },
})
