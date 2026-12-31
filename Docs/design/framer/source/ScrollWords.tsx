import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget, motion, useTransform } from "framer"
import { useScene } from "./Journey.tsx"

function Word({ t, a, len, dim, children }: any) {
    const opacity = useTransform(t, [a - len, a, a + len], [0, dim, 1])
    const y = useTransform(t, [a - len, a + len * 0.6], ["0.55em", "0em"])
    const rotate = useTransform(t, [a - len, a + len * 0.6], [5, 0])
    return <motion.span style={{ display: "inline-block", opacity, y, rotate, transformOrigin: "0 100%" }}>{children}</motion.span>
}

/**
 * A line whose words rise and light up one after another as you scroll.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function ScrollWords(props: any) {
    const { text = "Words light up with scroll.", font, color = "#EDE7D6", tag = "h2", from = 0.1, to = 0.45, dim = 0.35, align = "left", style } = props
    const t = useScene()
    const still = RenderTarget.current() !== RenderTarget.preview
    const words = String(text).split(" ")
    const step = (to - from) / words.length
    const Tag: any = tag
    return (
        <Tag style={{ margin: 0, color, textWrap: "balance", ...font, ...style, textAlign: align, width: "100%" }} aria-label={text}>
            {words.map((w, i) => (
                <React.Fragment key={i}>
                    {still ? w : <Word t={t} a={from + step * i} len={Math.max(step * 1.6, 0.03)} dim={dim}>{w}</Word>}{" "}
                </React.Fragment>
            ))}
        </Tag>
    )
}

addPropertyControls(ScrollWords, {
    align: { type: ControlType.Enum, options: ["left", "center"], defaultValue: "left" },
    text: { type: ControlType.String, displayTextArea: true, defaultValue: "Words light up with scroll." },
    font: { type: ControlType.Font, controls: "extended", defaultFontType: "sans-serif" },
    color: { type: ControlType.Color, defaultValue: "#EDE7D6" },
    tag: { type: ControlType.Enum, options: ["h1", "h2", "h3", "p"], defaultValue: "h2" },
    from: { type: ControlType.Number, min: 0, max: 1, step: 0.01, defaultValue: 0.1 },
    to: { type: ControlType.Number, min: 0, max: 1, step: 0.01, defaultValue: 0.45 },
    dim: { type: ControlType.Number, min: 0, max: 1, step: 0.05, defaultValue: 0.35 },
})
