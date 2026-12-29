'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Terminal as TerminalIcon } from 'lucide-react'
import { T } from './bilingual'

type TerminalCopy = {
  barTitle: string
  cmd: string
  comment: string
  copy: string
  copied: string
}

export function Terminal({ zh, en }: { zh: TerminalCopy; en: TerminalCopy }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  async function writeCommand(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(zh.cmd)
      return true
    } catch {
      // Older browsers / non-secure contexts: fall back to execCommand.
      const area = document.createElement('textarea')
      area.value = zh.cmd
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      const focused = document.activeElement
      document.body.appendChild(area)
      area.select()
      try {
        return document.execCommand('copy')
      } catch {
        return false
      } finally {
        area.remove()
        if (focused instanceof HTMLElement)
          focused.focus({ preventScroll: true })
      }
    }
  }

  async function copy() {
    const copied = await writeCommand()
    if (timer.current) clearTimeout(timer.current)
    setStatus(copied ? 'copied' : 'failed')
    if (copied) timer.current = setTimeout(() => setStatus('idle'), 1800)
  }

  return (
    <div className="ls-terminal">
      <div className="ls-terminal-bar">
        <TerminalIcon className="ls-terminal-icon" aria-hidden="true" />
        <span className="ls-terminal-title">
          <T zh={zh.barTitle} en={en.barTitle} />
        </span>
        <button
          type="button"
          className="ls-copy"
          onClick={copy}
          data-copied={status === 'copied'}
          aria-live="polite"
        >
          {status === 'copied' ? (
            <>
              <Check aria-hidden="true" />
              <T zh={zh.copied} en={en.copied} />
            </>
          ) : (
            <>
              <Copy aria-hidden="true" />
              <T zh={zh.copy} en={en.copy} />
            </>
          )}
        </button>
      </div>
      <div className="ls-terminal-body">
        <pre tabIndex={0}>
          <code translate="no">
            <span className="ls-tprompt" aria-hidden="true">
              $
            </span>
            {zh.cmd}
          </code>
        </pre>
        <p className="ls-tcomment">
          <T zh={zh.comment} en={en.comment} />
        </p>
        {status === 'failed' && (
          <p className="ls-tcomment" role="status">
            <T
              zh="复制失败，请选中并手动复制上方命令。"
              en="Couldn't copy. Select and copy the command above."
            />
          </p>
        )}
      </div>
    </div>
  )
}
