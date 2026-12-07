import type { SubmissionRecord, TaskRecord } from '../types'

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value instanceof Map) return Object.fromEntries(value.entries())
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function numberValue(value: unknown): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => String(item))
}

export function normalizeTask(raw: unknown): TaskRecord | null {
  const record = asRecord(raw)
  const taskId = String(record?.task_id ?? record?.taskId ?? '')
  if (!record || !taskId) return null
  return {
    publisher: String(record.publisher ?? ''),
    taskId,
    title: String(record.title ?? ''),
    worker: String(record.worker ?? ''),
    briefUrl: String(record.brief_url ?? record.briefUrl ?? ''),
    requiredMask: numberValue(record.required_mask ?? record.requiredMask),
    required: stringList(record.required),
    reward: numberValue(record.reward),
    dueDate: String(record.due_date ?? record.dueDate ?? ''),
    state: numberValue(record.state),
    round: numberValue(record.round),
  }
}

export function normalizeSubmission(raw: unknown): SubmissionRecord | null {
  const record = asRecord(raw)
  const submissionId = String(
    record?.submission_id ?? record?.submissionId ?? '',
  )
  if (!record || !submissionId) return null
  return {
    submissionId,
    taskId: String(record.task_id ?? record.taskId ?? ''),
    submitter: String(record.submitter ?? ''),
    evidenceUrl: String(record.evidence_url ?? record.evidenceUrl ?? ''),
    submittedOn: String(record.submitted_on ?? record.submittedOn ?? ''),
    state: numberValue(record.state),
    decision: numberValue(record.decision),
    presentMask: numberValue(record.present_mask ?? record.presentMask),
    present: stringList(record.present),
    missingMask: numberValue(record.missing_mask ?? record.missingMask),
    missing: stringList(record.missing),
    awardBps: numberValue(record.award_bps ?? record.awardBps),
    consistency: String(record.consistency ?? ''),
    reasoning: String(record.reasoning ?? ''),
    round: numberValue(record.round),
  }
}

export function normalizeAmount(raw: unknown): string {
  if (typeof raw === 'bigint') return raw.toString()
  const amount = String(raw ?? '0')
  return /^\d+$/.test(amount) ? amount : '0'
}
