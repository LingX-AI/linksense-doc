'use client'

import { useRef, type ComponentRef } from 'react'
import { LoaderCircle } from 'lucide-react'
// Register translations before the custom elements upgrade server-rendered HTML.
import 'media-chrome/lang/zh-CN.js'
import {
  MediaController,
  MediaControlBar,
  MediaErrorDialog,
  MediaFullscreenButton,
  MediaLoadingIndicator,
  MediaMuteButton,
  MediaPlayButton,
  MediaTimeDisplay,
  MediaTimeRange,
} from 'media-chrome/react'
import { T } from './bilingual'
import { useLang } from './lang'

export function DemoVideo({
  poster,
  src,
  duration,
  captionZh,
  captionEn,
}: {
  poster: string
  src: string
  duration: number
  captionZh: string
  captionEn: string
}) {
  const overlayButton = useRef<ComponentRef<typeof MediaPlayButton>>(null)
  const playButton = useRef<ComponentRef<typeof MediaPlayButton>>(null)
  const { lang } = useLang()

  return (
    <figure className="ls-demo-media">
      <figcaption className="sr-only">
        <T zh={captionZh} en={captionEn} />
      </figcaption>
      <MediaController
        className="ls-demo-screen"
        lang={lang === 'en' ? 'en' : 'zh-CN'}
        autohide="3"
        defaultDuration={duration}
        defaultStreamType="on-demand"
        ref={(controller) => {
          if (controller?.parentElement) {
            controller.fullscreenElement = controller.parentElement
          }
        }}
      >
        <video
          slot="media"
          aria-label={lang === 'en' ? captionEn : captionZh}
          src={src}
          poster={poster}
          preload="none"
          playsInline
          tabIndex={-1}
          onPlay={() => {
            if (document.activeElement === overlayButton.current) {
              playButton.current?.focus({ preventScroll: true })
            }
          }}
        />
        <MediaPlayButton
          slot="centered-chrome"
          className="ls-demo-start"
          ref={overlayButton}
          noTooltip
        />
        <MediaLoadingIndicator slot="centered-chrome">
          <LoaderCircle
            slot="icon"
            className="ls-demo-spinner motion-safe:animate-spin"
            aria-hidden="true"
          />
        </MediaLoadingIndicator>
        <MediaErrorDialog slot="dialog" />
        <MediaControlBar className="ls-demo-controls">
          <MediaPlayButton ref={playButton} />
          <MediaTimeRange />
          <MediaTimeDisplay showDuration noToggle />
          <MediaMuteButton />
          <MediaFullscreenButton />
        </MediaControlBar>
      </MediaController>
    </figure>
  )
}
