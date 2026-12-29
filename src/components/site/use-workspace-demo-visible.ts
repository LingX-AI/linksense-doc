import { useEffect, useState, type RefObject } from 'react'

export function useWorkspaceDemoVisible(
  workspace: RefObject<HTMLElement | null>,
) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const board = workspace.current
    if (!board) return
    let visible = typeof IntersectionObserver === 'undefined'
    const syncVisibility = () => setInView(visible && !document.hidden)
    const observer = visible
      ? null
      : new IntersectionObserver(
          ([entry]) => {
            visible = Boolean(
              entry?.isIntersecting && entry.intersectionRatio >= 0.5,
            )
            syncVisibility()
          },
          { threshold: 0.5 },
        )
    observer?.observe(board)
    document.addEventListener('visibilitychange', syncVisibility)
    const frame = window.requestAnimationFrame(syncVisibility)
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', syncVisibility)
      window.cancelAnimationFrame(frame)
    }
  }, [workspace])

  return inView
}
