# P9: Product expiry-date validation

**Member:** Ara  
**User story:** US-01b — Correct a rejected entry  
**Priority:** Must  

**Purpose:** Check that valid expiry dates are accepted and invalid or missing dates are rejected.

Each test calls `isValidISODate` with the input below. `true` means accepted; `false` means rejected.

| Test ID | Story / acceptance criterion | Technique | Input | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|---|
| ARA-01 | US-01b / AC2 — Accept a valid corrected date | Valid partition | `2026-12-15` | `true` | `true` | Pass |
| ARA-02 | US-01b / AC2 — Accept a valid leap-day date | Leap-year boundary | `2028-02-29` | `true` | `true` | Pass |
| ARA-03 | US-01b / AC2 — Reject an invalid leap-day date | Non-leap-year boundary | `2027-02-29` | `false` | `false` | Pass |
| ARA-04 | US-01b / AC2 — Reject a date beyond the month’s end | Month-end boundary | `2026-04-31` | `false` | `false` | Pass |
| ARA-05 | US-01b / AC2 — Reject month zero | Below valid month range | `2026-00-15` | `false` | `false` | Pass |
| ARA-06 | US-01b / AC2 — Reject month thirteen | Above valid month range | `2026-13-15` | `false` | `false` | Pass |
| ARA-07 | US-01b / AC1 — Reject a missing date | Empty-input guideline | Empty string `""` | `false` | `false` | Pass |
| ARA-08 | US-01b / AC2 — Reject an incorrectly formatted date | Invalid format partition | `15/12/2026` | `false` | `false` | Pass |

## Results

All eight date-validation tests passed.

The full test suite passed: 61 server tests and 18 client tests, giving 79 passed and 0 failed. Lint and TypeScript checking also passed.

## Scope

These unit tests check date validation. They do not verify form error messages or database saving.

Returning `false` for an invalid or missing date is the expected behaviour and therefore counts as a passing test.