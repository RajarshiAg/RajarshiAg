import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { film, sceneTop } from "./JourneyCore.tsx"

const CSS = `
.ja{display:flex;flex-wrap:wrap;gap:12px;width:100%}
.ja>:not(style){box-sizing:border-box;appearance:none;display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin:0;padding:0 22px;border:1px solid #CB9C5E;border-radius:0;background:transparent;color:#EDE7D6;font-family:Outfit,sans-serif;font-size:16px;font-weight:500;line-height:1.2;letter-spacing:-.01em;text-decoration:none;white-space:nowrap;cursor:pointer;pointer-events:auto;transition:background-color .2s,color .2s}
.ja>.ja-main:not(style){background:#CB9C5E;color:#0E0E0E}
.ja>:not(style):hover{background:#EDE7D6;border-color:#EDE7D6;color:#0E0E0E}
.ja>:not(style):focus-visible{outline:2px solid #EDE7D6;outline-offset:3px}
@media (max-width:809.98px){.ja>:not(style){flex:1 1 auto;padding:0 14px;font-size:15px}}
@media (prefers-reduced-motion:reduce){.ja>:not(style){transition:none}}
`

/**
 * Resume download and a jump to the contact scene.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function JourneyActions(props: { resume?: string; resumeLabel?: string; contactLabel?: string; contactScene?: number; style?: React.CSSProperties }) {
    const { resume, resumeLabel = "Download my resume", contactLabel = "Work with me", contactScene = 21, style } = props
    const contact = () => {
        if (RenderTarget.current() !== RenderTarget.preview) return
        const top = sceneTop(contactScene) + 0.85 * (film.spans[contactScene] ?? 0.9) * window.innerHeight
        window.scrollTo({ top, behavior: "instant" as ScrollBehavior })
    }
    return (
        <div className="ja" style={style}>
            <style>{CSS}</style>
            {resume
                ? <a className="ja-main" href={resume} download target="_blank" rel="noopener">{resumeLabel}</a>
                : <button type="button" className="ja-main" aria-disabled="true">{resumeLabel}</button>}
            <button type="button" onClick={contact}>{contactLabel}</button>
        </div>
    )
}

addPropertyControls(JourneyActions, {
    resume: { type: ControlType.File, title: "Resume PDF", allowedFileTypes: ["pdf"] },
    resumeLabel: { type: ControlType.String, title: "Resume text", defaultValue: "Download my resume" },
    contactLabel: { type: ControlType.String, title: "Contact text", defaultValue: "Work with me" },
    contactScene: { type: ControlType.Number, title: "Contact scene", min: 0, max: 21, step: 1, defaultValue: 21 },
})
