# P9 Testing Results

**Member:** Ara  
**User story:** US-01b — Correct a rejected entry  
**Priority:** Must  
**Module tested:** `server/src/dates.ts`  
**Module author:** [Bawan Goran]  
**Tested commit:** [cbf5823]

## Results

| Check | Result |
|---|---|
| Baseline before new tests | 71 passed |
| Ara’s new date-validation tests | 8 passed, 0 failed |
| Server test suite | 61 passed, 0 failed |
| Client test suite | 18 passed, 0 failed |
| Total test suite | 79 passed, 0 failed |
| Lint | Passed |
| TypeScript checking | Passed |

## Defects

No defects were found in this test run. No new defect fixes were needed. This does not establish whether the project has other open defects.

## What the tests demonstrate

The date validator accepted the tested valid dates and rejected impossible dates, invalid month values, empty input and an incorrect date format.

The cases cover valid and invalid partitions, calendar boundaries and empty input. They test the date-validation part of US-01b; they do not verify form error messages or database saving.

## Peer review

Awaiting teammate review of the testing pull request.