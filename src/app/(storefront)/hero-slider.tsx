'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import { Icon } from '@/ui/icon'

type Labels = { region: string; prev: string; next: string; slide: string }

const round =
  'inline-flex size-11 items-center justify-center rounded-full transition hover:bg-current/15 active:scale-90 active:bg-current/25'

/**
 * B3: server-rendered slides; this only tracks which is active. CSS does the motion
 * (slide = translate, fade = opacity) and the timing too: the current dot fills over
 * `interval` seconds and the end of that animation turns the slide. So whatever stops
 * the fill (pointer resting on the slider, keyboard focus inside it, reduced motion,
 * a single still poster) stops autoplay, and it picks up where it left off.
 */
export const HeroSlider = ({
  slides,
  interval,
  effect,
  labels,
}: {
  slides: ReactNode[]
  interval: number
  effect: 'slide' | 'fade'
  labels: Labels
}) => {
  const n = slides.length
  const [active, setActive] = useState(0)
  // The first slide is already on screen at load; only later ones animate their copy in.
  const [moved, setMoved] = useState(false)
  const go = (i: number) => {
    setActive((i + n) % n)
    setMoved(true)
  }
  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.region}
      data-effect={effect}
      data-moved={moved}
      style={{ '--interval': `${interval}s` } as CSSProperties}
      className="rlc-slider relative w-full overflow-hidden"
    >
      <div className="relative h-[38rem] overflow-hidden md:h-[36rem] lg:h-[42rem]">
        {slides.map((s, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={labels.slide.replace('{{i}}', String(i + 1)).replace('{{n}}', String(n))}
            aria-hidden={i !== active}
            inert={i !== active}
            style={{ '--offset': i - active } as CSSProperties}
            className="rlc-slide absolute inset-0"
          >
            {s}
          </div>
        ))}
      </div>
      {/* A single poster is a still hero: nothing to page through. The dots sit on the slide's colour block. */}
      <div
        data-count={n}
        className="absolute inset-x-0 bottom-1 flex items-center justify-center text-button-text data-[count='1']:hidden md:right-1/2"
      >
        <button
          type="button"
          onClick={() => go(active - 1)}
          aria-label={labels.prev}
          className={round}
        >
          <Icon name="chevronLeft" />
        </button>
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={labels.slide.replace('{{i}}', String(i + 1)).replace('{{n}}', String(n))}
            aria-current={i === active ? 'true' : undefined}
            className="group inline-flex h-11 items-center justify-center px-1.5"
          >
            <span className="rlc-dot relative h-1.5 w-2.5 overflow-hidden rounded-full bg-current/45 group-aria-[current]:w-10">
              {i === active && (
                <span
                  data-testid="slide-progress"
                  onAnimationEnd={() => go(active + 1)}
                  className="rlc-progress absolute inset-0 rounded-full bg-current"
                />
              )}
            </span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label={labels.next}
          className={round}
        >
          <Icon name="chevronRight" />
        </button>
      </div>
    </section>
  )
}
