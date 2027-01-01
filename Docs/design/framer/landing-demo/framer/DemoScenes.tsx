// The short landing page, in order. `picture` is the scene's number in the full story, or
// one of the three parts of the climb that runs through all eight projects.
type DemoScene = { picture: number | "climb-1" | "climb-2" | "climb-3"; kind: "hero" | "belief" | "proof" | "episode" | "about" | "contact"; menu?: string }

export const SCENES: readonly DemoScene[] = [
    { picture: 0, kind: "hero" },
    { picture: 1, kind: "belief", menu: "How I work" },
    { picture: 15, kind: "proof", menu: "The impact" },
    { picture: "climb-1", kind: "episode", menu: "What I did" }, // Projects 1 to 3
    { picture: "climb-2", kind: "episode" }, // Projects 4 to 6
    { picture: "climb-3", kind: "episode" }, // Projects 7 and 8
    { picture: 18, kind: "about", menu: "About" },
    { picture: 21, kind: "contact", menu: "Contact" },
]
