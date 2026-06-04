# Contributing

Keep changes small and testable.

- Use TypeScript strict mode and keep `exactOptionalPropertyTypes` enabled.
- Use translation keys for all user-facing text.
- Use `decimal.js` or integer ore for SEK arithmetic.
- Do not add tax constants without a primary source entry in `docs\08_source_notes.md`.
- Mark unverified rules as `unverified` and exclude them from public output.
- Keep npm scripts Windows-compatible.

Before handing off a change, run:

```powershell
npm test
npm run lint
npm run build
```

