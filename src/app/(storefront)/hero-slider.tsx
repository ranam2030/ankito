'use client'

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Icon } from '@/ui/icon'

type Labels = { region: string; prev: string; next: string; slide: string }

/**
 * B3: server-rendered slides; this only tracks which is active. CSS does the motion
 * (slide = translate, fade = opacity). Autoplay pauses on hover/focus and never runs
 * for visitors who prefer reduced motion.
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
  const [paused, setPaused] = useState(false)
  const go = (i: number) => setActive((i + n) % n)
  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => setActive((a) => (a + 1) % n), interval * 1000)
    return () => clearInterval(timer)
  }, [paused, interval, n])
  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.region}
      data-effect={effect}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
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
          className="inline-flex size-11 items-center justify-center"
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
            className="group inline-flex size-11 items-center justify-center"
          >
            <span className="h-2 w-2 rounded-full bg-current opacity-50 transition-all group-aria-[current]:w-7 group-aria-[current]:opacity-100" />
          </button>
        ))}
        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label={labels.next}
          className="inline-flex size-11 items-center justify-center"
        >
          <Icon name="chevronRight" />
        </button>
      </div>
    </section>
  )
}
