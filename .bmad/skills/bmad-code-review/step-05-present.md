---
---

# Step 5: Present and Act

## RULES

- When `{plan_file}` is set, always write findings to it before offering action choices.
- Never change a plan's `status`. The build leaves it at `built`; only the user marks a ticket done.
- `{triage_file}` is the source for every finding below: its verdict, evidence, route, options, and rejection reason. Render from it, not from memory.

## INSTRUCTIONS

### 1. Clean review shortcut

If zero findings remain after triage (all rejected or none raised): state that clean review was achieved and all lenses passed. When `{plan_file}` is set, still write the summary line and the `Rejected` appendix, so the run is recorded.

### 2. Write findings to the plan

If `{plan_file}` is set, append a block to its `## Code Review` section, creating that section at the end of the file when it is absent. The block opens with `### {date}` and the summary line from section 3, then the findings below, then the `Rejected` appendix. Write all findings in this order:

1. **`decision-needed`** findings (unchecked):
   `- [ ] [Review][Decision] <Title> -- <Detail> Options: <each option, one line>. Recommended: <option> -- <reason>.`

2. **`patch`** findings (unchecked):
   `- [ ] [Review][Patch] <Title> [<file>:<line>]`

3. **`defer`** findings (checked off, marked deferred):
   `- [x] [Review][Defer] <Title> [<file>:<line>] -- deferred: <pre-existing, or for maybe-false the evidence that would settle it>`

Also append each `defer` finding to `deferred-work.md` under a heading `## Deferred from: code review ({date})`. One bullet per finding with description.

### 3. Present summary

Announce what was written:

> **Code review complete.** <D> `decision-needed`, <P> `patch`, <W> `defer`, <R> rejected.

The `Rejected` appendix is one line per rejected finding: `false` with its refutation, `low` with why it was not worth fixing.

If `plan_file` is set, add: `Findings written to {plan_file}.`
Otherwise add: `Findings are listed above. No plan was provided, so nothing was persisted.`

### 4. Resolve decision-needed findings

If `decision_needed` findings exist, present each one with its detail and the options available. The user must decide -- the correct fix is ambiguous without their input. Walk through each finding and get the user's call. Once resolved, each becomes a `patch`, `defer`, or is rejected.

### 5. Handle `patch` findings

Apply every `patch` finding without per-finding confirmation. Do not modify defer or decision-needed items. After all patches are applied, present a summary of changes made.

**Code review actions complete**

- Decision-needed resolved: <D>
- Patches handled: <P>
- Deferred: <W>
- Rejected: <R>

### 6. Next steps

Present the user with follow-up options:
1. Re-run code review -- address findings and review again.
2. Done -- end the workflow.
