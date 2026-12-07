# AURA Project Guidelines

- Scroll-driven product scenes use the fixed Stage canvas with poses keyed by `[data-scene]`; add a matching pose when adding a scene so the bottle never jumps. The About and final CTA sections use their own local bottle canvases so their product framing remains independent of the scroll rig.
- Each visible product scene supplies a `[data-product-slot]` layout anchor; Stage derives framing from its bounds so desktop and mobile share the same scroll timeline without bottle/content collisions.
- AURA motion uses the shared reduced-motion hook and frame-rate-independent damping; preserve immediate selection feedback and reversible scroll transitions.
- The three-moment AURA story uses one sticky local canvas driven by section scroll progress, while the blue product finale uses its own local canvas; both use the existing BottleMesh and remain variant-aware, fully framed, and reduced-motion-safe. Everyday Refresh remains a single arched focal frame with a depth wash — never reintroduce multi-photo collages, and keep each section visually distinct.
