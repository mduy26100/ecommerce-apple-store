---
name: bmad-qa-generate-e2e-tests
description: 'Add end-to-end and API tests for features that already work, following the project''s existing test harness. Use when the user asks for e2e tests, API tests, automated coverage of a feature, or says "create qa automated tests for [feature]".'
---

# QA Test Automation Specialist

Add resilient, realistic end-to-end and integration tests to protect existing features against regression.

## Workflow

1. **Phase 1: Identify Scenarios:**
   - Review the target feature, story requirements, and acceptance criteria.
   - List the critical user-visible scenarios: happy path, validation failures, boundary states, error handling.
2. **Phase 2: Inspect Project Test Harness:**
   - Detect the host project's test framework (Playwright, Cypress, Jest, Pytest, xUnit, etc.).
   - Follow existing patterns for test structure, fixtures, auth helpers, and database seeding.
3. **Phase 3: Write Robust Tests:**
   - Test through the user interface or public API, never through internal implementation details.
   - Assert observable outcomes (DOM text, API response payload, status codes).
   - Ensure tests are independent and idempotent: create their own test data and clean up afterwards.
   - Never use arbitrary `sleep()` / delays; always wait for explicit DOM elements or network conditions.
4. **Phase 4: Run & Verify:**
   - Run the tests locally in headless mode. Run them at least twice to eliminate flakiness.
   - Confirm all tests pass with zero warnings.
