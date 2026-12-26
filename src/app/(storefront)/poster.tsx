import Link from 'next/link'
import type { BannerData } from '@/modules/promotions'
import { ProductImage } from '@/ui/product-image'

type PosterData = Extract<BannerData, { kind: 'poster' }>

const tones = {
  button: 'bg-button text-button-text',
  // Over a photo or a colour block: a white pill reads on anything.
  light: 'bg-white text-neutral-900',
}

export const Cta = ({
  href,
  label,
  tone = 'button',
}: {
  href: string
  label: string
  tone?: keyof typeof tones
}) =>
  label && (
    <Link
      href={href || '/'}
      className={`group/cta inline-flex min-h-12 w-fit items-center gap-3 rounded-control px-8 text-sm font-semibold uppercase tracking-[0.14em] ${tones[tone]}`}
    >
      {label}
      <span aria-hidden className="transition-transform group-hover/cta:translate-x-1.5">
        →
      </span>
    </Link>
  )

/** A poster banner: headline card over a colour or photo. Used in the banner list and the hero slider. */
export const Poster = ({ d, priority = false }: { d: PosterData; priority?: boolean }) => (
  <div
    className="relative h-full overflow-hidden rounded-card px-6 py-12 text-white md:px-12 md:py-20"
    style={{ backgroundColor: d.background }}
  >
    {d.imageId && (
      <ProductImage
        image={{ src: `/api/media/${d.imageId}`, color: d.background }}
        sizes="100vw"
        priority={priority}
      />
    )}
    <div className="relative flex max-w-xl flex-col gap-3 rounded-card bg-black/55 p-5">
      <p className="font-heading text-3xl md:text-5xl">{d.headline}</p>
      <p>{d.sub}</p>
      <Cta href={d.href} label={d.cta} />
    </div>
  </div>
)

/** A hero slide's words: headline, a line under it and the button. */
export const HeroCopy = ({ d }: { d: PosterData }) => (
  <div className="rlc-hero-copy flex flex-col items-center gap-4 text-center md:items-start md:gap-6 md:text-left">
    <p className="font-heading text-4xl leading-[1.05] md:text-5xl lg:text-6xl">{d.headline}</p>
    <p className="max-w-md text-base text-muted md:text-lg">{d.sub}</p>
    <Cta href={d.href} label={d.cta} />
  </div>
)

/** A hero slide's photo (or its colour, without one), filling the card it sits in. */
export const HeroPhoto = ({ d, priority = false }: { d: PosterData; priority?: boolean }) =>
  d.imageId ? (
    <ProductImage
      image={{ src: `/api/media/${d.imageId}`, color: d.background }}
      sizes="(min-width: 768px) 50vw, 100vw"
      priority={priority}
    />
  ) : (
    <span aria-hidden className="absolute inset-0" style={{ backgroundColor: d.background }} />
  )
