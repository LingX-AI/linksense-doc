'use client'

import {
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CirclePlay,
  Download,
  FileSpreadsheet,
  FileText,
  Layers3,
  LoaderCircle,
  Mic,
  PanelLeft,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Brand } from '@/components/brand'
import type { HomeCopy } from '@/content/site'
import { nextDemoStep, reviewTimeline } from '@/lib/workspace-demo-playback'
import {
  releaseReviewMarkdown,
  releaseReviewModelExcerpt,
  releaseReviewPrivacy,
} from '@/lib/release-review-sample'
import { useWorkspaceDemoVisible } from './use-workspace-demo-visible'
import {
  WorkspaceDemoControls,
  WorkspaceDemoResourceButton as ResourceButton,
  WorkspaceDemoSidebar,
  WorkspaceDemoWelcome,
} from './workspace-demo-parts'

const inputFile = 'staging-checks.csv'
const outputFile = 'release-readiness.md'
type ReviewCopy = HomeCopy['hero']['releaseReview']
type Preview = 'attachment' | 'checklist' | 'report'

function ReviewMasking({
  review,
  expanded,
}: {
  review: ReviewCopy
  expanded: boolean
}) {
  const { masking: copy } = review
  return (
    <details className="ls-review-masking" open={expanded}>
      <summary>
        <ShieldCheck aria-hidden="true" />
        <strong>{copy.title}</strong>
        <span>{copy.count}</span>
        <ChevronDown aria-hidden="true" />
      </summary>
      <div className="ls-review-masking-content">
        <p>{copy.modelInput}</p>
        <pre>
          <code>{releaseReviewModelExcerpt(review)}</code>
        </pre>
      </div>
    </details>
  )
}

