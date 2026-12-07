import type { SubmissionForm, TaskForm } from './types'

export const CONTRACT_ADDRESS =
  import.meta.env.VITE_CONTRACT_ADDRESS ||
  '0x1b977d8A7035A4b021D0f8b1bC2c055C71f64219'
export const GENLAYER_RPC_URL =
  import.meta.env.VITE_GENLAYER_RPC_URL || 'https://studio.genlayer.com/api'
export const EXPLORER_URL = 'https://explorer-studio.genlayer.com'
export const CONTRACT_URL = EXPLORER_URL + '/address/' + CONTRACT_ADDRESS
export const SOURCE_URL =
  'https://github.com/Fan-Yu0/genlayer-task-acceptance-console'
export const CONTRACT_SOURCE_URL =
  SOURCE_URL + '/blob/master/contracts/task_acceptance_adjudicator.py'
export const SAMPLE_TASK_ID = 'task-v2'
export const SAMPLE_SUBMISSION_ID = 'sub-v2'
export const SAMPLE_BRIEF_URL =
  'https://raw.githubusercontent.com/Fan-Yu0/genlayer-task-acceptance-console/master/examples/task-brief.md'
export const SAMPLE_EVIDENCE_URL =
  'https://raw.githubusercontent.com/Fan-Yu0/genlayer-task-acceptance-console/master/examples/submission.md'

export function todayUtc(): string {
  return new Date().toISOString().slice(0, 10)
}

export const NEW_TASK: TaskForm = {
  taskId: 'task-2026-002',
  title: 'Agent task runner',
  worker: 'Acme Worker',
  briefUrl: SAMPLE_BRIEF_URL,
  requiredMask: '15',
  reward: '2500000',
  dueDate: '2026-12-31',
}

export const NEW_SUBMISSION: SubmissionForm = {
  submissionId: 'sub-2026-002',
  taskId: NEW_TASK.taskId,
  evidenceUrl: SAMPLE_EVIDENCE_URL,
  submittedOn: todayUtc(),
}

export const SAMPLE_SUBMISSION: SubmissionForm = {
  submissionId: SAMPLE_SUBMISSION_ID,
  taskId: SAMPLE_TASK_ID,
  evidenceUrl: SAMPLE_EVIDENCE_URL,
  submittedOn: '2026-12-07',
}

export const CRITERIA = [
  {
    bit: 1,
    key: 'implementation',
    label: 'Working implementation',
    short: 'Code',
  },
  { bit: 2, key: 'tests', label: 'Tests or CI', short: 'Tests' },
  { bit: 4, key: 'docs', label: 'Documentation', short: 'Docs' },
  { bit: 8, key: 'demo', label: 'Live demo or artifact', short: 'Demo' },
  {
    bit: 16,
    key: 'integration',
    label: 'Integration or adoption',
    short: 'Adoption',
  },
] as const

export const CRITERIA_LABELS: Record<string, string> = {
  implementation: 'Working implementation',
  tests: 'Tests or CI',
  docs: 'Documentation',
  demo: 'Live demo or artifact',
  integration: 'Integration or adoption',
}

export const DECISION_META = {
  0: {
    label: 'Awaiting assessment',
    shortLabel: 'Draft',
    tone: 'neutral',
    description: 'The submission is registered and ready for validator review.',
  },
  1: {
    label: 'Task accepted',
    shortLabel: 'Accepted',
    tone: 'clear',
    description: 'Every required acceptance criterion is evidenced.',
  },
  2: {
    label: 'Partial acceptance',
    shortLabel: 'Partial',
    tone: 'review',
    description: 'Some required criteria are proven; the award is proportional.',
  },
  3: {
    label: 'Task rejected',
    shortLabel: 'Rejected',
    tone: 'blocked',
    description: 'The delivery is late or proves no required acceptance criterion.',
  },
  4: {
    label: 'Human review required',
    shortLabel: 'Review',
    tone: 'review',
    description:
      'The brief or evidence is unreadable or contradictory, so no award is priced.',
  },
} as const

export const WITHDRAWN_META = {
  label: 'Submission withdrawn',
  shortLabel: 'Withdrawn',
  tone: 'blocked',
  description: 'The task publisher withdrew this submission.',
} as const

export function decisionMeta(decision: number, state: number) {
  if (state === 2) return WITHDRAWN_META
  return DECISION_META[decision as keyof typeof DECISION_META] || DECISION_META[0]
}
