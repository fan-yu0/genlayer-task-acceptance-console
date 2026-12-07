import { describe, expect, it } from 'vitest'
import {
  normalizeAmount,
  normalizeSubmission,
  normalizeTask,
} from './normalize'

const task = {
  publisher: '0x1234',
  task_id: 'task-v2',
  title: 'Task acceptance console',
  worker: 'Acme Worker',
  brief_url: 'https://example.com/brief.md',
  required_mask: 15,
  required: ['implementation', 'tests', 'docs', 'demo'],
  reward: 2500000,
  due_date: '2026-12-31',
  state: 1,
  round: 2,
}

const submission = {
  submission_id: 'sub-v2',
  task_id: 'task-v2',
  submitter: '0xabcd',
  evidence_url: 'https://example.com/submission.md',
  submitted_on: '2026-12-07',
  state: 1,
  decision: 1,
  present_mask: 15,
  present: ['implementation', 'tests', 'docs', 'demo'],
  missing_mask: 0,
  missing: [],
  award_bps: 10000,
  consistency: 'consistent',
  reasoning: 'all required acceptance criteria evidenced',
  round: 2,
}

describe('contract response normalization', () => {
  it('reads live snake_case task and submission responses', () => {
    expect(normalizeTask(task)).toMatchObject({
      taskId: 'task-v2',
      requiredMask: 15,
      reward: 2500000,
    })
    expect(normalizeSubmission(submission)).toMatchObject({
      submissionId: 'sub-v2',
      presentMask: 15,
      awardBps: 10000,
      consistency: 'consistent',
    })
  })

  it('reads Map responses and preserves criteria lists', () => {
    expect(
      normalizeTask(
        new Map<string, unknown>([
          ['task_id', 'task-map'],
          ['required', ['implementation', 'tests']],
          ['required_mask', 3],
        ]),
      ),
    ).toMatchObject({
      taskId: 'task-map',
      required: ['implementation', 'tests'],
    })
    expect(
      normalizeSubmission(
        new Map<string, unknown>([
          ['submission_id', 'sub-map'],
          ['present', ['docs']],
          ['missing', ['demo']],
        ]),
      ),
    ).toMatchObject({
      submissionId: 'sub-map',
      present: ['docs'],
      missing: ['demo'],
    })
  })

  it('rejects missing and malformed records', () => {
    expect(normalizeTask({})).toBeNull()
    expect(normalizeSubmission(null)).toBeNull()
    expect(normalizeTask('not a record')).toBeNull()
  })

  it('preserves large award values', () => {
    expect(normalizeAmount(900719925474099312345n)).toBe(
      '900719925474099312345',
    )
    expect(normalizeAmount('2500000')).toBe('2500000')
    expect(normalizeAmount(undefined)).toBe('0')
  })
})
