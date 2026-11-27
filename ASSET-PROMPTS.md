# Built-in ImageGen prompt set

## Overhead master
Photoreal cinematic 16:9 overhead aircraft carrier clean website background plate. Match workflow reference composition: enormous weathered gray US aircraft carrier diagonal from bottom-left stern to upper-right pointed bow, dark deep teal ocean, warm late-afternoon sunlight from upper right, white foam around hull and widening wake lower left. Island control tower at left upper middle with visible spherical white radar. Two adjacent parked gray jets along right lower deck edge. Entire carrier visible; quiet dark ocean lower right for future HTML captions. Detailed yellow markings and dashed white runway. No typography, navigation, interface, outlines or selections. Stable master for SVG tracing.

## Hero first generation
Photoreal wide 16:9 background. Pale icy blue blank sky top 66 percent, horizon at 67 percent. Broadside gray aircraft carrier, stern left, bow RIGHT. Long hull x18–85 percent, y69–84 percent, tower to58 percent. Textured blue ocean bottom third, subdued tiny distant ships, soft daylight haze. Clean plate for live lettering; no text, logo or UI. Fully visible vessel with parked jets.

## Hero final edit
Raise the ocean horizon from81 to66 percent. Keep ship deck around75 percent and hull bottom84 percent; lower tower. Sea extends behind ship to y66 across full width. Pale nearly white icy sky above. Preserve long fully visible broadside right-facing carrier, gray realistic ship, parked jets and distant ships. Bottom-third teal blue ocean. No text or interface. Edit target: first hero generation.

## F-22
Photoreal isolated pale silver F-22 from above in three-quarter perspective, nose diagonally upper right, recognizable wings and twin tails. Soft white studio lighting, light gray low-contrast material, editorial artwork. Single complete jet, transparent margin and actual transparent background. No text, markings or background. Subtle artwork for introduction.

## React gallery scene plates

Generated with the built-in ImageGen tool. Final project assets are `public/assets/hangar-clean.png` and `public/assets/hull-clean.png`.

### Hangar base prompt

Create a photorealistic clean background plate for a website, landscape 2:1. Straight-on square architectural view of aircraft carrier with THREE equally spaced open hangar bays. Pale cloudy sky upper 30%, parked gray fighter jet on deck above middle/right. Deck horizontal at y=31%. Steel pillars at x=0%,33.33%,66.66%,100%, vertical and narrow. Dark EMPTY hangars from y=42% to 89%, subtle ceiling lamps warm overhead light, no exhibits, no screens, NO lettering NO navigation NO titles. Reflective shallow steel floor bottom 11%. Industrial detailed beams, yellow hazard stripes near pillar bases. Match supplied first reference in conversation in lighting, camera, steel architecture, proportions. Empty interiors must be dark and clean for HTML projects to be inserted.

### Hangar cleanup prompt

Precise object removal edit. Remove ONLY the bridge tower in the upper LEFT quadrant above the horizontal deck railing. Replace that tower with seamless matching pale cloudy sky. Keep the railing intact and horizontal. Preserve every other pixel/composition: same image dimensions, same three hangar openings, same columns and lamps, same empty interiors, same jet in right sky, same floor. No text or new objects. Upper left should now be unobstructed sky.

### Hull base prompt

Photorealistic website clean background plate, wide 16:9. Angled side of gray aircraft carrier hull at waterline, perspective with left nearest viewer, right recedes. Match second supplied reference layout. Almost white pale sky top 23%, railing slopes down left to right from (0,23%) to (100%,40%). Small portholes on steel hull. Bridge at far RIGHT. Lower hull entirely clean empty unbroken dark gray steel plane for mounting HTML gallery, from y=42% at left to y=51% at right down to y=83%. NO project panels, no screens, no captions, no numbers, NO text or logos or navigation. Thin dark rail along y=83%. Narrow dark teal water bottom 17%, soft neutral reflections, no colored reflections. Warm rim highlights, premium realistic weathered steel, subtle rivets.

