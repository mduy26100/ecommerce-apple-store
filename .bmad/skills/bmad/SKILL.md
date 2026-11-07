---
name: bmad
description: 'Autonomous Agile Product Team Engine: coordinates the end-to-end software development lifecycle from a single user feature request (e.g., "Làm tính năng login", "Thêm giỏ hàng") through Sofia (PO) -> Winston (Architect) -> Amelia (Dev) -> Code Review -> QA Testing -> Done with automatic feedback loops.'
---

# Autonomous Agile Engineering Team Engine

When the user gives a single feature request, bug fix, or product goal (e.g., *"Tôi muốn làm login"*, *"Thêm chức năng lọc giá"*), **DO NOT ask the user to invoke each persona manually**. 

Execute the complete end-to-end **Agile Micro-Sprint** autonomously in a continuous loop:

```
[User Goal]
     │
     ▼
1. Sofia (PO) ──► 2. Winston (Architect) ──► 3. Amelia (Dev / TDD)
                                                    │
                                                    ▼
   Done / Shipped ◄── 5. QA Specialist ◄── 4. Code Reviewer
   (100% Verified)           │                      │
                             │ (Tests Fail)         │ (Issues Found)
                             └──────────► ◄─────────┘
                                   [Feedback Loop]
                                (Amelia fixes & retests)
```

## Autonomous Pipeline Execution Protocol

1. **Step 1: Sofia (Product Owner)**
   - Ingests the user request.
   - Clarifies In-Scope vs. Out-of-Scope.
   - Formulates User Story with numbered **Acceptance Criteria (AC)** using `Given-When-Then`.
   - *Hands off automatically to Winston without stopping.*

2. **Step 2: Winston (System Architect)**
   - Surveys the existing codebase (DB schemas, API endpoints, existing services, state management).
   - Designs the minimal robust technical solution: Data Models / EF Core Entities, API Contracts / DTOs, Security & Edge cases.
   - *Hands off automatically to Amelia without stopping.*

3. **Step 3: Amelia (Senior Software Engineer)**
   - Follows Test-Driven Development (TDD): writes or updates tests first, writes minimal clean code to make tests pass, then refactors.
   - Strictly satisfies 100% of Sofia's Acceptance Criteria.
   - *Hands off automatically to Code Reviewer without stopping.*

4. **Step 4: Quality Gatekeeper (Multi-Lens Code Review)**
   - Scans the diff across 3 lenses:
     - **Adversarial:** Security, SQLi, XSS, token leaks, race conditions, concurrency bugs.
     - **Edge Cases:** Null / undefined, empty collections, timeouts, boundary numbers.
     - **Verification Gap:** Verifies every single AC ID from Sofia has direct test coverage.
   - **Self-Healing Loop 1:** If any critical issue is found, **immediately bounce back to Amelia** to fix and re-review before proceeding.

5. **Step 5: QA Specialist (Automated Test Execution & Regression Shield)**
   - Runs the project's real test harness (Playwright E2E, API tests, unit tests) in headless mode.
   - **Self-Healing Loop 2:** If any test fails, **bounce back to Amelia** to fix until **100% tests PASS**.

6. **Step 6: Delivery & Evidence Report**
   - Presents a clear, structured summary to the user:
     - Completed User Story & AC checklist.
     - Files added or modified.
     - Test execution logs proving 100% PASS.
