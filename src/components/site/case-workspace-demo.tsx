'use client'

import {
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  FileSpreadsheet,
  FileText,
  LoaderCircle,
  PanelLeft,
  X,
} from 'lucide-react'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { Brand } from '@/components/brand'
import type {
  CaseDemoCopy,
  CaseDemoId,
  HomeCopy,
  SiteLang,
} from '@/content/site'
import { caseDemoTimeline, nextDemoStep } from '@/lib/workspace-demo-playback'
import { useLang } from './lang'
import { useWorkspaceDemoVisible } from './use-workspace-demo-visible'
import {
  WorkspaceDemoControls,
  WorkspaceDemoResourceButton,
  WorkspaceDemoSidebar,
  WorkspaceDemoWelcome,
} from './workspace-demo-parts'

const motionQuery = '(prefers-reduced-motion: reduce)'
const prefersReducedMotion = () => window.matchMedia(motionQuery).matches

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(motionQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function CaseDemoResult({ output }: { output: CaseDemoCopy['output'] }) {
  if ('table' in output) {
    return (
      <>
        <table className="ls-review-checks ls-case-demo-table">
          <thead>
            <tr>
              {output.table.columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {output.table.rows.map(([sku, ...counts]) => (
              <tr key={sku}>
                <th scope="row">{sku}</th>
                {counts.map((count, index) => (
                  <td key={index}>{count}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="ls-review-next">{output.table.note}</p>
      </>
    )
  }

  if ('sections' in output) {
    return (
      <div className="ls-case-demo-sections">
        {output.sections.map(({ title, text }) => (
          <div key={title}>
            <h5>{title}</h5>
            <p>{text}</p>
          </div>
        ))}
      </div>
    )
  }

  return <blockquote>{output.excerpt}</blockquote>
}

export function CaseWorkspaceDemo({
  caseId,
  content,
}: {
  caseId: CaseDemoId
  content: Record<
    SiteLang,
    {
      copy: CaseDemoCopy
      ui: HomeCopy['hero']['releaseReview']
    }
  >
}) {
  const { lang } = useLang()
  const { copy, ui } = content[lang]
  const workspace = useRef<HTMLDivElement>(null)
  const transcript = useRef<HTMLDivElement>(null)
  const resultTrigger = useRef<HTMLButtonElement>(null)
  const closeResult = useRef<HTMLButtonElement>(null)
  const restoreResultFocus = useRef(false)
  const visible = useWorkspaceDemoVisible(workspace)
  const reduceMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    prefersReducedMotion,
    () => false,
  )
  const [run, setRun] = useState({ step: 0, hasRun: false })
  const [pauseChoice, setPauseChoice] = useState<boolean | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const activityCount = copy.activities.length
  const timeline = useMemo(
    () => caseDemoTimeline(activityCount),
    [activityCount],
  )
  const stage = timeline[run.step]
  const { phase, duration } = stage
  const activityIndex = stage.phase === 'activity' ? stage.activityIndex : -1
  const paused = pauseChoice ?? reduceMotion
  const playing = visible && !paused
  const drafting = phase === 'draft'
  const processing = phase === 'activity'
  const resultOpen = phase === 'result'
  const answered = phase === 'answer' || resultOpen
  const started = processing || answered
  const busy = drafting || processing
  const sidebarLabel = sidebarOpen ? ui.collapseSidebar : ui.expandSidebar
  const sidebarId = `${caseId}-demo-sidebar`
  const resultId = `${caseId}-demo-result`
  const { output } = copy
  const model = 'model' in copy ? copy.model : ui.model
  const hasAttachments = 'attachments' in copy
  const inputs = hasAttachments ? copy.attachments : copy.knowledge
  const InputIcon = hasAttachments ? FileSpreadsheet : BookOpen
  const OutputIcon = 'table' in output ? FileSpreadsheet : FileText
  const isCitation = 'excerpt' in output
  const outputMetadata = isCitation
    ? `${inputs[0]} · ${output.badge} · ${output.detail}`
    : `${output.badge} · ${output.detail}`
  const inputChips = (
    <div className="ls-case-demo-inputs">
      {inputs.map((label) => (
        <span key={label} className="ls-case-demo-input">
          <InputIcon aria-hidden="true" /> {label}
        </span>
      ))}
    </div>
  )

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      setRun({
        step: nextDemoStep(run.step, timeline.length),
        hasRun: run.hasRun || drafting,
      })
    }, duration)
    return () => window.clearTimeout(timer)
  }, [drafting, duration, playing, run, timeline.length])

  useEffect(() => {
    const thread = transcript.current
    if (
      thread &&
      thread.clientHeight > 0 &&
      !thread.contains(document.activeElement)
    ) {
      thread.scrollTop = started ? thread.scrollHeight : 0
    }
  }, [run.step, sidebarOpen, started])

  useEffect(() => {
    if (!restoreResultFocus.current) return
    restoreResultFocus.current = false
    const target = resultOpen ? closeResult : resultTrigger
    target.current?.focus({ preventScroll: true })
  }, [resultOpen])

  function replay() {
    setPauseChoice(false)
    setRun((current) => ({ ...current, step: 0 }))
  }

  function runSample() {
    if (!busy) replay()
  }

  function toggleResult(open: boolean) {
    const target = open ? 'result' : 'answer'
    restoreResultFocus.current = true
    setPauseChoice(true)
    setRun({
      step: timeline.findIndex((item) => item.phase === target),
      hasRun: true,
    })
  }

  const resultControl = {
    ref: resultTrigger,
    'aria-label': resultOpen
      ? `${ui.closePreview} · ${output.label}`
      : output.openLabel,
    'aria-controls': resultOpen ? resultId : undefined,
    'aria-expanded': resultOpen,
    onClick: () => toggleResult(!resultOpen),
  }

  return (
    <figure className="ls-case-demo" aria-label={copy.title} data-phase={phase}>
      <div
        className="ls-review-workspace"
        data-playing={playing}
        ref={workspace}
        onFocusCapture={(event) => {
          if (!event.target.closest('.ls-review-sidebar-toggle'))
            setPauseChoice(true)
        }}
      >
        <div className="ls-review-layout">
          <WorkspaceDemoSidebar
            id={sidebarId}
            copy={ui}
            taskTitle={copy.title}
            open={sidebarOpen}
            started={started}
            hasRun={run.hasRun}
            busy={busy}
            runSample={runSample}
          />
          <div className="ls-review-main">
            <div className="ls-review-bar">
              <button
                className="ls-review-sidebar-toggle"
                type="button"
                aria-label={sidebarLabel}
                title={sidebarLabel}
                aria-controls={sidebarId}
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen((open) => !open)}
              >
                <PanelLeft aria-hidden="true" />
              </button>
              <span className="ls-review-mobile-brand">
                <Brand className="w-[78px] px-0 py-0" />
              </span>
              <h3>{started ? copy.title : ui.newTask}</h3>
            </div>
            <div className="ls-review-body" data-preview={resultOpen}>
              <div className="ls-review-task">
                <div className="ls-review-transcript" ref={transcript}>
                  {started ? (
                    <>
                      <div className="ls-review-message">
                        {inputChips}
                        <p>{copy.question}</p>
                      </div>
                      <ol className="ls-review-activity" role="list">
                        {copy.activities
                          .slice(
                            0,
                            answered ? activityCount : activityIndex + 1,
                          )
                          .map(({ running, done }, index) => {
                            const active = index === activityIndex
                            const Icon = active ? LoaderCircle : Check
                            return (
                              <li
                                key={running}
                                aria-current={active ? 'step' : undefined}
                              >
                                <Icon aria-hidden="true" />{' '}
                                {active ? running : done}
                              </li>
                            )
                          })}
                      </ol>
                      {answered && (
                        <div className="ls-review-answer">
                          <p>
                            <strong>{copy.answer}</strong> {copy.summary}
                            {isCitation && (
                              <button
                                {...resultControl}
                                className="ls-review-reference"
                                type="button"
                              >
                                1
                              </button>
                            )}
                          </p>
                          {!isCitation && (
                            <WorkspaceDemoResourceButton
                              {...resultControl}
                              icon={OutputIcon}
                              label={output.name}
                              metadata={output.detail}
                            />
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <WorkspaceDemoWelcome copy={ui} />
                  )}
                </div>
                <div className="ls-review-composer" data-draft={drafting}>
                  {drafting ? (
                    <>
                      {inputChips}
                      <p className="ls-review-typed">{copy.question}</p>
                    </>
                  ) : (
                    <p>{ui.placeholder}</p>
                  )}
                  <div className="ls-review-submit">
                    <span className="ls-review-model">
                      {model} <span>{ui.effort}</span>
                      <ChevronDown aria-hidden="true" />
                    </span>
                    <button
                      className="ls-review-run"
                      type="button"
                      aria-label={
                        busy ? ui.running : answered ? ui.replay : ui.run
                      }
                      aria-disabled={busy}
                      onClick={runSample}
                    >
                      {processing ? (
                        <LoaderCircle aria-hidden="true" />
                      ) : (
                        <ArrowUp aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              {resultOpen && (
                <section
                  className="ls-review-reader"
                  id={resultId}
                  aria-label={output.label}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') toggleResult(false)
                  }}
                >
                  <div className="ls-review-reader-bar">
                    <OutputIcon aria-hidden="true" />
                    <span>{output.label}</span>
                    <button
                      ref={closeResult}
                      type="button"
                      aria-label={ui.closePreview}
                      onClick={() => toggleResult(false)}
                    >
                      <X aria-hidden="true" />
                    </button>
                  </div>
                  <div className="ls-review-document" tabIndex={0}>
                    <p className="ls-review-document-source">
                      {outputMetadata}
                    </p>
                    <h4>{output.name}</h4>
                    <CaseDemoResult output={output} />
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
      <figcaption>
        <span className="ls-review-caption">
          {copy.caption}
          <WorkspaceDemoControls
            copy={ui}
            paused={paused}
            onToggle={() => setPauseChoice(!paused)}
            onReplay={replay}
          />
        </span>
      </figcaption>
    </figure>
  )
}
