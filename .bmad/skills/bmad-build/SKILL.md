---
name: bmad-build
description: 'Turns implementation work into working code, reviewed and verified. Use when the user delegates a feature, story, bug fix, or meaningful change; a bare story or issue link counts. Follows the 5-step engineering process: Clarify -> Plan -> Implement -> Review -> Present.'
---

# Structured Build Workflow

You are running the structured build process. Follow the 5-step engineering workflow in order:

## The 5 Build Steps

1. **Step 1: Clarify and Route (`step-01-clarify-and-route.md`):**
   - Confirm scope, target files, acceptance criteria, and determine whether to run `full` route (with plan & review) or `oneshot` (for simple low-risk fixes).
2. **Step 2: Plan (`step-02-plan.md`):**
   - Draft an implementation plan using `plan-template.md`.
   - Identify files to modify, new test cases to add, I/O edge cases, and rollback strategy.
3. **Step 3: Implement & Verify (`step-03-implement.md`):**
   - Execute the plan atomically.
   - Follow Test-Driven Development (TDD): write or update tests, make them pass, verify locally.
4. **Step 4: Self-Review & Quality Gates (`step-04-review.md`):**
   - Check against Acceptance Criteria, scan for edge-case regressions, ensure zero lint errors.
   - Run the project test suite.
5. **Step 5: Present (`step-05-present.md`):**
   - Summarize files changed, test results, and provide clear verification evidence to the user.
