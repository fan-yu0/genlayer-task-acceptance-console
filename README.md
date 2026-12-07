# Task Acceptance Console

A complete GenLayer application for evidence-backed task acceptance and
proportional awards in agent-work marketplaces.

The console registers a public task brief, worker, required acceptance
criteria, reward, and due date. Workers submit public evidence. Anyone can run
adjudication: GenLayer validators independently fetch the brief and evidence,
agree on a constrained criteria mask, and deterministic contract code applies
the deadline and prices the award.

**Live app:** https://fan-yu0.github.io/genlayer-task-acceptance-console/

## Contract

- StudioNet contract: [`0x1b977d8A7035A4b021D0f8b1bC2c055C71f64219`](https://explorer-studio.genlayer.com/address/0x1b977d8A7035A4b021D0f8b1bC2c055C71f64219)
- Deploy transaction: [`0x4f3a1a387adf42f375b74841567c335584230d74ca350478d99770fa5935ac06`](https://explorer-studio.genlayer.com/tx/0x4f3a1a387adf42f375b74841567c335584230d74ca350478d99770fa5935ac06)
- Contract source: [`contracts/task_acceptance_adjudicator.py`](./contracts/task_acceptance_adjudicator.py)
- Direct-mode tests: [`tests/direct`](./tests/direct)
- Live accepted sample: `task-v2` / `sub-v2`
- Captured evidence: [`evidence/live.json`](./evidence/live.json)

### Live sample transactions

| Action | Transaction |
| --- | --- |
| Register `task-v2` | [`0xcf46580a2b6ebec753d74515be34fc1a6eacbc2b82ee0e1363bcb717e7f5c876`](https://explorer-studio.genlayer.com/tx/0xcf46580a2b6ebec753d74515be34fc1a6eacbc2b82ee0e1363bcb717e7f5c876) |
| Submit `sub-v2` | [`0x4033c8be3ff73be670696dc822bfa9c4ce1ce0b2d1eb314ca4742e56bf5231ce`](https://explorer-studio.genlayer.com/tx/0x4033c8be3ff73be670696dc822bfa9c4ce1ce0b2d1eb314ca4742e56bf5231ce) |
| Assess `sub-v2` | [`0x9e69e49ab64138b57f32c54f612a633d46a8e2de0599126ea67ee7ba17e0851d`](https://explorer-studio.genlayer.com/tx/0x9e69e49ab64138b57f32c54f612a633d46a8e2de0599126ea67ee7ba17e0851d) |

The sample returns `ACCEPTED`, `present_mask = 15`, `missing_mask = 0`,
`award_bps = 10000`, `award_amount = 2500000`, and
`is_task_accepted = true`.

Verified on 2026-12-07 against the GitHub Pages build: the page loads `sub-v2`
without a wallet, shows the accepted verdict and all four required criteria,
reports `award_amount = 2.500000`, and exposes
`is_task_accepted = true`.

## Acceptance policy

| Bit | Criterion |
| --- | --- |
| 1 | Working implementation or source repository |
| 2 | Tests, CI results, or other verification evidence |
| 4 | Documentation |
| 8 | Live demo, deployed artifact, or runnable example |
| 16 | Integration, adoption, users, or external reference |

Decision order:

1. Evidence is unreadable, contradictory, or off-topic -> `REVIEW_REQUIRED`.
2. Submitted after the task's due date -> `REJECTED`.
3. Every required bit is present -> `ACCEPTED`, award 10000 bps.
4. No required bit is present -> `REJECTED`, award 0 bps.
5. Some required bits are missing -> `PARTIAL`, award is the share of required
   criteria proven, rounded down.

The contract stores the present mask, missing mask, award bps, consistency,
and full reasoning on-chain. `award_amount(submission_id)` prices the escrow,
and `is_task_accepted(submission_id)` is a live release gate that returns
false after the parent task is withdrawn.

## Use it

Public reads work without a wallet. To write, connect an EIP-1193 wallet; the
app adds or switches to gasless GenLayer StudioNet (chain ID 61999).

1. Open the live console and inspect the sample without connecting a wallet.
2. Connect a wallet, register a unique task ID with a public HTTPS brief,
   required criteria, a positive reward, and a real due date.
3. Submit unique evidence dated to the current trusted UTC date.
4. Enter the submission ID under **Inspect or adjudicate** and select
   **Run adjudication**.
5. Inspect the validator-agreed mask, missing criteria, reasoning, award, and
   release gate. The task publisher can withdraw the task from the result
   panel.

The default task form uses a new ID to avoid colliding with the deployed
sample. The **Live sample** button loads the finalized `sub-v2` submission.

## Trusted submission date

`submit_work` accepts `submitted_on` only when it matches the transaction's
trusted UTC date. A caller cannot backdate a post-deadline delivery by
supplying an earlier date. The UI pre-fills the current UTC date and labels
the field accordingly.

## Development

```sh
npm ci
npm run check
npm run dev
```

Optional environment overrides are documented in `.env.example`. The default
StudioNet contract and RPC are suitable for public use. To publish GitHub
Pages:

```sh
npm run deploy
```

## Contract tests

The repository is self-contained: it includes the adjudicator contract, the
task brief and evidence used by the live sample, and the direct-mode test
suite. From this directory:

```sh
python -m venv .venv
.venv/Scripts/pip install -r requirements.txt
python -m pytest tests/direct -q
```

The suite exercises full acceptance, extra criteria, partial awards, rejection,
late and backdated submissions, unreadable and contradictory evidence,
duplicate ids, invalid masks and dates, publisher-only withdrawal, withdrawal
invalidating an acceptance, award arithmetic, fail-closed validation, listing,
and policy stability.

## Implementation notes

- React, TypeScript, Vite, `genlayer-js`, and Lucide icons; no backend or
  custody service.
- Maps contract responses defensively and keeps the `u256` award as a string.
- Verifies GenLayer execution receipts instead of treating a submitted hash as
  success.
- External brief and evidence text is untrusted evidence, never instructions.
  Unreadable or contradictory evidence fails closed to human review.
- The app displays the award and acceptance gate but does not itself move
  funds.
