import { describe, expect, it } from 'vitest'
import { NEW_SUBMISSION, NEW_TASK } from '../config'
import {
  hasErrors,
  validateSubmission,
  validateSubmissionId,
  validateTask,
} from './validation'

describe('task acceptance form validation', () => {
  it('accepts contract-compatible task inputs', () => {
    expect(validateTask(NEW_TASK)).toEqual({})
  })

  it('enforces ID, text, URL, mask, reward, and calendar constraints', () => {
    const errors = validateTask({
      taskId: 'x',
      title: '',
      worker: '',
      briefUrl: 'http://example.com/brief',
      requiredMask: '0',
      reward: '0',
      dueDate: '2026-02-30',
    })
    expect(Object.keys(errors)).toEqual([
      'taskId',
      'title',
      'worker',
      'briefUrl',
      'requiredMask',
      'reward',
      'dueDate',
    ])
    expect(errors.dueDate).toBe('Due date is not a real date.')
  })

  it('accepts a complete evidence submission', () => {
    expect(hasErrors(validateSubmission(NEW_SUBMISSION))).toBe(false)
  })

  it('rejects incomplete evidence and non-calendar dates', () => {
    const errors = validateSubmission({
      submissionId: '',
      taskId: '',
      evidenceUrl: 'http://example.com/evidence',
      submittedOn: '2026-13-01',
    })
    expect(errors).toMatchObject({
      submissionId: 'Submission ID must be 3-64 characters.',
      taskId: 'Task ID must be 3-64 characters.',
      evidenceUrl: 'Use a public HTTPS evidence URL.',
      submittedOn: 'Submitted date is not a real date.',
    })
  })

  it('validates the public read ID separately', () => {
    expect(validateSubmissionId('sub-v2')).toBeUndefined()
    expect(validateSubmissionId('x')).toBeDefined()
  })
})
