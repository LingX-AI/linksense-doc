import {
  BookOpen,
  Check,
  CircleHelp,
  Database,
  FileSpreadsheet,
  FileText,
  MessagesSquare,
  Plug,
  UserCheck,
} from 'lucide-react'
import type { SiteCopy } from '@/content/marketing/en'

export type ArtifactId = 'procurement' | 'reporting' | 'knowledge' | 'systems'

const quoteRows = [
  { label: 'rowPrice', marks: ['yes', 'yes', 'gap'] },
  { label: 'rowLead', marks: ['yes', 'yes', 'yes'] },
  { label: 'rowTerms', marks: ['yes', 'gap', 'yes'] },
] as const

function ProcurementArtifact({ copy }: { copy: SiteCopy }) {
  const { artifacts: a, home } = copy
  return (
    <div className="m-artifact m-artifact--procurement">
      <div className="m-artifact-head">
        <span className="m-artifact-title">
          <FileSpreadsheet size={14} aria-hidden="true" />
          {home.spreadsheet}
        </span>
        <span className="m-chip">{home.source}</span>
      </div>
      <div className="m-quote-table" aria-hidden="true">
        <div className="m-quote-row m-quote-head">
          <span />
          <span>A</span>
          <span>B</span>
          <span>C</span>
        </div>
        {quoteRows.map((row) => (
          <div className="m-quote-row" key={row.label}>
            <span className="m-quote-label">{a[row.label]}</span>
            {row.marks.map((mark, index) => (
              <span className={`m-mark m-mark--${mark}`} key={index}>
                {mark === 'yes' ? <Check size={12} aria-hidden="true" /> : '—'}
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="m-artifact-foot">
        <span className="m-mark m-mark--gap m-mark--inline" aria-hidden="true">
          —
        </span>
        {a.procGap}
      </p>
    </div>
  )
}

function ReportingArtifact({ copy }: { copy: SiteCopy }) {
  const { cases, home } = copy
  const points = [
    cases.briefPointOne,
    cases.briefPointTwo,
    cases.briefPointThree,
  ]
  return (
    <div className="m-artifact m-artifact--reporting">
      <div className="m-artifact-head">
        <span className="m-artifact-title">
          <FileText size={14} aria-hidden="true" />
          {cases.briefFile}
        </span>
        <span className="m-chip">{home.source}</span>
      </div>
      <ol className="m-brief-list">
        {points.map((point, index) => (
          <li key={point}>
            <span className="m-index">0{index + 1}</span>
            <span>{point}</span>
          </li>
        ))}
      </ol>
      <p className="m-artifact-foot">
        <UserCheck size={13} aria-hidden="true" />
        {cases.reviewLabel}
      </p>
    </div>
  )
}

function KnowledgeArtifact({ copy }: { copy: SiteCopy }) {
  const { cases, hero, home } = copy
  return (
    <div className="m-artifact m-artifact--knowledge">
      <div className="m-artifact-head">
        <span className="m-artifact-title">
          <MessagesSquare size={14} aria-hidden="true" />
          {home.showcaseKnowledge}
        </span>
        <span className="m-chip">{home.source}</span>
      </div>
      <p className="m-know-q">
        <CircleHelp size={15} aria-hidden="true" />
        {cases.question}
      </p>
      <p className="m-know-a">{cases.answer}</p>
      <p className="m-know-ref">
        <BookOpen size={13} aria-hidden="true" />
        {cases.reference}
      </p>
      <p className="m-artifact-foot">{hero.knowledgeRequiresFull}</p>
    </div>
  )
}

function SystemsArtifact({ copy }: { copy: SiteCopy }) {
  const { cases, home } = copy
  return (
    <div className="m-artifact m-artifact--systems">
      <div className="m-artifact-head">
        <span className="m-artifact-title">
          <Plug size={14} aria-hidden="true" />
          {home.showcaseConnections}
        </span>
        <span className="m-chip">{home.source}</span>
      </div>
      <p className="m-know-q">
        <CircleHelp size={15} aria-hidden="true" />
        {cases.systemsQuestion}
      </p>
      <p className="m-know-answer">{cases.systemsAnswer}</p>
      <p className="m-know-ref">
        <Database size={13} aria-hidden="true" />
        {cases.systemsSource}
      </p>
    </div>
  )
}

export function Artifact({ id, copy }: { id: ArtifactId; copy: SiteCopy }) {
  if (id === 'procurement') return <ProcurementArtifact copy={copy} />
  if (id === 'reporting') return <ReportingArtifact copy={copy} />
  if (id === 'knowledge') return <KnowledgeArtifact copy={copy} />
  return <SystemsArtifact copy={copy} />
}
