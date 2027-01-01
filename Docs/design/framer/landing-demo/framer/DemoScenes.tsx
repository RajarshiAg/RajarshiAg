// The short landing page, in order. To swap a project, change its `picture` here and the
// text in its section on the page. `picture` is the scene's number in the full story.
type DemoScene = { picture: number; kind: "hero" | "belief" | "proof" | "episode" | "about" | "contact"; menu?: string }

export const SCENES: readonly DemoScene[] = [
    { picture: 0, kind: "hero" },
    { picture: 1, kind: "belief", menu: "How I work" },
    { picture: 15, kind: "proof", menu: "The impact" },
    { picture: 8, kind: "episode", menu: "What I did" }, // Auction classification
    { picture: 9, kind: "episode" }, // Shared LangGraph platform
    { picture: 13, kind: "episode" }, // Funds extraction
    { picture: 18, kind: "about", menu: "About" },
    { picture: 21, kind: "contact", menu: "Contact" },
]
