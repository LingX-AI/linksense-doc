import Image from 'next/image'
import { cn } from '@/lib/cn'

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn('inline-block w-27 shrink-0 px-1.5 py-0.5 align-middle', className)}>
      <Image
        alt="LinkSense"
        src="/brand/linksense-lockup-light.png"
        width={960}
        height={180}
        className="block h-auto w-full dark:hidden"
        loading="eager"
      />
      <Image
        alt="LinkSense"
        src="/brand/linksense-lockup-dark.png"
        width={960}
        height={180}
        className="hidden h-auto w-full dark:block"
        loading="eager"
      />
    </span>
  )
}
