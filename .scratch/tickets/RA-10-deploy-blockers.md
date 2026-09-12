# RA-10 — Deploy-blocker register

**Size** S · **Blocks deploy, not build**

Carried from the handoff, unchanged, and still all owner-side:

| # | Blocker | Where |
|---|---|---|
| 1 | Four belief statements are Claude's words for the owner's position | `content/beliefs.ts:4` |
| 2 | Episode dates are reconstructed and unverified | `content/reel.ts:9` |
| 3 | Portrait is a dashed placeholder. The reference image is a photograph of a stranger and is referenced nowhere in the app — `build-profile.mjs` deliberately never emits `assets.photo`. **Keep it that way.** | `page.html` §03 |
| 4 | `meta.description` is a stub | `profile.yaml` |
| 5 | `canonicalUrl` is `null` — also the seam RA-02 needs | `profile.yaml` |
| 6 | `assets.cv` is the stale LinkedIn export | `profile.yaml` |

Outside this repo, and not fixable from here: the CV still says 31 → 11 minutes;
LinkedIn still says 97%/95%, "94% of data triage", and carries two conflicting
email addresses. The page will contradict both the moment it is published.

**Done when:** each line is either resolved or explicitly accepted by the owner as shipping.
