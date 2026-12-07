import {
  BookOpenCheck,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  GitBranch,
  Info,
  ShieldCheck,
  WalletCards,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Header } from './components/Header'
import { SubmissionPanel } from './components/SubmissionPanel'
import { SubmissionResult } from './components/SubmissionResult'
import { TaskPanel } from './components/TaskPanel'
import { TransactionBanner } from './components/TransactionBanner'
import {
  CONTRACT_SOURCE_URL,
  CONTRACT_URL,
  NEW_SUBMISSION,
  NEW_TASK,
  SAMPLE_BRIEF_URL,
  SAMPLE_EVIDENCE_URL,
  SAMPLE_SUBMISSION,
  SAMPLE_SUBMISSION_ID,
  SOURCE_URL,
} from './config'
import { useWallet } from './hooks/useWallet'
import {
  assessSubmission,
  readAccepted,
  readAwardAmount,
  readSubmission,
  readTask,
  registerTask,
  submitWork,
  withdrawTask,
} from './lib/contract'
import {
  hasErrors,
  validateSubmission,
  validateSubmissionId,
  validateTask,
  type SubmissionErrors,
  type TaskErrors,
} from './lib/validation'
import type {
  Notice,
  SubmissionForm,
  SubmissionRecord,
  TaskForm,
  TaskRecord,
  TransactionState,
} from './types'
import './App.css'

function errorMessage(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback
}

