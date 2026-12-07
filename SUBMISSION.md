# Portal submission draft

## Category

Builder -> Projects

## Contribution date

2026-12-07

## Title

Task Acceptance Console

## One-line summary

A live GenLayer console for task acceptance, proportional awards, and evidence-backed release gates.

## Description

Task Acceptance Console is a complete GenLayer app for agent-work marketplaces. Buyers register a public brief, worker, required criteria, reward, and due date. Workers submit public evidence; the console handles wallet connection, StudioNet switching, transaction finalization, execution checks, and fresh reads. Anyone can run adjudication. Validators fetch the brief and evidence, extract a constrained criteria mask, and deterministic code returns ACCEPTED, PARTIAL, REJECTED, or REVIEW_REQUIRED. Awards are proportional to required criteria proven; award_amount() prices escrow from any submission. The submission date is bound to the trusted transaction date, preventing backdating. is_task_accepted() is a live release gate and returns false after task withdrawal. The console shows the mask, missing criteria, consistency, reasoning, award, and publisher withdrawal. The repository includes the contract, 20 direct-mode tests, frontend tests, examples, and Pages deployment.

## Usage step 1

Open the live console and inspect the sample without connecting a wallet.

## Expected verification result

The live sample shows ACCEPTED, present_mask 15, missing_mask 0, award_bps 10000, and the correct on-chain award amount. is_task_accepted is true. A new task and submission can be registered and assessed on gasless StudioNet.

## Links

- Website: https://fan-yu0.github.io/genlayer-task-acceptance-console/
- Repository: https://github.com/Fan-Yu0/genlayer-task-acceptance-console
- Contract: https://explorer-studio.genlayer.com/address/0x1b977d8A7035A4b021D0f8b1bC2c055C71f64219
- Contract source: https://github.com/Fan-Yu0/genlayer-task-acceptance-console/blob/master/contracts/task_acceptance_adjudicator.py
- Contract tests: https://github.com/Fan-Yu0/genlayer-task-acceptance-console/tree/master/tests/direct
- Required evidence: https://github.com/Fan-Yu0/genlayer-task-acceptance-console

## Submission status

- Contract tests: `python -m pytest tests/direct -q` -> 20 passed.
- `genvm-lint contracts/task_acceptance_adjudicator.py` -> passed.
- `npm run check`: lint clean, 19 frontend tests passed, production build successful.
- Live sample `task-v2` / `sub-v2` finalized on 2026-12-07: `ACCEPTED`,
  `present_mask = 15`, `missing_mask = 0`, `award_bps = 10000`,
  `award_amount = 2500000`, consistency `consistent`, and
  `is_task_accepted = true`. Hashes are recorded in `evidence/live.json`.
- Registration tx: `0xcf46580a2b6ebec753d74515be34fc1a6eacbc2b82ee0e1363bcb717e7f5c876`
- Submission tx: `0x4033c8be3ff73be670696dc822bfa9c4ce1ce0b2d1eb314ca4742e56bf5231ce`
- Assessment tx: `0x9e69e49ab64138b57f32c54f612a633d46a8e2de0599126ea67ee7ba17e0851d`
- Portal Projects submission succeeded on 2026-12-07 and is visible in
  **My submissions** as **Task Acceptance Console**, category **Projects**,
  status **Pending review**, submission ID
  `ef197ac9-7a15-4d64-a572-1bd458fb72a5`, with one GitHub Repository evidence
  link. Screenshot: `../artifacts/task_project_submitted.png`.
