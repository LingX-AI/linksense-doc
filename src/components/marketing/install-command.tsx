'use client'

import { Check, Copy, Terminal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { SiteCopy } from '@/content/marketing/en'

export const INSTALL_COMMAND =
  'curl -fsSL https://linksense.org/manager/install.sh | sh'

type CopyStatus = 'idle' | 'copying' | 'copied' | 'manual'

export function useInstallCopy() {
  const code = useRef<HTMLElement>(null)
  const [status, setStatus] = useState<CopyStatus>('idle')

  useEffect(() => {
    if (status !== 'copied') return
    const timer = window.setTimeout(() => setStatus('idle'), 2200)
    return () => window.clearTimeout(timer)
  }, [status])

  async function copyCommand() {
    if (status === 'copying') return
    setStatus('copying')
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND)
      setStatus('copied')
    } catch {
      setStatus('manual')
      if (code.current) window.getSelection()?.selectAllChildren(code.current)
    }
  }

  return { code, status, copyCommand }
}

export function CopyButton({
  hosting,
  status,
  onCopy,
}: {
  hosting: SiteCopy['hosting']
  status: CopyStatus
  onCopy: () => void
}) {
  const copied = status === 'copied'
  return (
    <button
      type="button"
      className="m-copy-btn"
      onClick={onCopy}
      aria-disabled={status === 'copying'}
    >
      {copied ? (
        <Check size={14} aria-hidden="true" />
      ) : (
        <Copy size={14} aria-hidden="true" />
      )}
      <span aria-live="polite">
        {copied ? hosting.copied : hosting.copyCommand}
      </span>
    </button>
  )
}

export function InstallCommand({ hosting }: { hosting: SiteCopy['hosting'] }) {
  const { code, status, copyCommand } = useInstallCopy()
  return (
    <section className="m-terminal m-install" aria-labelledby="install-title">
      <div className="m-terminal-top">
        <h2 id="install-title" className="m-terminal-title">
          <Terminal size={14} aria-hidden="true" />
          {hosting.install}
        </h2>
        <CopyButton hosting={hosting} status={status} onCopy={copyCommand} />
      </div>
      <div className="m-terminal-body">
        <p className="m-term-line">
          <span className="m-prompt" aria-hidden="true">
            $
          </span>
          <code ref={code} dir="ltr" translate="no" className="m-install-code">
            {INSTALL_COMMAND}
          </code>
        </p>
      </div>
      <p className="m-terminal-foot m-install-hint" role="status">
        {status === 'manual' ? hosting.manualCopy : hosting.installHint}
      </p>
    </section>
  )
}
