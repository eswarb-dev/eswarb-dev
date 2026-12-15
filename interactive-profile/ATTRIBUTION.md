# Third-party components

ProfileCard and FlipCard are the official React Bits JavaScript + CSS registry implementations, retrieved from https://reactbits.dev/r/ProfileCard-JS-CSS and https://reactbits.dev/r/FlipCard-JS-CSS on 2026-12-15.

Copyright (c) 2026 David Haz. The full MIT + Commons Clause terms are retained in `REACT_BITS_LICENSE.md` and shipped with the site. These components are integrated into this personal profile application, not redistributed as a component library. Upstream source checksums are recorded in `react-bits-source.json`.

Local adaptations: ProfileCard adds a passive mode that skips its pointer/RAF/ResizeObserver and orientation engines. Portfolio CSS adjusts image placement, neutral framing, foil intensity and typography. FlipCard retains ownership of interaction, with a reactive reduced-motion preference listener replacing Motion 12's mount-only snapshot. Its accessible focus style and reduced-motion transition override are supplied by the application stylesheet.

Visual refinement guidance: Unslop by Damir Sokolovsky, https://heydamir.design/unslop (CC BY 4.0).
