# Repository guide

## Commands

- `bun install` — install dependencies
- `bun run dev` — start the Vite development server
- `bun run test` — run the Vitest unit suite
- `bun run check` — compile Paraglide, sync SvelteKit, and run strict Svelte/TypeScript checks
- `bun run build` — create the static production build

Before handing off changes, run test, check, and build.

## Development rules

- Keep the converter core UI-independent and accept `OrthographyConfig` explicitly.
- Keep compatibility jamo in configuration data separate from Unicode L/V/T indices.
- Process text by Unicode code point and emit NFC.
- Add or change orthography behavior in data and typed pipeline stages, never in page components.
- Treat v0.1 examples in `docs/ORTHOGRAPHY.md` and the unit suite as locked behavior unless a documented defect requires a versioned correction.
- Preserve non-Spanish text, whitespace, URLs, and emoji.
- Put all interface copy in Paraglide message files; domain lesson/reference content must remain bilingual.
- Maintain 44px minimum interactive targets, visible focus, accessible names, and usable narrow layouts.
- Do not add a backend, authentication, deployment configuration, or commits for v0.1.
