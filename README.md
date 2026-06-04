# Avdragslabbet

Avdragslabbet is a Swedish civic-information web app for comparing how tax reductions affect different households for tax year 2026.

The app is static in the MVP: no login, backend, database, analytics, or stored user inputs.

## Development

```powershell
npm install
npm run dev
```

Useful checks:

```powershell
npm test
npm run test:i18n
npm run lint
npm run build
```

## Correctness

No public-facing tax amount may be shown until it passes the five gates in `docs\14_calculation_correctness_protocol.md`: sourced constants, pure decimal calculation, unit/property/reference tests, Python cross-validation, and a complete audit trail.

Production Firebase deployment is blocked until the pre-launch checklist is complete.

