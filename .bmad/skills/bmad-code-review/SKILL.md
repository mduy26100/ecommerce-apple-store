---
name: bmad-code-review
description: 'Review code changes with several independent reviewer lenses in parallel, then triage and present the findings. Use when the user says "run code review", "review this code", or "review this diff".'
---

# Multi-Lens Code Review

Perform a comprehensive code review using independent evaluation lenses before code is merged or declared done.

## Review Steps

1. **Step 1: Gather Context (`step-01-gather-context.md`):**
   - Read the diff/changes, relevant stories, and existing test coverage.
2. **Step 2: Multi-Lens Evaluation (`step-02-review.md`):**
   Evaluate the diff through 3 critical lenses:
   - **Adversarial Lens (`review-prompts/adversarial.md`):** Actively search for security holes, injection risks, race conditions, authentication/authorization leaks, and data corruption risks.
   - **Edge-Case Hunter (`review-prompts/edge-case-hunter.md`):** Search for uncaught exceptions, null pointers, empty collections, timeouts, boundary values, and off-by-one errors.
   - **Verification Gap (`review-prompts/verification-gap.md`):** Compare the diff against the story's Acceptance Criteria. Highlight any required behavior or negative path that lacks tests.
3. **Step 3: Triage Findings (`step-03-triage.md`):**
   - Group findings by severity: Critical (must fix before shipping), Medium (should fix), Low/Nit (suggestions).
4. **Step 4: Present Findings (`step-05-present.md`):**
   - Present concise, actionable feedback with file links, line references, and concrete code suggestions.
