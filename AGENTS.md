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

## Editorial editing
- Keep editorial slots in Editable and ordered blocks in BlockPage, with database row mapping in blockRows; readers' reviews and account controls remain outside editorial editing to preserve ownership.
- Validate editorial button links with editorLink when editing and rendering; stored links must never execute scripts.
- Keep has_role checks scoped to the caller or verified administrators, preserving self-checks for row policies without recursive role lookups.

## Reader visibility
- Editorial blocks (.bk) must be visible without JavaScript-added classes; reveal effects may only animate, never hide by default, so readers always see saved content.

## Media
- The media bucket stays private (workspace blocks public buckets); uploaded files are served through /api/public/media/<path> and stored URLs pass through mediaUrl when rendered.
- Text formatting lives in the top EditorRibbon (src/components/EditorRibbon.tsx) driven by the editorStore target; per-range formatting is stored as HTML and must pass sanitizeRich (src/lib/richText.ts) both when saving and rendering, so stored text never runs code.
- Block layout extras (rich, rot, opacity, wrap, z, x, y, shape fields) live in the row's style JSON via EXTRA_KEYS in blockRows, so no schema change is needed for new visual options.

## Scene audio
- Coordinate scene music and narration through sceneAudio and a single SceneAudioBar mounted in the root; shared playback avoids overlapping voices and ducks site music only after scene playback succeeds.
- Persist per-block autoplay in the existing style JSON; enable it for new narration only, preserving the behavior of previously saved audio.
