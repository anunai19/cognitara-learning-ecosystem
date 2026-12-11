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

## COGNITARA architecture

- The existing Flask API is the only data source; never add mock, fallback or browser-stored results.
- All Flask calls go through `src/lib/cognitara/api.ts` (CSRF fetch + `X-CSRF-Token`, `credentials: "include"`); base URL from `VITE_COGNITARA_API_URL`.
- Flask data is fetched in the browser with React Query (`queries.ts`) because the Flask session cookie lives in the browser, not on the SSR worker.
- Lesson content comes from `/api/concepts`; `content.ts` holds only approach metadata.
- `/api/learning-approach` is not wired until its request/response contract is supplied.
- CognitaraProvider holds only the transient approach preference.
- Each content area has its own TanStack file route with `?topic=` in the URL; navigation is shared at the root.
