<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- The home route presents approved Lumen Lab artwork and logo from image assets, including CDN pointers; extract supplied logos without redrawing them to preserve their exact artwork.
- Keep service names in a browser-safe shared catalog and derive the service counter from it so additions remain consistent.
- Use semantic brand and lighting tokens independently so page theme changes never darken the printer's neutral illumination or alter the retained photographic workspace.
- Keep the technology showcase in a browser-safe presentation component; its illustrative workspace image must not be described as the real business premises.
- Anchor interactive workspace overlays to a single aspect-ratio image plane so object hit areas and animations stay aligned at every viewport size.
- Use aligned photographic states clipped to the original object surfaces for workspace interactions, not synthetic replacement shapes; this preserves perspective and material lighting.
- Centralize WhatsApp click-to-chat URLs in a browser-safe helper; visitors review and send messages in WhatsApp rather than the site sending automatically.
- Keep the scroll-linked 3D printer in a dedicated presentation component with a browser-only Three.js import; scroll progress controls deposited layers and machine motion together, with a finished static state for reduced motion.
- Render printed layers as one draw-range geometry and use local room-based image lighting; this keeps the print reveal economical and avoids external lighting dependencies.
- Batch fixed opaque printer parts by material within each moving assembly, render only on demand at a capped rate, and cache one low-resolution shadow map on all devices; this preserves mechanical detail without redrawing every part and shadow continuously.
- Derive nozzle position, partial-layer draw range and bed height from the browser-safe printing-motion module; a shared pose prevents the nozzle drifting away from the deposited surface.
- Keep printer antialiasing enabled and restore display-capped resolution when scroll motion settles; adapt resolution only during motion so the final image stays sharp without continuous redraws.
- Self-hosted source exports use a standalone Vite configuration with Nitro's Node server preset and bundled local logo assets; this removes editor runtime dependencies while keeping the managed preview unchanged.
- The 3D catalog lives in Cloud (catalog_models table + private catalog bucket read via signed URLs); only admin-role users write it, and the first account created becomes admin; this keeps the public catalog editable from /panel without code changes.
