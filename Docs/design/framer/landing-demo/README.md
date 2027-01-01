# Framer demo: short landing page

The code behind the page "DEMO - Short landing page" in the Framer project. Raj approved it
on 2027-01-01 and the site was built from it. It bundles the grain engine as it was at
commit `7a2a205`, so check that commit out to rebuild it.

- `framer/` holds the files as they are in Framer. `DemoScenes.tsx` sets the order of scenes.
- `rundown.json` is the text of the three run-down scenes, set on `DemoRundown` in Framer.
- `engine/` and `build.mjs` bundle the live site's grain engine into `framer/DemoEngine.tsx`.
