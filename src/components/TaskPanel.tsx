import { ClipboardList, RotateCcw } from 'lucide-react'
import { CRITERIA } from '../config'
import type { TaskErrors } from '../lib/validation'
import type { TaskForm } from '../types'
import { Field } from './Field'

interface TaskPanelProps {
  form: TaskForm
  errors: TaskErrors
  busy: boolean
  connected: boolean
  onChange: (field: keyof TaskForm, value: string) => void
  onReset: () => void
  onSubmit: () => void
}

function toggleBit(mask: string, bit: number): string {
  const current = Number(mask) || 0
  return String(current & bit ? current & ~bit : current | bit)
}

export function TaskPanel({
  form,
  errors,
  busy,
  connected,
  onChange,
  onReset,
  onSubmit,
}: TaskPanelProps) {
  const mask = Number(form.requiredMask) || 0
  return (
    <section className="tool-panel">
      <div className="panel-heading">
        <span className="panel-icon">
          <ClipboardList size={20} />
        </span>
        <div>
          <h2>Register a task</h2>
          <p>Anchor the brief, criteria, reward, and deadline.</p>
        </div>
        <button type="button" className="text-button" onClick={onReset}>
          <RotateCcw size={13} /> Reset
        </button>
      </div>
      <div className="form-stack">
        <div className="form-grid">
          <Field label="Task ID" error={errors.taskId}>
            <input
              value={form.taskId}
              onChange={(event) => onChange('taskId', event.target.value)}
              placeholder="task-2026-002"
            />
          </Field>
          <Field label="Title" error={errors.title}>
            <input
              value={form.title}
              onChange={(event) => onChange('title', event.target.value)}
            />
          </Field>
        </div>
        <div className="form-grid">
          <Field label="Worker" error={errors.worker}>
            <input
              value={form.worker}
              onChange={(event) => onChange('worker', event.target.value)}
            />
          </Field>
          <Field label="Due date" hint="UTC" error={errors.dueDate}>
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) => onChange('dueDate', event.target.value)}
            />
          </Field>
        </div>
        <Field label="Public task brief" hint="HTTPS" error={errors.briefUrl}>
          <input
            type="url"
            value={form.briefUrl}
            onChange={(event) => onChange('briefUrl', event.target.value)}
          />
        </Field>
        <div className="field">
          <div className="field-heading">
            <label>Required acceptance criteria</label>
            <span>Mask {mask || 0}</span>
          </div>
          <div className="condition-grid criteria-grid">
            {CRITERIA.map((criterion) => (
              <label className="condition-item" key={criterion.key}>
                <input
                  type="checkbox"
                  checked={Boolean(mask & criterion.bit)}
                  onChange={() =>
                    onChange('requiredMask', toggleBit(form.requiredMask, criterion.bit))
                  }
                />
                <span>{criterion.short}</span>
              </label>
            ))}
          </div>
          {errors.requiredMask && (
            <p className="field-message">{errors.requiredMask}</p>
          )}
        </div>
        <Field
          label="Reward"
          hint="Positive whole units"
          error={errors.reward}
        >
          <input
            type="number"
            min="1"
            value={form.reward}
            onChange={(event) => onChange('reward', event.target.value)}
          />
        </Field>
      </div>
      <button
        type="button"
        className="primary-button full-width"
        disabled={busy || !connected}
        onClick={onSubmit}
      >
        {connected ? 'Register task on GenLayer' : 'Connect wallet to register'}
      </button>
      <p className="panel-footnote">
        The reward is escrow priced by contract code. Validators only decide
        which criteria the public evidence proves.
      </p>
    </section>
  )
}
