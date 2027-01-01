import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
import { GRAIN_ICONS } from "./DemoEngine.tsx"

const ICONS: Record<string, readonly string[]> = {
    ...GRAIN_ICONS,
    story: [
        ".###...###.",
        "#...#.#...#",
        "#....#....#",
        "#.##.#.##.#",
        "#....#....#",
        "#.##.#.##.#",
        "#....#....#",
        ".###.#.###.",
        "....###....",
    ],
}

/**
 * A small icon built from the same square grains as the pictures.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */
export default function DemoIcon(props: { name?: string; color?: string; style?: React.CSSProperties }) {
    const { name = "story", color = "#CB9C5E", style } = props
    const rows = ICONS[name] ?? []
    const top = (11 - rows.length) / 2
    const path = rows.flatMap((row, y) => Array.from(row, (cell, x) => (cell === "#" ? `M${x} ${y + top}h.84v.84h-.84z` : ""))).join("")
    return <svg aria-hidden viewBox="0 0 11 11" width={22} height={22} style={{ flex: "none", fill: color, ...style }}><path d={path} /></svg>
}

addPropertyControls(DemoIcon, {
    name: { type: ControlType.Enum, options: Object.keys(ICONS), defaultValue: "story" },
    color: { type: ControlType.Color, defaultValue: "#CB9C5E" },
})
