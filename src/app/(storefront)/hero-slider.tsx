'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import { Icon } from '@/ui/icon'

type Labels = { region: string; prev: string; next: string; slide: string }
export type HeroSlide = { id: string; copy: ReactNode; photo: ReactNode }

const round =
  'inline-flex size-12 items-center justify-center rounded-full border border-current/25 transition hover:bg-current/10 active:scale-90 active:bg-current/20'
const card = 'rlc-hero-card relative h-full min-w-0 overflow-hidden rounded-[1.75rem]'
const two = (i: number) => String(i).padStart(2, '0')

/**
 * B3: a Material 3 style carousel. Every slide's photo is a rounded card in one row: the
 * current one wide, the rest narrow strips that open when picked. The words sit beside them.
 * The slides are server-rendered; this only tracks which is active, and CSS does the motion
 * and the timing: the bar on the current card fills over `interval` seconds and the end of
 * that animation turns the slide. So whatever stops the fill (pointer resting on the slider,
 * keyboard focus inside it, reduced motion, a single still poster) stops autoplay.
 */
export const HeroSlider = ({
  slides,
  interval,
  effect,
  labels,
}: {
  slides: HeroSlide[]
  interval: number
  effect: 'slide' | 'fade'
  labels: Labels
}) => {
  const n = slides.length
  const [active, setActive] = useState(0)
  // The first slide is already on screen at load; only later ones animate their words in.
  const [moved, setMoved] = useState(false)
  const go = (i: number) => {
    setActive((i + n) % n)
    setMoved(true)
  }
  const name = (i: number) =>
    labels.slide.replace('{{i}}', String(i + 1)).replace('{{n}}', String(n))
  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.region}
      data-effect={effect}
      data-moved={moved}
      style={{ '--interval': `${interval}s`, '--n': n } as CSSProperties}
      className="rlc-slider w-full overflow-hidden bg-soft"
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-6 md:grid-cols-[5fr_7fr] md:items-center md:gap-12 md:px-8 md:py-12 lg:gap-16">
        <div className="rlc-hero-row flex h-80 md:order-last md:h-[30rem] lg:h-[34rem]">
          {slides.map((s, i) =>
            // A single poster is a still hero: nothing to page through, so nothing to press.
            n === 1 ? (
              <div key={s.id} className={card}>
                <span className="rlc-hero-photo">{s.photo}</span>
              </div>
            ) : (
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-label={name(i)}
                aria-current={i === active ? 'true' : undefined}
                className={card}
              >
                <span className="rlc-hero-photo">{s.photo}</span>
                {i === active && (
                  <span className="absolute inset-x-5 bottom-5 z-10 h-1.5 overflow-hidden rounded-full bg-white/40">
                    <span
                      data-testid="slide-progress"
                      onAnimationEnd={() => go(active + 1)}
                      className="rlc-progress absolute inset-0 rounded-full bg-white"
                    />
                  </span>
                )}
              </button>
            ),
          )}
        </div>
        <div className="flex flex-col items-center gap-8 md:items-start">
          {/* The slides' words share one cell, so the block is as tall as the longest and never jumps. */}
          <div className="grid w-full">
            {slides.map((s, i) => (
              <div
                key={s.id}
                role="group"
                aria-roledescription="slide"
                aria-label={name(i)}
                aria-hidden={i !== active}
                inert={i !== active}
                style={{ '--offset': i - active } as CSSProperties}
                className="rlc-slide col-start-1 row-start-1"
              >
                {s.copy}
              </div>
            ))}
          </div>
          <div data-count={n} className="flex items-center gap-4 data-[count='1']:hidden">
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label={labels.prev}
              className={round}
            >
              <Icon name="chevronLeft" />
            </button>
            <span aria-hidden className="text-sm font-semibold tabular-nums tracking-[0.2em]">
              {two(active + 1)} / {two(n)}
            </span>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label={labels.next}
              className={round}
            >
              <Icon name="chevronRight" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
