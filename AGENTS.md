<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture

- Keep screens on the local service contracts in `src/services/api.ts`; the supplied application is synthetic and future HTTP adapters must not change the screen contracts.
- Keep prescription files, consent, selection, and bids in browser memory; only synthetic commercial profiles and receipts use the isolated storage prefix to avoid persisting clinical documents.
- Keep deterministic ranking and anonymization in the tested rules module so all offer flows share the same criteria.
- Centralize colors, textures, and bevels in `src/styles/theme-tokens.css` and layout in `src/styles.css` so imported pages share one visual system.
- Keep the existing TanStack runtime and dependency versions; only import compatible application source to retain deployment and error reporting.
- Use the shared Button with application variants for controls and CDN asset pointers for supplied branding to keep presentation consistent and the repository lightweight.
- Keep direct-quotation consent purpose, version, and timestamp and free-PDF downloads on the local quote service so direct entry and optional vault preserve the same privacy boundary.
- Preserve family reference documents separately from application features; sibling brands and future integrations are documentation, not active services.
- Compare declared composition through the shared rules module, keep changed-formula proposals separate from original-formula minima, and require explicit review before selecting an alternative; matching declarations never establish clinical equivalence.
- Keep AI offer explanations in a separate validated, CSRF-protected server function using the AI Gateway SDK; transmit only explicitly consented questions and anonymous offer declarations, never prescription files; persist only the consented question, anonymous offer declarations and the answer through a service-side insert, readable solely by the admin role, to keep saved questions unidentifiable and private.
- Keep AI explanations educational and separate from deterministic rankings and substitution review; professional confirmation remains required because generated text cannot establish clinical equivalence or authorize medication changes.
- Keep multi-item pharmacy substitutions as an additive array with the legacy first-item field for compatibility; validate unique original indices and strip every substitution field from stored commercial receipts to preserve the local clinical boundary.
- Render substitution rows with shared original/proposed composition mapping and show each pharmacy explanation inline; do not hide clinically relevant changes behind disclosure controls.
- Keep owner-registered offers behind the local offers contract in `src/services/api.ts`; commercial terms use the isolated storage prefix while offers with substitutions stay in memory, and registered offers replace the sample offers in every comparison, so the clinical boundary holds.
- Gate administrator screens under `src/routes/_authenticated/` with Google sign-in at `/auth` and check the admin role in each server function; the test PAX ID stays a separate local simulation with no privileges.
