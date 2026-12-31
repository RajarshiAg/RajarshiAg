# Whole journey prototype: motion notes for the Angular build

The design was locked on 2026-12-31. Layout is in layout-spec.md, text in scenes.json, pictures in stills/.

## Idea
The landing portrait is made of square bronze grains. The same grains stay on screen for the whole page and rebuild into one picture per chapter, driven by scroll. Text is pinned for reading while the picture keeps moving.

## Structure
- 22 scenes: landing, four beliefs, title card, eight episodes, "The impact" title card, three impact scenes, three about scenes, contact.
- Scroll length per scene, in screen heights: landing 1.2, belief 1.5, title card 1.2, episode 2.1, impact and speech and workflow 1.5, About pitch 2.1, contact 0.9. The whole page is about 38 screens. Change `PACE` in Journey.tsx.
- Each section is its scroll length plus one screen tall, and overlaps the next by one screen. One sticky block hands straight over to the next.

## Motion
- One smoothed scroll clock (`film` in JourneyCore.tsx): position closes on the real scroll by 1 - exp(-9 dt) each frame.
- Each scene has progress t from 0 to 1. Grains and text both read it, so scrolling back plays it backwards.
- Grains fly between pictures for 0.45 of a screen on each side of a cut. Scroll speed adds wind; the cursor pushes grains.
- Each formation is a pure function (grain number, random seeds, t) giving position, size and brightness. It has no Framer dependency and can move to Angular as it is.
- About 25,000 grains on desktop, 12,000 on phone, drawn in one WebGL canvas.
- Phone layout below 810px: picture on top, text at the bottom.
- Reduced motion: pictures hold one pose and change with clean cuts.
- Landing: grains fly in once per load (1.8 s). Scrolling ends it early; reduced motion skips it.
- Menu (JourneyNav.tsx): fixed, jumps to five chapters, hides on a fast scroll down. Full-screen menu below 810px.

## Checked
New scenes scrolled in a local browser at 1440x900, 390x844 and 820x1180. About buttons clicked at 1440x900 and 390x844. Menu links, keyboard, focus and Escape checked locally. Framer layouts checked as still images at 1200, 810 and 390. Not checked: Framer's own Preview, real phones, screen readers.
