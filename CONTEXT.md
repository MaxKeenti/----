# Espangul context

Espangul is a client-side SvelteKit experiment that writes Spanish pronunciation with modern, keyboard-typeable Hangul. It is neither Korean transliteration nor Korean pronunciation.

The default v0.1 language profile is Mexican/Latin American Spanish with seseo and yeísmo. Conversion is deliberately phonemic and lossy with respect to historical Latin spelling. The reverse result is therefore a deterministic normalized reading.

The UI-independent TypeScript engine lives in `src/lib/espangul/`. Shared mappings, lesson content, and keyboard data live in `src/lib/data/`. Every converter accepts an explicit `OrthographyConfig`; the UI's persisted config is only one caller of that API.

Device-local state uses versioned localStorage keys for theme, learning progress, and Lab mappings. There is no backend, account, or network-dependent product feature.