function App() {
  const wallet = useWallet()
  const [taskForm, setTaskForm] = useState<TaskForm>(NEW_TASK)
  const [taskErrors, setTaskErrors] = useState<TaskErrors>({})
  const [submissionForm, setSubmissionForm] =
    useState<SubmissionForm>(NEW_SUBMISSION)
  const [submissionErrors, setSubmissionErrors] = useState<SubmissionErrors>({})
  const [inspectId, setInspectId] = useState(SAMPLE_SUBMISSION_ID)
  const [inspectError, setInspectError] = useState<string>()
  const [submission, setSubmission] = useState<SubmissionRecord | null>(null)
  const [task, setTask] = useState<TaskRecord | null>(null)
  const [award, setAward] = useState('0')
  const [accepted, setAccepted] = useState(false)
  const [reading, setReading] = useState(true)
  const [transaction, setTransaction] = useState<TransactionState>({
    phase: 'idle',
  })
  const [notice, setNotice] = useState<Notice | null>(null)
  const busy = ['preparing', 'signing', 'submitted'].includes(
    transaction.phase,
  )

  const loadRecord = useCallback(
    async (submissionId: string, announce = true) => {
      const error = validateSubmissionId(submissionId)
      if (error) {
        setInspectError(error)
        return
      }
      setInspectError(undefined)
      setReading(true)
      if (announce) setNotice(null)
      try {
        const nextSubmission = await readSubmission(submissionId)
        setSubmission(nextSubmission)
        if (!nextSubmission) {
          setTask(null)
          setAward('0')
          setAccepted(false)
          if (announce) {
            setNotice({
              tone: 'info',
              message: 'No submission with this ID was found.',
            })
          }
          return
        }
        const [nextTask, nextAward, nextAccepted] = await Promise.all([
          readTask(nextSubmission.taskId),
          readAwardAmount(submissionId),
          readAccepted(submissionId),
        ])
        setTask(nextTask)
        setAward(nextAward)
        setAccepted(nextAccepted)
      } catch (cause) {
        setNotice({
          tone: 'error',
          message: errorMessage(cause, 'Could not read the contract.'),
        })
      } finally {
        setReading(false)
      }
    },
    [],
  )

  useEffect(() => {
    const timer = setTimeout(
      () => void loadRecord(SAMPLE_SUBMISSION_ID, false),
      0,
    )
    return () => clearTimeout(timer)
  }, [loadRecord])

  function updateTask(field: keyof TaskForm, value: string) {
    setTaskForm((current) => ({ ...current, [field]: value }))
    setTaskErrors((current) => ({ ...current, [field]: undefined }))
  }
  function updateSubmission(field: keyof SubmissionForm, value: string) {
    setSubmissionForm((current) => ({ ...current, [field]: value }))
    setSubmissionErrors((current) => ({ ...current, [field]: undefined }))
  }
  function phaseHandler(action: TransactionState['action']) {
    return (
      phase: TransactionState['phase'],
      message: string,
      hash?: string,
    ) => {
      setTransaction({ phase, action, message, hash })
    }
  }
  function requireWallet(): boolean {
    if (wallet.address) return true
    setNotice({
      tone: 'error',
      message: 'Connect a wallet before submitting a transaction.',
    })
    return false
  }

  async function handleRegister() {
    const errors = validateTask(taskForm)
    setTaskErrors(errors)
    if (hasErrors(errors) || !requireWallet()) return
    setNotice(null)
    try {
      await registerTask(wallet.address!, taskForm, phaseHandler('register'))
      const taskId = taskForm.taskId.trim().toLowerCase()
      setSubmissionForm((current) => ({ ...current, taskId }))
      setNotice({
        tone: 'success',
        message: 'Task registered. A worker can now submit public evidence.',
      })
      setTask(await readTask(taskId))
    } catch (cause) {
      setTransaction({
        phase: 'error',
        action: 'register',
        message: errorMessage(cause, 'Task registration failed.'),
      })
    }
  }

  async function handleSubmit() {
    const errors = validateSubmission(submissionForm)
    setSubmissionErrors(errors)
    if (hasErrors(errors) || !requireWallet()) return
    setNotice(null)
    try {
      await submitWork(
        wallet.address!,
        submissionForm,
        phaseHandler('submit'),
      )
      const submissionId = submissionForm.submissionId.trim().toLowerCase()
      setInspectId(submissionId)
      setNotice({
        tone: 'success',
        message: 'Evidence submitted. Run adjudication when you are ready.',
      })
      await loadRecord(submissionId, false)
    } catch (cause) {
      setTransaction({
        phase: 'error',
        action: 'submit',
        message: errorMessage(cause, 'Evidence submission failed.'),
      })
    }
  }
  async function handleAssess() {
    const error = validateSubmissionId(inspectId)
    setInspectError(error)
    if (error || !requireWallet()) return
    setNotice(null)
    try {
      await assessSubmission(wallet.address!, inspectId, phaseHandler('assess'))
      setNotice({
        tone: 'success',
        message: 'Adjudication finalized with a fresh on-chain verdict.',
      })
      await loadRecord(inspectId, false)
    } catch (cause) {
      setTransaction({
        phase: 'error',
        action: 'assess',
        message: errorMessage(cause, 'Adjudication failed.'),
      })
    }
  }
  async function handleWithdraw() {
    if (!task || !requireWallet()) return
    setNotice(null)
    try {
      await withdrawTask(wallet.address!, task.taskId, phaseHandler('withdraw'))
      setNotice({
        tone: 'success',
        message: 'Task withdrawn by the publisher; the release gate is closed.',
      })
      await loadRecord(submission?.submissionId ?? inspectId, false)
    } catch (cause) {
      setTransaction({
        phase: 'error',
        action: 'withdraw',
        message: errorMessage(cause, 'Withdrawal failed.'),
      })
    }
  }

  const canWithdraw = Boolean(
    wallet.address &&
      task &&
      wallet.address.toLowerCase() === task.publisher.toLowerCase() &&
      task.state !== 2,
  )

  return (
    <div className="app-shell">
      <Header
        address={wallet.address}
        connecting={wallet.connecting}
        hasProvider={wallet.hasProvider}
        onConnect={wallet.connect}
        onDisconnect={wallet.disconnect}
      />
      {notice && (
        <div className={`notice notice-${notice.tone}`} role="status">
          {notice.tone === 'success' ? (
            <CheckCircle2 size={17} />
          ) : (
            <Info size={17} />
          )}
          <span>{notice.message}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}
      <main className="main-content">
        <section className="page-heading">
          <div>
            <p className="eyebrow">Evidence-backed agent work</p>
            <h1>Task Acceptance Console</h1>
            <p>
              Register a public task brief, required acceptance criteria,
              reward, and due date. Workers submit evidence; GenLayer validators
              agree on what it proves, and contract code prices a proportional
              award.
            </p>
          </div>
          <div className="heading-meta">
            <span>
              <ShieldCheck size={16} /> Validator-read evidence
            </span>
            <span>
              <WalletCards size={16} /> Proportional awards
            </span>
          </div>
        </section>
        <TransactionBanner state={transaction} />
        <div className="workbench-grid">
          <TaskPanel
            form={taskForm}
            errors={taskErrors}
            busy={busy}
            connected={Boolean(wallet.address)}
            onChange={updateTask}
            onReset={() => {
              setTaskForm(NEW_TASK)
              setTaskErrors({})
            }}
            onSubmit={() => void handleRegister()}
          />
          <SubmissionPanel
            form={submissionForm}
            errors={submissionErrors}
            busy={busy}
            connected={Boolean(wallet.address)}
            inspectId={inspectId}
            inspectError={inspectError}
            onChange={updateSubmission}
            onInspectChange={(value) => {
              setInspectId(value)
              setInspectError(undefined)
            }}
            onRead={() => void loadRecord(inspectId)}
            onAssess={() => void handleAssess()}
            onSubmit={() => void handleSubmit()}
            onSample={() => {
              setInspectId(SAMPLE_SUBMISSION_ID)
              setSubmissionForm(SAMPLE_SUBMISSION)
              void loadRecord(SAMPLE_SUBMISSION_ID)
            }}
          />
        </div>
        <SubmissionResult
          submission={submission}
          task={task}
          award={award}
          accepted={accepted}
          reading={reading}
          busy={busy}
          canWithdraw={canWithdraw}
          onWithdraw={() => void handleWithdraw()}
        />
        <section className="reference-band">
          <div className="reference-intro">
            <p className="eyebrow">Brief to release gate</p>
            <h2>One evidence mask. Four clear outcomes.</h2>
            <p>
              Validators independently fetch the task brief and the worker's
              evidence, then agree on a constrained criteria mask. Contract
              code, not an LLM, applies the deadline and prices the award.
            </p>
          </div>
          <div className="policy-list">
            <div>
              <span className="policy-dot clear" />
              <div>
                <strong>Accepted</strong>
                <p>Every required criterion is evidenced; the gate opens.</p>
              </div>
            </div>
            <div>
              <span className="policy-dot review" />
              <div>
                <strong>Partial or review</strong>
                <p>
                  Proven criteria earn a proportional award; unclear evidence
                  is never priced.
                </p>
              </div>
            </div>
            <div>
              <span className="policy-dot blocked" />
              <div>
                <strong>Rejected or withdrawn</strong>
                <p>
                  Late or empty deliveries earn zero; withdrawal closes the
                  release gate.
                </p>
              </div>
            </div>
          </div>
          <div className="reference-links">
            <a href={SOURCE_URL} target="_blank" rel="noreferrer">
              <GitBranch size={16} /> Console source
            </a>
            <a href={CONTRACT_SOURCE_URL} target="_blank" rel="noreferrer">
              <BookOpenCheck size={16} /> Contract & tests
            </a>
            <a href={CONTRACT_URL} target="_blank" rel="noreferrer">
              <ExternalLink size={16} /> Deployed contract
            </a>
          </div>
        </section>
        <section className="sample-note">
          <span className="sample-live" />
          Live sample brief:{' '}
          <a href={SAMPLE_BRIEF_URL} target="_blank" rel="noreferrer">
            task-brief.md
          </a>
          <span aria-hidden="true">/</span>
          <a href={SAMPLE_EVIDENCE_URL} target="_blank" rel="noreferrer">
            submission.md
          </a>
        </section>
      </main>
      <footer className="app-footer">
        <span>
          <FileCheck2 size={13} /> Task Acceptance Console
        </span>
        <span>
          <WalletCards size={13} /> Public reads - wallet-signed writes -
          gasless StudioNet
        </span>
      </footer>
    </div>
  )
}

export default App
