# Asset inventory and production requirements

The replacement does not use the old campaign WebP files. Those files and the old FrameArt component are removed from the active tree; the backup branch retains them.

| Asset | Current source | Status |
| --- | --- | --- |
| Product artwork | `FrameIllustration.tsx` | Programmatic SVG; not actual stock photography |
| 3D frames | `three/glassesBuilder.ts` | Procedural shape rigs; not measured per-SKU GLB assets |
| Studio head | `three/headModel.ts` | Procedural head; face shape/skin tone controls |
| Sample portrait | `VirtualTryOnStudio.tsx` | Locally generated SVG sample |
| Camera/photo/snapshots | Browser media/object URLs/canvas | Local preview/export; network and cleanup tests required |
| Icons | Lucide React, public/icon.svg | Verify licensing/provenance for final commercial use |
| Fonts | Google Fonts stylesheet in index.html | External font requests; licence/privacy review and self-hosting decision needed |

Production 3D requirements: measured geometry per real SKU, consistent units/origin/bridge anchors, calibrated scale, approved materials/tints, compressed assets, versioned manifest/CDN, admin preview/approval/rollback and device budgets. Test camera cropping/mirroring, snapshot composition and object URL cleanup. Do not treat the PD scale slider as a measurement instrument.

Photo upload creates a browser object URL; no server photo upload endpoint is present. Prescription upload records must not be described as secure document storage. No camera/portrait should enter analytics or session replay.

Product photography replacement remains deferred during design review by user preference. Real matching product assets and permission checks are mandatory for public selling.
