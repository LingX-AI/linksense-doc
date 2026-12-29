import {
  ChartNoAxesColumnIncreasing,
  Database,
  FileText,
  Pause,
  Pencil,
  Play,
  Plus,
  Puzzle,
  RotateCcw,
  Search,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import Image from 'next/image'
import type { ComponentProps } from 'react'
import { Brand } from '@/components/brand'
import type { HomeCopy } from '@/content/site'

type WorkspaceCopy = HomeCopy['hero']['releaseReview']

export function WorkspaceDemoResourceButton({
  icon: Icon,
  label,
  metadata,
  ...props
}: Omit<ComponentProps<'button'>, 'children' | 'className' | 'type'> & {
  icon: LucideIcon
  label: string
  metadata?: string
}) {
  return (
    <button
      {...props}
      className="ls-review-resource"
      data-artifact={Boolean(metadata)}
      type="button"
    >
      <span className="ls-review-file-icon">
        <Icon aria-hidden="true" />
      </span>
      <span>
        {label}
        {metadata && <small>{metadata}</small>}
      </span>
    </button>
  )
}

const workspaceItems = [
  { label: 'automations', Icon: Zap },
  { label: 'appsTools', Icon: Puzzle },
  { label: 'resourceLibrary', Icon: Database },
] as const

const starterCards = [
  { Icon: FileText, tone: 'file' },
  { Icon: Search, tone: 'knowledge' },
  { Icon: ChartNoAxesColumnIncreasing, tone: 'data' },
  { Icon: Pencil, tone: 'deliverable' },
] as const

export function WorkspaceDemoSidebar({
  id,
  copy,
  taskTitle,
  open,
  started,
  hasRun,
  busy,
  runSample,
}: {
  id: string
  copy: WorkspaceCopy
  taskTitle: string
  open: boolean
  started: boolean
  hasRun: boolean
  busy: boolean
  runSample: () => void
}) {
  return (
    <div className="ls-review-sidebar" id={id} hidden={!open}>
      <div className="ls-review-sidebar-brand">
        <Brand className="w-[84px] px-0 py-0" />
      </div>
      <div className="ls-review-sidebar-body">
        <button type="button" aria-disabled={busy} onClick={runSample}>
          <Plus aria-hidden="true" /> {copy.newTask}
        </button>
        <div aria-hidden="true">
          <p>{copy.workspace}</p>
          <ul>
            {workspaceItems.map(({ label, Icon }) => (
              <li key={label}>
                <Icon />
                {copy[label]}
              </li>
            ))}
          </ul>
          <p>{copy.projects}</p>
          <div className="ls-review-empty-projects">{copy.noProjects}</div>
          {hasRun && (
            <>
              <p>{copy.recent}</p>
              <div
                className="ls-review-recent"
                data-selected={started}
                title={taskTitle}
              >
                {taskTitle}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="ls-review-account" aria-hidden="true">
        <span>EL</span> Eli
      </div>
    </div>
  )
}

export function WorkspaceDemoWelcome({ copy }: { copy: WorkspaceCopy }) {
  return (
    <div className="ls-review-task-home">
      <div className="ls-review-welcome">
        <div>
          <small>{copy.greeting}</small>
          <p>{copy.welcome}</p>
          <small>{copy.welcomeHint}</small>
        </div>
        <Image
          src="/site/workspace-welcome-orb.png"
          alt=""
          width={160}
          height={160}
          className="ls-review-orb"
        />
      </div>
      <div className="ls-review-starters" aria-hidden="true">
        {starterCards.map(({ Icon, tone }, index) => (
          <div key={tone}>
            <span className="ls-review-starter-icon" data-tone={tone}>
              <Icon />
            </span>
            <div>
              <p>{copy.starterTasks[index].label}</p>
              <small>{copy.starterTasks[index].detail}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function WorkspaceDemoControls({
  copy,
  paused,
  onToggle,
  onReplay,
}: {
  copy: Pick<WorkspaceCopy, 'pause' | 'resume' | 'replay'>
  paused: boolean
  onToggle: () => void
  onReplay: () => void
}) {
  const toggleLabel = paused ? copy.resume : copy.pause
  return (
    <>
      <button
        className="ls-review-playback"
        type="button"
        aria-label={toggleLabel}
        title={toggleLabel}
        onClick={onToggle}
      >
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      </button>
      <button
        className="ls-review-playback"
        type="button"
        aria-label={copy.replay}
        title={copy.replay}
        onClick={onReplay}
      >
        <RotateCcw aria-hidden="true" />
      </button>
    </>
  )
}
