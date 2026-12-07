export interface TaskForm {
  taskId: string
  title: string
  worker: string
  briefUrl: string
  requiredMask: string
  reward: string
  dueDate: string
}

export interface SubmissionForm {
  submissionId: string
  taskId: string
  evidenceUrl: string
  submittedOn: string
}

export interface TaskRecord {
  publisher: string
  taskId: string
  title: string
  worker: string
  briefUrl: string
  requiredMask: number
  required: string[]
  reward: number
  dueDate: string
  state: number
  round: number
}

export interface SubmissionRecord {
  submissionId: string
  taskId: string
  submitter: string
  evidenceUrl: string
  submittedOn: string
  state: number
  decision: number
  presentMask: number
  present: string[]
  missingMask: number
  missing: string[]
  awardBps: number
  consistency: string
  reasoning: string
  round: number
}

export type WriteAction = 'register' | 'submit' | 'assess' | 'withdraw'
export type TransactionPhase =
  | 'idle'
  | 'preparing'
  | 'signing'
  | 'submitted'
  | 'finalized'
  | 'error'

export interface TransactionState {
  phase: TransactionPhase
  action?: WriteAction
  hash?: string
  message?: string
}

export interface Notice {
  tone: 'success' | 'error' | 'info'
  message: string
}
