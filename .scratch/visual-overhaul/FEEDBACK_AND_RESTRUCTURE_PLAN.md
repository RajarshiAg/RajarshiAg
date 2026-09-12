# Feedback & Architecture Restructuring Plan

**Date:** 2026-09-12  
**Status:** Feedback Recorded — Zero Code Changes in `src/` (Awaiting Owner Restructure)

---

## 1. Core Feedback Items Recorded

### 1. Footer Issue: Change Detection Pass (Not Measurement)
- **User Diagnosis:** The issue with the footer text not updating is an Angular change detection issue, not an issue with measuring scroll or bounding boxes.
- **Observed Behavior:** As the user scrolls, the footer HUD text does not update live in the UI. However, if the page is reloaded at a particular scroll distance, the footer renders with the correct section text for that position.
- **Root Cause & Technical Note:** Updating signals from raw DOM scroll events / rAF loops outside Angular's change detection cycle updates state in memory without triggering a UI re-render. Needs explicit change detection dispatching (`ChangeDetectorRef.markForCheck()`, `ApplicationRef.tick()`, or NgZone integration).

---

### 2. Episode Cards Opening & Viewport Behavior
- **Observed Behavior:** Episode cards open and immediately scroll/move up out of the screen.
- **Diagnosis:** Adjusting the focus line percentage does not solve the core UX problem.
- **Required Architectural Solution:**
  1. **Substantially Increase Distance:** Substantially increase the scroll distance between episodes so cards do not crowd each other.
  2. **Freeze Each Episode (Sticky Viewport Stages):** Freeze / lock each episode in place using a sticky section container with dedicated scroll budget, giving the reader full control to absorb the episode before advancing.

---

### 3. "Next" Button Removal
- **Direct Requirement:** Completely remove the "Next" button from the episode cards. Do not keep it, restyle it, or retain it as an outline link. The user explicitly wants it removed from the UI.
- **Testing Action for Next Pass:** Update `a11y/conformance.spec.ts` line 70 so keyboard navigation tests exercise `.ep-head` (the disclosure button) directly.

---

### 4. Cinematic Transitions & Spatial Flow (Obermann Style)
- **User Feedback:** The current application of directional entry feels artificial and clunky rather than natural.
- **Reference Standard (Obermann Digital):** Content must flow in smoothly, cohesively, and organically, like a polished keynote presentation or movie, rather than feeling like mechanical CSS animations.

---

### 5. True Sticky / Scroll-Pinned Behavior (Majd & Parallel Universe References)
- **Clarification on "Sticky":** The owner does not mean simple CSS `position: sticky` on headers. The owner means **scroll-locked narrative stages**:
  - **Majd Reference (`https://majd-portfolio.framer.website/`):**
    - Specific element: The statement / manifesto text:
      > *"From idea to launch. Clean, scalable digital products built to move fast, stay simple, and perform in real-world use, driven by clarity, structured systems, and intentional design."*
    - The section locks/pins in place for a designated scroll distance (e.g. 200vh of scroll runway).
    - As the user scrolls through this pinned distance, words progressively highlight / color-fill, creating an engaging storytelling effect rather than feeling stuck.
  - **Parallel Universe Reference (`https://paralleluniverse.com.ua/en/`):**
    - Specific element: Section *"I Found MY PARALLEL UNIVERSE ..."*.
    - The entire section and its content remains pinned in the viewport for a set scroll distance while scroll progress drives internal visual transformation.

---

### 6. Codebase Architecture & Restructuring Requirements
- **Feedback:** The codebase is disorganized and does not adhere to clean Angular architecture.
- **Restructuring Standards Specified:**
  1. **Clean Angular CLI Component Structure:**
     - Every component must live in its own directory containing:
       - `[name].component.ts`
       - `[name].component.html`
       - `[name].component.scss`
       - `[name].component.spec.ts`
  2. **Dedicated Modular Directories:**
     - `src/app/services/`: All Angular `@Injectable` services.
     - `src/app/interfaces/`: All TypeScript data interfaces.
     - `src/app/types/`: All custom TypeScript type definitions and union types.
     - `src/app/components/`: Cleanly organized feature and UI components (e.g. `components/hero/`, `components/reel/`, `components/hud/`, `components/loader/`).

---

## 2. Status
Zero code changes have been applied to `src/`. All feedback is captured and preserved for the next session.
