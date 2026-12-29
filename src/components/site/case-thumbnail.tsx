import { BookOpen, FileSpreadsheet, FileText } from 'lucide-react'
import { Brand } from '@/components/brand'
import { casesEn, casesZh, type CaseDemoId } from '@/content/site'
import { T } from './bilingual'

export function CaseThumbnail({ caseId }: { caseId: CaseDemoId }) {
  const en = casesEn.demos[caseId]
  const zh = casesZh.demos[caseId]
  const InputIcon = 'attachments' in en ? FileSpreadsheet : BookOpen
  const OutputIcon = 'table' in en.output ? FileSpreadsheet : FileText

  return (
    <div className="ls-case-thumb" aria-hidden="true">
      <div className="ls-review-workspace ls-case-thumb-workspace">
        <div className="ls-case-thumb-bar">
          <Brand className="w-[72px] px-0 py-0" />
          <span>
            <InputIcon />
            <T
              zh={'knowledge' in zh ? zh.knowledge[0] : zh.title}
              en={'knowledge' in en ? en.knowledge[0] : en.title}
            />
          </span>
        </div>
        <div className="ls-case-thumb-body">
          <p className="ls-case-thumb-question">
            <T zh={zh.shortQuestion} en={en.shortQuestion} />
          </p>
          <div className="ls-case-thumb-result">
            <span className="ls-case-thumb-file">
              <OutputIcon />
            </span>
            <div>
              <strong>
                <T zh={zh.output.name} en={en.output.name} />
              </strong>
              <small>
                <T zh={zh.output.detail} en={en.output.detail} />
              </small>
            </div>
            <span className="ls-case-thumb-badge">
              <T zh={zh.output.badge} en={en.output.badge} />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
