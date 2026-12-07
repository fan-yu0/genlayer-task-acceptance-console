import type { SubmissionForm, TaskForm } from '../types'

export type TaskErrors = Partial<Record<keyof TaskForm, string>>
export type SubmissionErrors = Partial<Record<keyof SubmissionForm, string>>

function idError(value: string, label: string): string | undefined {
  const id = value.trim()
  if (id.length < 3 || id.length > 64) return `${label} must be 3-64 characters.`
  return undefined
}

function dateError(value: string, label: string): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return `${label} must be YYYY-MM-DD.`
  }
  const [year, month, day] = value.trim().split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return `${label} is not a real date.`
  }
  return undefined
}

function integerError(
  value: string,
  label: string,
  minimum: number,
  maximum: number,
): string | undefined {
  if (!/^\d+$/.test(value.trim())) return `${label} must be a whole number.`
  const number = Number(value)
  if (number < minimum || number > maximum) {
    return `${label} must be ${minimum}-${maximum}.`
  }
  return undefined
}

export function validateTask(form: TaskForm): TaskErrors {
  const errors: TaskErrors = {}
  const taskId = idError(form.taskId, 'Task ID')
  if (taskId) errors.taskId = taskId
  if (form.title.trim().length < 2 || form.title.trim().length > 160) {
    errors.title = 'Title must be 2-160 characters.'
  }
  if (form.worker.trim().length < 2 || form.worker.trim().length > 120) {
    errors.worker = 'Worker must be 2-120 characters.'
  }
  if (!form.briefUrl.trim().startsWith('https://')) {
    errors.briefUrl = 'Use a public HTTPS task brief URL.'
  } else if (form.briefUrl.trim().length > 400) {
    errors.briefUrl = 'Brief URL must be 400 characters or fewer.'
  }
  const mask = integerError(form.requiredMask, 'Required criteria mask', 1, 31)
  if (mask) errors.requiredMask = mask
  if (!/^\d+$/.test(form.reward.trim()) || Number(form.reward) <= 0) {
    errors.reward = 'Reward must be a positive whole number.'
  }
  const due = dateError(form.dueDate, 'Due date')
  if (due) errors.dueDate = due
  return errors
}

export function validateSubmission(form: SubmissionForm): SubmissionErrors {
  const errors: SubmissionErrors = {}
  const submissionId = idError(form.submissionId, 'Submission ID')
  if (submissionId) errors.submissionId = submissionId
  const taskId = idError(form.taskId, 'Task ID')
  if (taskId) errors.taskId = taskId
  if (!form.evidenceUrl.trim().startsWith('https://')) {
    errors.evidenceUrl = 'Use a public HTTPS evidence URL.'
  } else if (form.evidenceUrl.trim().length > 400) {
    errors.evidenceUrl = 'Evidence URL must be 400 characters or fewer.'
  }
  const submitted = dateError(form.submittedOn, 'Submitted date')
  if (submitted) errors.submittedOn = submitted
  return errors
}

export function validateSubmissionId(value: string): string | undefined {
  return idError(value, 'Submission ID')
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0
}
