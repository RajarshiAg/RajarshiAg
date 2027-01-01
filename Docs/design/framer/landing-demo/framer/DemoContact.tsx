import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import DemoIcon from "./DemoIcon.tsx"

const CSS = `
.dc{--gap:10px;width:100%;color:#EDE7D6;font-family:Outfit,sans-serif;letter-spacing:-.01em}
.dc h2{margin:0;font-family:"Dancing Script",cursive;font-size:128px;font-weight:700;line-height:1;letter-spacing:0;white-space:nowrap}
.dc-line{margin:14px 0 28px;font-size:22px;font-weight:500;line-height:1.3}
.dc-first{display:flex;gap:var(--gap);margin-bottom:var(--gap)}
.dc ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--gap);margin:0;padding:0;list-style:none}
.dc a,.dc button{--fill:#CB9C5E;box-sizing:border-box;position:relative;display:flex;align-items:center;gap:14px;min-width:0;min-height:64px;margin:0;padding:10px 16px;border:1px solid #CB9C5E;border-radius:0;background:linear-gradient(var(--fill),var(--fill)) no-repeat 0 0/0 100% #0E0E0E;color:#EDE7D6;font-family:inherit;line-height:1.25;letter-spacing:-.01em;text-decoration:none;cursor:pointer;pointer-events:auto;touch-action:manipulation;transition:background-size 260ms steps(12),color 120ms 80ms,transform 120ms}
.dc a:hover,.dc button:hover{background-size:100% 100%;color:#0E0E0E}
.dc a:active,.dc button:active{transform:scale(.98)}
.dc a:focus-visible,.dc button:focus-visible{outline:2px solid #EDE7D6;outline-offset:3px}
.dc .dc-main{--fill:#EDE7D6;flex:1;background-color:#CB9C5E;color:#0E0E0E}
.dc button{justify-content:center;flex:none;aspect-ratio:1;padding:0}
.dc svg{fill:#CB9C5E!important}
.dc .dc-main svg,.dc a:hover svg,.dc button:hover svg{fill:currentColor!important}
.dc-words{display:grid;flex:1;min-width:0}
.dc-label{font-size:18px;font-weight:500;white-space:nowrap}
.dc-main .dc-label{font-size:22px}
.dc-detail{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dc-away{position:absolute;top:6px;right:10px;font-size:15px;line-height:1.2}
.dc-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.dc-tablet h2{font-size:88px}.dc-phone h2{font-size:clamp(60px,9.6*var(--vh),72px)}
.dc-tablet .dc-line{font-size:18px}.dc-phone .dc-line{margin:2px 0 14px;font-size:17px}
.dc:not(.dc-desktop) :is(a,button){gap:11px;padding-inline:12px}
.dc:not(.dc-desktop) button{padding-inline:0}
.dc:not(.dc-desktop) .dc-main .dc-label{font-size:19px}
.dc:not(.dc-desktop) .dc-label{font-size:16px}
.dc:not(.dc-desktop) .dc-detail{font-size:13px}
.dc-phone{--gap:8px}
.dc-phone li .dc-detail{font-size:12px!important;letter-spacing:-.02em}
.dc-phone :is(a,button){min-height:54px;padding-block:6px}
@media (prefers-reduced-motion:reduce){.dc a,.dc button{transition:none}}
`

/**
 * The closing call to get in touch.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function DemoContact(props: any) {
    const { headline, line, email, phone, linkedin, github, resume, size = "desktop", style } = props
    const [copied, setCopied] = React.useState(false)
    const timer = React.useRef(0)
    React.useEffect(() => () => window.clearTimeout(timer.current), [])
    const live = RenderTarget.current() === RenderTarget.preview
    const copy = async () => {
        if (!live) return
        try { await navigator.clipboard.writeText(email) } catch { return }
        setCopied(true)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setCopied(false), 2400)
    }
    const last = (url = "") => url.slice(url.lastIndexOf("/") + 1)
    const face = (icon: string, label: string, detail: string, away = false) => (
        <>
            <DemoIcon name={icon} />
            <span className="dc-words"><span className="dc-label">{label}</span><span className="dc-detail">{detail}</span></span>
            {away && <><span className="dc-away" aria-hidden>↗</span><span className="dc-hidden">(opens in a new tab)</span></>}
        </>
    )
    return (
        <div className={`dc dc-${size}`} style={{ ...style, "--vh": live ? "1svh" : "8px" } as any}>
            <style>{CSS}</style>
            <h2>{headline}</h2>
            <p className="dc-line">{line}</p>
            <div className="dc-first">
                <a className="dc-main" href={`mailto:${email}`}>{face("mail", "Email me", email)}</a>
                <button type="button" onClick={copy}><DemoIcon name={copied ? "done" : "copy"} /><span className="dc-hidden">Copy the email address</span></button>
                <span className="dc-hidden" role="status">{copied ? "Email address copied" : ""}</span>
            </div>
            <ul>
                <li><a href={`tel:${String(phone).replace(/[^\d+]/g, "")}`}>{face("phone", "Call me", phone)}</a></li>
                <li><a href={linkedin} target="_blank" rel="noopener">{face("linkedin", "LinkedIn", last(linkedin), true)}</a></li>
                <li><a href={github} target="_blank" rel="noopener">{face("github", "GitHub", last(github), true)}</a></li>
                <li><a href={resume} target="_blank" rel="noopener">{face("resume", "My resume", "Download PDF")}</a></li>
            </ul>
        </div>
    )
}

addPropertyControls(DemoContact, {
    headline: { type: ControlType.String, defaultValue: "Let’s talk." },
    line: { type: ControlType.String, defaultValue: "Applied AI Engineer, Delhi NCR" },
    email: { type: ControlType.String, defaultValue: "" },
    phone: { type: ControlType.String, defaultValue: "" },
    linkedin: { type: ControlType.String, defaultValue: "" },
    github: { type: ControlType.String, defaultValue: "" },
    resume: { type: ControlType.String, defaultValue: "" },
    size: { type: ControlType.Enum, options: ["desktop", "tablet", "phone"], defaultValue: "desktop" },
})
