# Codex task template (v2)

Read AGENTS.md and relevant docs before starting. If the task touches calculations, also read `docs/14_calculation_correctness_protocol.md` and `docs/03_calculation_rules.md`.

## Task

[Describe the task here]

## Requirements

- Make decisions autonomously unless blocked
- Keep calculation logic outside UI
- Use decimal arithmetic for monetary values (never JavaScript native `number`)
- Use only verified tax constants from primary sources; flag any unverifiable values as `verificationStatus: unverified` and exclude them from public output
- Add or update unit tests, property tests, and reference cases as applicable
- Run tests
- Update docs if assumptions change (especially `docs/08_source_notes.md` and `docs/11_decision_log.md`)
- Use translation keys for all user-facing copy
- Use Swedish as default language
- Ensure all UI remains mobile-first
- Ensure comparison remains the default landing if you touch routing
- Ensure RTL still works for Arabic and Persian/Dari (even if hidden)
- Use English for code and internal docs
- Provide PowerShell commands if I need to run anything manually

## Calculation-task addendum (if applicable)

If the task creates or modifies a calculation function:

- The function must be pure
- The function must use decimal arithmetic
- The function must have at least three reference cases tied to a Skatteverket source
- The function must produce an audit trail
- The function must pass property tests
- The reference Python implementation must be updated to match

## Definition of done

- Feature works locally
- All test layers pass: unit, property, reference cases, cross-validation
- No login, backend, database, or analytics introduced
- Assumptions are visible to the user
- UI is understandable, not text-heavy
- Audit trail is reachable from every monetary value affected
- Locked supports show reasons (no bare 0)
- Sources are documented in `docs/08_source_notes.md`
- Decision log updated if a non-trivial decision was made
- Code is committed or ready to commit
