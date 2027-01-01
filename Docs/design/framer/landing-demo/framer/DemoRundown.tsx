import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

const CSS = `
.dr{width:100%;color:#EDE7D6;font-family:Outfit,sans-serif;letter-spacing:-.01em}
.dr h2{margin:0;font-weight:500;font-size:44px;line-height:1.08;letter-spacing:-.03em;text-wrap:balance}
.dr ol{list-style:none;margin:32px 0 0;padding:0;display:grid;gap:24px}
.dr li{display:grid;grid-template-columns:36px 1fr;align-items:baseline}
.dr li>span{color:#CB9C5E;font-weight:500;font-size:24px;line-height:1.25}
.dr h3{margin:0;font-weight:500;font-size:24px;line-height:1.25;letter-spacing:-.02em}
.dr p{margin:4px 0 0;font-size:18px;line-height:1.42;text-wrap:pretty}
.dr-tablet h2{font-size:34px}.dr-tablet ol{margin-top:26px;gap:20px}.dr-tablet li{grid-template-columns:30px 1fr}
.dr-tablet h3,.dr-tablet li>span{font-size:21px}.dr-tablet p{font-size:17px}
.dr-phone h2{font-size:26px}.dr-phone ol{margin-top:14px;gap:12px}.dr-phone li{grid-template-columns:24px 1fr}
.dr-phone h3,.dr-phone li>span{font-size:18px}.dr-phone p{margin-top:1px;font-size:15px;line-height:1.36}
`

/**
 * A few projects in one scene: a number, a name and one or two lines each.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function DemoRundown(props: any) {
    const { headline, start = 1, projects = [], size = "desktop", style } = props
    return (
        <div className={`dr dr-${size}`} style={style}>
            <style>{CSS}</style>
            <h2>{headline}</h2>
            <ol start={start}>
                {projects.map(({ name, line }: any, i: number) => (
                    <li key={i}><span>{start + i}</span><div><h3>{name}</h3><p>{line}</p></div></li>
                ))}
            </ol>
        </div>
    )
}

addPropertyControls(DemoRundown, {
    headline: { type: ControlType.String, defaultValue: "What I did" },
    start: { type: ControlType.Number, title: "First no.", min: 1, max: 20, step: 1, displayStepper: true, defaultValue: 1 },
    projects: {
        type: ControlType.Array,
        control: { type: ControlType.Object, controls: { name: { type: ControlType.String, defaultValue: "Project" }, line: { type: ControlType.String, displayTextArea: true, defaultValue: "One or two lines." } } },
        defaultValue: [],
    },
    size: { type: ControlType.Enum, options: ["desktop", "tablet", "phone"], defaultValue: "desktop" },
})
