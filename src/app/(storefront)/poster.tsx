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

/**
 * The home hero slide: an edge-to-edge colour block in the shop's button colour with the
 * headline large on it, the photo cut in at a slant on the right (photo on top on phones).
 */
export const HeroPoster = ({ d, priority = false }: { d: PosterData; priority?: boolean }) => (
  <div className="grid h-full grid-rows-[minmax(0,1fr)_auto] bg-button text-button-text md:grid-cols-2 md:grid-rows-1 md:items-center">
    <div className="rlc-hero-photo relative overflow-hidden md:order-last md:h-full">
      {d.imageId ? (
        <ProductImage
          image={{ src: `/api/media/${d.imageId}`, color: d.background }}
          sizes="(min-width: 768px) 50vw, 100vw"
          priority={priority}
        />
      ) : (
        <span aria-hidden className="absolute inset-0" style={{ backgroundColor: d.background }} />
      )}
    </div>
    {/* Room under the copy for the slider's dots, which sit on this block. */}
    <div className="rlc-hero-copy flex flex-col items-center gap-4 px-6 pb-16 pt-8 text-center md:mx-auto md:max-w-xl md:items-start md:gap-6 md:px-12 md:py-16 md:text-left">
      <p className="font-heading text-4xl leading-[1.05] md:text-5xl lg:text-6xl xl:text-7xl">
        {d.headline}
      </p>
      <p className="max-w-md text-base md:text-lg">{d.sub}</p>
      <Cta href={d.href} label={d.cta} tone="light" />
    </div>
  </div>
)