export function ReleaseReviewPreview({ review }: { review: ReviewCopy }) {
  const [step, setStep] = useState(0)
  const [draftLength, setDraftLength] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hasRun, setHasRun] = useState(false)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [contextOpen, setContextOpen] = useState(false)
  const workspace = useRef<HTMLDivElement>(null)
  const inView = useWorkspaceDemoVisible(workspace)
  const transcript = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const previewTrigger = useRef<HTMLButtonElement>(null)
  const activityCount = review.activity.length
  const timeline = useMemo(() => reviewTimeline(activityCount), [activityCount])
  const stage = timeline[step]
  const { phase, duration } = stage
  const activity = stage.phase === 'activity' ? stage.activityIndex : -1
  const composing = phase === 'draft'
  const masking = phase === 'masking'
  const running = phase === 'activity'
  const complete = phase === 'answer'
  const started = masking || running || complete
  const busy = composing || masking || running
  const playing = inView && !paused
  const sourceFound = complete || activity >= 2
  const promptCharacters = useMemo(
    () => Array.from(review.prompt),
    [review.prompt],
  )
  const promptLength = promptCharacters.length

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (
        phase === 'answer' &&
        workspace.current?.contains(document.activeElement) &&
        document.activeElement?.closest('.ls-review-task, .ls-review-context')
      ) {
        setPaused(true)
        return
      }
      if (phase === 'draft') setHasRun(true)
      if (phase === 'answer') setDraftLength(0)
      setStep(nextDemoStep(step, timeline.length))
    }, duration)
    return () => window.clearTimeout(timer)
  }, [duration, phase, playing, step, timeline.length])

  useEffect(() => {
    if (!playing || !composing || draftLength >= promptLength) return
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const timer = window.setTimeout(
      () => {
        setDraftLength(
          reducedMotion
            ? promptLength
            : Math.min(
                promptLength,
                draftLength + Math.ceil(promptLength / 25),
              ),
        )
      },
      reducedMotion ? 0 : 45,
    )
    return () => window.clearTimeout(timer)
  }, [composing, draftLength, playing, promptLength])

  useEffect(() => {
    if (preview && previewTrigger.current) {
      closeButton.current?.focus({ preventScroll: true })
    } else if (!preview) {
      previewTrigger.current?.focus({ preventScroll: true })
      previewTrigger.current = null
    }
  }, [preview])

  useEffect(() => {
    const thread = transcript.current
    if (thread && !thread.contains(document.activeElement)) {
      thread.scrollTop = started ? thread.scrollHeight : 0
    }
  }, [preview, sidebarOpen, started, step])

  function openPreview(next: Preview, trigger: HTMLButtonElement) {
    setPaused(true)
    previewTrigger.current = trigger
    setPreview(next)
  }

  function dismissPreview() {
    setPaused(true)
    setPreview(null)
  }

  function restartPlayback() {
    setPaused(false)
    previewTrigger.current = null
    setPreview(null)
    setDraftLength(0)
    setStep(0)
  }

  function runSample() {
    if (!busy) restartPlayback()
  }

  function togglePlayback() {
    if (paused) {
      previewTrigger.current = null
      setPreview(null)
    }
    setPaused(!paused)
  }

  const inputChips = (
    <div className="ls-review-resources">
      <ResourceButton
        icon={FileSpreadsheet}
        label={inputFile}
        onClick={(event) => openPreview('attachment', event.currentTarget)}
      />
      <ResourceButton
        icon={BookOpen}
        label={review.checklist}
        onClick={(event) => openPreview('checklist', event.currentTarget)}
      />
    </div>
  )
  const markdown = releaseReviewMarkdown(review)
  const markdownSize = (
    new TextEncoder().encode(markdown).byteLength / 1000
  ).toFixed(1)
  const reportButton = (
    <ResourceButton
      icon={FileText}
      label={outputFile}
      metadata={`MD · ${markdownSize} kB`}
      onClick={(event) => openPreview('report', event.currentTarget)}
    />
  )
  const visibleActivities = complete
    ? review.activity
    : review.activity.slice(0, masking ? 1 : activity + 1)
  const activityList = (
    <ol className="ls-review-activity" role="list">
      {visibleActivities.map((label, index) => {
        const active = index === activity
        const Icon = active ? LoaderCircle : Check
        return (
          <li key={label} aria-current={active ? 'step' : undefined}>
            <Icon aria-hidden="true" />
            {label}
          </li>
        )
      })}
    </ol>
  )
  const executionMs = timeline.reduce(
    (ms, item) =>
      item.phase === 'activity' || item.phase === 'masking'
        ? ms + item.duration
        : ms,
    0,
  )
  const elapsed = review.elapsed.replace(
    '{seconds}',
    String(Math.round(executionMs / 1000)),
  )
  const sidebarLabel = sidebarOpen
    ? review.collapseSidebar
    : review.expandSidebar
  const sessionRailVisible = contextOpen && preview === null
  const sessionRailLabel = sessionRailVisible
    ? review.closeSessionRail
    : review.openSessionRail
  const attachmentChecks = [
    ...review.checks,
    { ...review.rollbackCheck, owner: releaseReviewPrivacy.ownerEmail },
  ]
  const previewTitle =
    preview === 'attachment'
      ? inputFile
      : preview === 'report'
        ? outputFile
        : review.citation
  return (
    <figure className="ls-hero-preview" id="release-review-demo">
      <div
        className="ls-review-workspace"
        ref={workspace}
        data-playing={playing}
        onFocusCapture={(event) => {
          if (!event.target.closest('.ls-review-sidebar-toggle')) setPaused(true)
        }}
      >
        <div className="ls-review-layout">
          <WorkspaceDemoSidebar
            id="release-review-sidebar"
            copy={review}
            taskTitle={review.title}
            open={sidebarOpen}
            started={started}
            hasRun={hasRun}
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
                aria-controls="release-review-sidebar"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen((open) => !open)}
              >
                <PanelLeft aria-hidden="true" />
              </button>
              <span className="ls-review-mobile-brand">
                <Brand className="w-[78px] px-0 py-0" />
              </span>
              <h2>{started ? review.title : review.newTask}</h2>
              <button
                className="ls-review-context-toggle"
                type="button"
                aria-label={sessionRailLabel}
                title={sessionRailLabel}
                aria-controls="release-review-context"
                aria-expanded={sessionRailVisible}
                onClick={() => {
                  setPaused(true)
                  previewTrigger.current = null
                  if (preview) {
                    setPreview(null)
                    setContextOpen(true)
                  } else {
                    setContextOpen(!contextOpen)
                  }
                }}
              >
                <svg
                  aria-hidden="true"
                  focusable="false"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.65}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7.25 4h10M7.25 10h10M7.25 16h10" />
                  <g fill="currentColor" stroke="none">
                    <circle cx="3" cy="4" r="1" />
                    <circle cx="3" cy="10" r="1" />
                    <circle cx="3" cy="16" r="1" />
                  </g>
                </svg>
              </button>
            </div>
            <div
              className="ls-review-body"
              data-preview={preview !== null}
              data-context={sessionRailVisible}
            >
              <div className="ls-review-task">
                <div className="ls-review-transcript" ref={transcript}>
                  {started ? (
                    <>
                      <div className="ls-review-message">
                        {inputChips}
                        <p>{review.prompt}</p>
                      </div>
                      {!complete && activityList}
                      {(masking || activity > 0 || complete) && (
                        <ReviewMasking
                          key={masking ? 'model-excerpt' : 'masking-summary'}
                          review={review}
                          expanded={masking}
                        />
                      )}
                      {complete && (
                        <>
                          <details className="ls-review-elapsed">
                            <summary>
                              <ChevronRight aria-hidden="true" />
                              {elapsed}
                            </summary>
                            {activityList}
                          </details>
                          <div className="ls-review-answer">
                            <p>
                              <strong>{review.recommendation}</strong> ·{' '}
                              {review.blocker}
                              <button
                                type="button"
                                className="ls-review-reference"
                                aria-label={review.citation}
                                onClick={(event) =>
                                  openPreview('checklist', event.currentTarget)
                                }
                              >
                                1
                              </button>
                            </p>
                            <p className="ls-review-output-note">
                              {review.nextStep}
                            </p>
                            {reportButton}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <WorkspaceDemoWelcome copy={review} />
                  )}
                </div>
                <div className="ls-review-composer" data-draft={composing}>
                  {composing ? (
                    <>
                      {inputChips}
                      <p className="ls-review-draft-text">
                        <span className="sr-only">{review.prompt}</span>
                        <span
                          className="ls-review-draft-reserve"
                          aria-hidden="true"
                        >
                          {review.prompt}
                        </span>
                        <span className="ls-review-typed" aria-hidden="true">
                          {promptCharacters.slice(0, draftLength).join('')}
                        </span>
                      </p>
                    </>
                  ) : (
                    <p>{review.placeholder}</p>
                  )}
                  <div className="ls-review-submit">
                    <button
                      className="ls-review-add"
                      type="button"
                      aria-label={inputFile}
                      onClick={(event) =>
                        openPreview('attachment', event.currentTarget)
                      }
                    >
                      <Plus aria-hidden="true" />
                    </button>
                    <span className="ls-review-model">
                      {review.model} <span>{review.effort}</span>
                      <ChevronDown aria-hidden="true" />
                    </span>
                    <Mic className="ls-review-mic" aria-hidden="true" />
                    <button
                      className="ls-review-run"
                      type="button"
                      aria-label={
                        complete
                          ? review.replay
                          : busy
                            ? review.running
                            : review.run
                      }
                      aria-disabled={busy}
                      onClick={runSample}
                    >
                      {masking || running ? (
                        <LoaderCircle aria-hidden="true" />
                      ) : (
                        <ArrowUp aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <aside
                id="release-review-context"
                className="ls-review-context"
                hidden={!sessionRailVisible}
                aria-label={review.context}
              >
                <div className="ls-review-context-card">
                  <h3>
                    <Layers3 aria-hidden="true" />
                    {review.context}
                  </h3>
                  <div>
                    <h4>
                      {review.changes}
                      <span>0</span>
                    </h4>
                    <p>{review.noChanges}</p>
                  </div>
                  <div>
                    <h4>
                      {review.outputFiles}
                      <span>{complete ? 1 : 0}</span>
                    </h4>
                    {complete ? reportButton : <p>{review.noOutput}</p>}
                  </div>
                  <div>
                    <h4>
                      {review.sources}
                      <span>{sourceFound ? 1 : 0}</span>
                    </h4>
                    {sourceFound ? (
                      <ResourceButton
                        icon={BookOpen}
                        label={review.checklist}
                        onClick={(event) =>
                          openPreview('checklist', event.currentTarget)
                        }
                      />
                    ) : (
                      <p>{review.noSources}</p>
                    )}
                  </div>
                </div>
              </aside>
              {preview && (
                <section
                  className="ls-review-reader"
                  aria-label={previewTitle}
                  onPointerDown={() => setPaused(true)}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') dismissPreview()
                  }}
                >
                  <div className="ls-review-reader-bar">
                    <FileText aria-hidden="true" />
                    <span>{previewTitle}</span>
                    {preview === 'report' && (
                      <a
                        href={`data:text/markdown;charset=utf-8,${encodeURIComponent(markdown)}`}
                        download={outputFile}
                        aria-label={review.download}
                      >
                        <Download aria-hidden="true" />
                      </a>
                    )}
                    <button
                      type="button"
                      ref={closeButton}
                      aria-label={review.closePreview}
                      onClick={dismissPreview}
                    >
                      <X aria-hidden="true" />
                    </button>
                  </div>
                  <div className="ls-review-document">
                    {preview === 'attachment' && (
                      <table className="ls-review-checks">
                        <thead>
                          <tr>
                            <th scope="col">{review.checkColumn}</th>
                            <th scope="col">{review.resultColumn}</th>
                            <th scope="col">{review.ownerColumn}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attachmentChecks.map(({ label, result, owner }) => (
                            <tr key={label}>
                              <th scope="row">{label}</th>
                              <td>{result}</td>
                              <td>{owner}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                    {preview === 'checklist' && (
                      <>
                        <h3>{review.checklist}</h3>
                        <p>{review.knowledge}</p>
                        <blockquote>{review.rule}</blockquote>
                      </>
                    )}
                    {preview === 'report' && (
                      <>
                        <p className="ls-review-status">
                          {review.recommendation}
                        </p>
                        <h3>{review.blocker}</h3>
                        <p>{review.evidence}</p>
                        <p className="ls-review-document-source">
                          {review.citation}
                        </p>
                        <div className="ls-review-next">
                          <strong>{review.nextStepLabel}</strong>
                          <p>{review.nextStep}</p>
                        </div>
                      </>
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
        <span
          className="sr-only"
          role="status"
          aria-live={playing ? 'off' : 'polite'}
        >
          {complete
            ? review.complete
            : masking
              ? review.masking.title
              : running
                ? review.activity[activity]
                : ''}
        </span>
      </div>
      <figcaption>
        <span className="ls-review-caption">
          {review.caption}
          <WorkspaceDemoControls
            copy={review}
            paused={paused}
            onToggle={togglePlayback}
            onReplay={restartPlayback}
          />
        </span>
        <a className="ls-link" href="#demo">
          <CirclePlay aria-hidden="true" />
          {review.watchDemo}
          <span className="ls-hero-duration">1:25</span>
        </a>
      </figcaption>
    </figure>
  )
}
