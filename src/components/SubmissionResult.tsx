import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  CircleAlert,
  CircleSlash,
  FileSearch,
  LoaderCircle,
  RotateCcw,
  ShieldQuestion,
  XCircle,
} from 'lucide-react'
import { CONTRACT_SOURCE_URL, CRITERIA, decisionMeta } from '../config'
import type { SubmissionRecord, TaskRecord } from '../types'

interface SubmissionResultProps {
  submission: SubmissionRecord | null
  task: TaskRecord | null
  award: string
  accepted: boolean
  reading: boolean
  busy: boolean
  canWithdraw: boolean
  onWithdraw: () => void
}

function formatMicros(value: string): string {
  const digits = value.padStart(7, '0')
  return `${digits.slice(0, -6) || '0'}.${digits.slice(-6)}`
}

function criteriaState(
  key: string,
  submission: SubmissionRecord,
  task: TaskRecord | null,
) {
  const present = submission.present.includes(key)
  const required = task?.required.includes(key) ?? submission.missing.includes(key)
  if (present && required) return { label: 'Proven', tone: 'ok' }
  if (present) return { label: 'Extra', tone: 'ok' }
  if (required) return { label: 'Missing', tone: 'warn' }
  return { label: 'Not required', tone: 'muted' }
}

export function SubmissionResult({
  submission,
  task,
  award,
  accepted,
  reading,
  busy,
  canWithdraw,
  onWithdraw,
}: SubmissionResultProps) {
  if (reading) {
    return (
      <section className="result-panel loading-state">
        <LoaderCircle className="spin" size={23} /> Reading the live
        submission and task...
      </section>
    )
  }
  if (!submission) {
    return (
      <section className="result-panel empty-state">
        <span className="empty-icon">
          <FileSearch size={24} />
        </span>
        <div>
          <h2>No on-chain submission loaded</h2>
          <p>
            Load the live sample or enter a submission ID. Public reads never
            require a wallet.
          </p>
        </div>
      </section>
    )
  }

  const taskWithdrawn = task?.state === 2
  const submissionWithdrawn = submission.state === 2
  const meta = decisionMeta(submission.decision, submission.state)
  const title = taskWithdrawn
    ? 'Task withdrawn'
    : submissionWithdrawn
      ? 'Submission withdrawn'
      : meta.label
  const Icon = taskWithdrawn || submissionWithdrawn
    ? CircleSlash
    : submission.decision === 1
      ? CheckCircle2
      : submission.decision === 2
        ? BadgeCheck
        : submission.decision === 3
          ? XCircle
          : submission.decision === 4
            ? ShieldQuestion
            : CircleAlert
  const tone = taskWithdrawn || submissionWithdrawn ? 'blocked' : meta.tone

  return (
    <section className={`result-panel decision-${tone}`}>
      <div className="decision-hero">
        <span className="decision-icon">
          <Icon size={27} />
        </span>
        <div className="decision-copy">
          <p className="eyebrow">Validator-backed acceptance verdict</p>
          <h2>{title}</h2>
          <p>
            {submission.reasoning ||
              (taskWithdrawn
                ? 'The publisher withdrew the parent task, so the release gate is closed.'
                : meta.description)}
          </p>
        </div>
        <div className="decision-release">
          <span>Acceptance gate</span>
          <strong>{accepted ? 'Open' : 'Closed'}</strong>
          <code>{submission.submissionId}</code>
        </div>
      </div>

      <div className="metric-strip">
        <div>
          <span>Task</span>
          <strong className="metric-small">{task?.title || submission.taskId}</strong>
          <small>{submission.taskId}</small>
        </div>
        <div>
          <span>Submitted</span>
          <strong className="metric-small">{submission.submittedOn}</strong>
          <small>trusted UTC date</small>
        </div>
        <div>
          <span>Present</span>
          <strong>{submission.presentMask}</strong>
          <small>{submission.present.length} criteria proven</small>
        </div>
        <div>
          <span>Award</span>
          <strong>{submission.awardBps.toLocaleString()}</strong>
          <small>basis points</small>
        </div>
        <div>
          <span>Award amount</span>
          <strong className="metric-small">{formatMicros(award)}</strong>
          <small>{award} base units</small>
        </div>
        <div>
          <span>Round</span>
          <strong>{submission.round}</strong>
          <small>{submission.state === 1 ? 'Assessed' : submission.state === 2 ? 'Withdrawn' : 'Draft'}</small>
        </div>
      </div>

      <div className="result-grid">
        <section className="result-section">
          <div className="section-title-row">
            <h3>Criteria proven by validators</h3>
            <span>{task?.worker || 'Worker unavailable'}</span>
          </div>
          <dl className="evidence-list">
            {CRITERIA.map((criterion) => {
              const state = criteriaState(criterion.key, submission, task)
              return (
                <div key={criterion.key}>
                  <dt>
                    {criterion.label} <code>{criterion.bit}</code>
                  </dt>
                  <dd className={state.tone}>
                    {state.tone === 'ok' && <Check size={12} />}
                    {state.label}
                  </dd>
                </div>
              )
            })}
          </dl>
          <div className="finding-list" aria-label="Present criteria">
            {submission.present.length > 0 ? (
              submission.present.map((criterion) => (
                <code key={criterion}>{criterion}</code>
              ))
            ) : (
              <code>no criteria present</code>
            )}
          </div>
          <p className="muted-copy">
            Required mask {task?.requiredMask ?? 'unknown'}; missing mask{' '}
            {submission.missingMask}
            {submission.missing.length > 0
              ? ` (${submission.missing.join(', ')})`
              : ''}
            . Evidence consistency: {submission.consistency || 'unknown'}.
          </p>
          <div className="result-links">
            {task?.briefUrl && (
              <a href={task.briefUrl} target="_blank" rel="noreferrer">
                Task brief <ArrowUpRight size={13} />
              </a>
            )}
            <a href={submission.evidenceUrl} target="_blank" rel="noreferrer">
              Worker evidence <ArrowUpRight size={13} />
            </a>
            <a href={CONTRACT_SOURCE_URL} target="_blank" rel="noreferrer">
              Contract source <ArrowUpRight size={13} />
            </a>
          </div>
        </section>

        <section className="result-section quote-section">
          <div className="section-title-row">
            <h3>On-chain award</h3>
            <span>reward x bps / 10000</span>
          </div>
          <div className="quote-result">
            <span>Contract-calculated award</span>
            <strong>{formatMicros(award)}</strong>
            <small>
              {award} base units
              {task ? ` of ${task.reward.toLocaleString()} reward` : ''}
            </small>
          </div>
          <dl className="evidence-list award-facts">
            <div>
              <dt>Consistency</dt>
              <dd
                className={
                  submission.consistency === 'consistent' ? 'ok' : 'warn'
                }
              >
                {submission.consistency || 'unknown'}
              </dd>
            </div>
            <div>
              <dt>Release check</dt>
              <dd className={accepted ? 'ok' : 'warn'}>
                {accepted ? 'is_task_accepted = true' : 'is_task_accepted = false'}
              </dd>
            </div>
            <div>
              <dt>Task state</dt>
              <dd className={taskWithdrawn ? 'warn' : 'ok'}>
                {taskWithdrawn
                  ? 'Withdrawn'
                  : task?.state === 1
                    ? 'Assessed'
                    : 'Draft'}
              </dd>
            </div>
            <div>
              <dt>Publisher</dt>
              <dd>{task?.publisher || 'unavailable'}</dd>
            </div>
          </dl>
          {canWithdraw && !taskWithdrawn && (
            <button
              type="button"
              className="withdraw-button"
              disabled={busy}
              onClick={onWithdraw}
            >
              <RotateCcw size={13} /> Withdraw task as publisher
            </button>
          )}
        </section>
      </div>
    </section>
  )
}
