import { FileUp, Scale, Search } from 'lucide-react'
import type { SubmissionErrors } from '../lib/validation'
import type { SubmissionForm } from '../types'
import { Field } from './Field'

interface SubmissionPanelProps {
  form: SubmissionForm
  errors: SubmissionErrors
  busy: boolean
  connected: boolean
  inspectId: string
  inspectError?: string
  onChange: (field: keyof SubmissionForm, value: string) => void
  onInspectChange: (value: string) => void
  onRead: () => void
  onAssess: () => void
  onSubmit: () => void
  onSample: () => void
}

export function SubmissionPanel({
  form,
  errors,
  busy,
  connected,
  inspectId,
  inspectError,
  onChange,
  onInspectChange,
  onRead,
  onAssess,
  onSubmit,
  onSample,
}: SubmissionPanelProps) {
  return (
    <section className="tool-panel claim-panel">
      <div className="panel-heading">
        <span className="panel-icon secondary">
          <FileUp size={20} />
        </span>
        <div>
          <h2>Submit & assess work</h2>
          <p>Public evidence in, deterministic award out.</p>
        </div>
        <button type="button" className="text-button" onClick={onSample}>
          Live sample
        </button>
      </div>
      <div className="form-stack">
        <div className="form-grid">
          <Field label="Submission ID" error={errors.submissionId}>
            <input
              value={form.submissionId}
              onChange={(event) => onChange('submissionId', event.target.value)}
            />
          </Field>
          <Field label="Task ID" error={errors.taskId}>
            <input
              value={form.taskId}
              onChange={(event) => onChange('taskId', event.target.value)}
            />
          </Field>
        </div>
        <Field label="Public evidence URL" hint="HTTPS" error={errors.evidenceUrl}>
          <input
            type="url"
            value={form.evidenceUrl}
            onChange={(event) => onChange('evidenceUrl', event.target.value)}
          />
        </Field>
        <Field
          label="Submitted on"
          hint="Must equal the trusted UTC date"
          error={errors.submittedOn}
        >
          <input
            type="date"
            value={form.submittedOn}
            onChange={(event) => onChange('submittedOn', event.target.value)}
          />
        </Field>
      </div>
      <button
        type="button"
        className="primary-button full-width"
        disabled={busy || !connected}
        onClick={onSubmit}
      >
        {connected ? 'Submit evidence on GenLayer' : 'Connect wallet to submit'}
      </button>
      <div className="inspect-divider">
        <span>Inspect or adjudicate</span>
      </div>
      <Field label="Existing submission ID" error={inspectError}>
        <input
          value={inspectId}
          onChange={(event) => onInspectChange(event.target.value)}
        />
      </Field>
      <div className="screen-actions">
        <button
          type="button"
          className="secondary-button"
          disabled={busy}
          onClick={onRead}
        >
          <Search size={15} /> Read submission
        </button>
        <button
          type="button"
          className="secondary-button"
          disabled={busy || !connected}
          onClick={onAssess}
        >
          <Scale size={15} /> Run adjudication
        </button>
      </div>
    </section>
  )
}
