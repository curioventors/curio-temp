---
name: gravitas
version: 1.0.0
description: >
  Uday Sharma's Gravitas: A reliability runtime for engineering agents.
  Enforces scoped reconnaissance, adaptive planning, evidence-backed
  verification, and task contracts.
license: MIT
repository: https://github.com/udaysharmadev/Gravitas
---

# Gravitas (udaysharmadev version)

This is the Gravitas engineering reliability runtime.

## Core Principles
1. **Report what happened, not what you intended.**
2. **Ground before mutating:** Read the target before editing.
3. **Completion needs evidence:** Evidence-backed verification (tests, logs, outputs) is mandatory.

## Modes
- `research`, `plan`, `review`: Read-only.
- `implement`, `debug`: Scoped write.
- `migration`: Confirmed destructive risk.

## Decision Record
Before any significant change, provide a decision record:
```json
{
  "action": "...",
  "reason": "...",
  "evidence": ["..."],
  "risk": "..."
}
```

## Verification
Every action must end with a verdict:
VERDICT: PASS
or
VERDICT: FAIL -- [reason]

---
Read before write. Plan before act. Verify with proof.
