# Sahil Sahu portfolio

React + Vite portfolio with Three.js water and native scroll choreography.

## Run

```sh
npm install
npm run dev
npm run build
```

The Figma Make preview uses port 8443 by default. Production output goes to `dist/`.

## Homepage

The hero places its tall centered title directly at the live ocean waterline, with independently scrolling ship, lettering and ocean layers. Animated aircraft include exhaust, landing and departure phases. The global navigation has been removed entirely.

A white introduction arrives with a scroll-driven cyan/violet aurora, reveals its words, then lifts to uncover the water. Aircraft remain hidden until the introduction has cleared. `src/WorkflowJourney.jsx` defines six editable stages: business understanding, problem selection, validation, design, launch and growth. The camera follows the fighter along the deck; its cable releases in stage three and its engines ignite in stage four. The final fighter departure accelerates straight off the right edge while the camera stops following. Water currents and wake continue independently of page scroll.

Featured Work retains a single moving track behind registered columns. Passion Projects translates its track inside a fixed projective viewport. An overhead C17 passes left to right on desktop after the Featured Work track reaches its final position. Featured Work remains pinned and stationary during the pass. At full fuselage coverage, Passion Projects is positioned behind the aircraft and then joins its normal sticky scroll without a position jump. Track travel is measured in local coordinates. Both galleries release at the last project, support direct index navigation, and restore scroll and keyboard focus on return from a detail view.

Case Studies follows the two project galleries. Each of the five studies opens a full web reader with a downloadable PDF. Graphic Design follows the studies and links to a filterable gallery of 78 works with a keyboard-accessible viewer. The closing statement and contact section follow the collections.

The liquid cursor refracts the page as the mouse moves. The standalone graphic gallery retains its artwork trail, and coarse-pointer and reduced-motion settings use native cursor behavior.

Mobile galleries use native horizontal browsing. Reduced motion exposes every workflow stage and project without pinned animation. The motion control pauses ambient effects. Offscreen oceans and hidden tabs suspend rendering; unavailable WebGL falls back to a static water color.

## Content and assets

`src/projects.js` contains the two sample project collections. The five case studies use `src/data/caseStudies.json` and the full text and PDFs in `public/case-studies/`. Artwork metadata is in `src/components/graphicWorks.ts`, with images in `public/graphic-work/`.

`src/Ocean.jsx` uses procedural gravity-wave dispersion, directional waves, normals, Fresnel reflection, sky lighting and vessel-relative foam. This is a visual approximation of water physics, not a fluid simulation or a guarantee of photorealism.

The carrier, fighter and C17 are generated transparent assets. `carrier-overhead-4k.png` is **3840 × 2160**, locally upscaled with high-quality bicubic interpolation from the generator's 1672 × 941 output, with the owner's explicit approval. It is not native 4K detail. The original remains available as `carrier-overhead.png`.

Hangar and hull plates remain provisional AI reconstructions of the supplied references, not exact layered originals. Project thumbnails are concept interfaces. See `ASSET-PROMPTS.md` for asset specifications.

## Verification

With the dev server running, `npm test` opens Chrome through Playwright and checks section order, all five case studies and PDFs, the graphic gallery and artwork viewer, liquid refraction, reduced motion, mobile layout and project navigation. Set `PORTFOLIO_URL` to test a different preview URL.