### Hull cleanup prompt

Precise architectural edit to this clean website background plate. Keep image size and bottom waterline at y=84%, neutral water, clean empty lower hull. Keep bridge at far right. Modify only upper hull and railing: reduce the steep slope. On the LEFT the TOP of railing should start at 22% of image height, on RIGHT at 38%. Steel top edge below railing at y=29% left and y=43% right. Above the railing is uninterrupted almost white pale sky, with generous empty sky at upper left for heading. Relocate portholes proportionally directly below railing. Remove the big diagonal braces under deck. Keep lower hull clean gray steel with no lettering no panels no screens. Match realistic warm lighting and materials. Perspective view left largest, right receding, but much more gentle slope than original.

## Transparent ship cutouts for Three.js

Built-in ImageGen edits produced `public/assets/hero-ship.png` and `public/assets/workflow-ship.png`.

Hero prompt — Extract ONLY the main foreground aircraft carrier from this photo as a truly transparent PNG. Preserve original 1672x941 full canvas and exact ship position and size in the lower portion. Do not recenter or crop. Remove entire sky and ocean and distant boats to alpha zero. Keep main carrier photoreal silhouette including thin antenna, planes on deck, detailed gray hull and original daylight. No water or wake remains. Feather just hull waterline by 1px.

Workflow prompt — Extract this EXACT aircraft carrier as a photoreal transparent PNG cutout. Remove all sea, water, sky and wake to full alpha transparency. Preserve the entire original 1672 by 941 composition, ship position, precise silhouette, perspective, lighting, deck, aircraft, superstructure, antennas. Do not crop or recenter the vessel. Include all ship parts but NO surrounding ocean. Feather waterline edge subtly. No text.

## Hero aircraft animation sprite

Built-in ImageGen generated `public/assets/naval-jet.png` with transparency.

Prompt — Photorealistic tiny website animation asset, a single gray naval fighter aircraft facing RIGHT in strict broadside profile, viewed slightly from above at same angle as a carrier seen from sea level. Whole plane centered with generous transparent padding, 3:1 wide composition. Wings visible subtly, twin vertical fins, detailed cockpit, realistic neutral daylight, landing gear lowered with three small wheels. Clean accurate dark silhouette and metal texture. Truly transparent background, no ground, no cast shadow, no glow, no text, no smoke. The jet will be used as a small 60px long animated sprite.

## Overhead workflow and gallery transition

Generated transparent aircraft carrier: flat orthographic bird's-eye view, bow pointing right, uninterrupted runway, detailed steel deck, island and equipment, no sea or baked-in wake. Requested 3840 × 2160; generator returned 1672 × 941. With explicit owner authorization, exported `carrier-overhead-4k.png` using local System.Drawing high-quality bicubic interpolation to 3840 × 2160, preserving alpha.

Generated fighter: photoreal overhead naval fighter pointing right, transparent background, separate from carrier, no baked-in exhaust. Engines and cable are live layers.

Generated C17: photoreal underside of a C17 Globemaster, four engines, wings spanning the frame, banking toward upper right, transparent background. Used for a scroll-controlled close flyover.

Closing statement illustration is a code-native two-tone SVG traced from the supplied silhouette, with its contrail sharing the same viewBox.

## Overhead C17 revision

Built-in imagegen generated `public/assets/c17-overhead.png` with this prompt:

Use case: photorealistic-natural. Website animation asset: a single C17 Globemaster III transport aircraft seen EXACTLY FROM DIRECTLY ABOVE, orthographic bird's-eye plan view. Nose points horizontally RIGHT, tail LEFT, wings vertical across image, full aircraft centered with ample transparent margin. Realistic light gray military metal, four engine nacelles, accurate swept wings and T-tail, fine panel details, natural daylight from upper left. Camera sees TOP of fuselage and wings, never underside, no banking, no diagonal orientation, no perspective foreshortening. Transparent background, no ground, no sea, no shadows baked into background, no text. Landscape high resolution.
