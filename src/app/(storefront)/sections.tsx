import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { ResolvedSection, SectionId } from '@/sections/registry'
import { ComboList } from './combos/combo-list'
import { NewsletterForm } from './newsletter-form'
import { Reels } from './reels/reels'
import { Countdown } from './countdown'
import { sliderPosters } from './hero-posters'
import { HeroSlider } from './hero-slider'
import { HeroPoster } from './poster'
import { ProductGrid } from './product-grid'
import { PromoBanners } from './promo-banners'
import { ProductImage } from '@/ui/product-image'
import { ScreenshotStrip } from './screenshot-strip'
import { TrustStrip } from './trust-strip'
import type { storefront } from './storefront'

type Ctx = Awaited<ReturnType<typeof storefront>>

type Render = (p: { ctx: Ctx; settings: Record<string, unknown> }) => ReactNode | Promise<ReactNode>
const wrap = 'mx-auto flex w-full max-w-6xl flex-col gap-4 px-4'
// The home page's main headings sit centred, with room to breathe.
const title = 'text-center font-heading text-3xl md:text-4xl'
const more =
  'text-xs font-semibold uppercase tracking-[0.14em] underline decoration-line underline-offset-8'

// A few category tiles share the whole row on a computer; six narrow columns left a gap after them.
const TILE_COLS = ['lg:grid-cols-3', 'lg:grid-cols-4', 'lg:grid-cols-5', 'lg:grid-cols-6'] as const
const tileCols = (n: number) => TILE_COLS[Math.min(Math.max(n, 3), 6) - 3]!

const renderers: Record<SectionId, Render> = {
  newsletter: ({ ctx: { t } }) => (
    <section aria-labelledby="newsletter-title" className={`${wrap} max-w-xl`}>
      <h2 id="newsletter-title" className="font-heading text-2xl">
        {t('newsletter.title')}
      </h2>
      <p className="text-muted">{t('newsletter.text')}</p>
      <NewsletterForm
        labels={{
          contact: t('newsletter.contact'),
          consent: t('newsletter.consent'),
          join: t('newsletter.join'),
          thanks: t('newsletter.thanks'),
        }}
      />
    </section>
  ),
  reels: ({ ctx }) => <Reels ctx={ctx} />,
  combos: ({ ctx }) =>
    ctx.on('combos') &&
    ctx.business.combos.some((c) => c.on) && (
      <section aria-labelledby="combos-title" className={wrap}>
        <h2 id="combos-title" className="font-heading text-2xl">
          {ctx.t('combos.title')}
        </h2>
        <ComboList ctx={ctx} limit={3} />
        <Link href="/combos" className="font-semibold underline">
          {ctx.t('combos.all')}
        </Link>
      </section>
    ),
  'flash-sale': async ({ ctx }) => {
    const { sale, catalog, store, t } = ctx
    if (!sale) return null
    const listed = new Set(sale.items.map((i) => i.productId))
    const products = (await catalog.listProducts(store.id, { status: 'active' }))
      .filter((p) => listed.has(p.id))
      .slice(0, 4)
    return (
      <section aria-labelledby="flash-title" className={wrap}>
        <h2 id="flash-title" className="font-heading text-2xl">
          {sale.name}
        </h2>
        <Countdown
          endsAt={sale.endsAt.toISOString()}
          labels={{ left: t('flash.endsIn'), ended: t('flash.ended') }}
        />
        <ProductGrid products={products} />
        <Link href="/flash-sale" className="font-semibold underline">
          {t('flash.all')}
        </Link>
      </section>
    )
  },
  'promo-banners': () => <PromoBanners />,
  hero: async ({ ctx }) => {
    const { theme, store, design, t } = ctx
    const posters = await sliderPosters(ctx)
    if (posters.length > 0)
      return (
        <>
          {/* The welcome hero carries the page's h1; the slider replacing it keeps one. */}
          <h1 className="sr-only">{store.name}</h1>
          <HeroSlider
            slides={posters.map((p, i) => (
              <HeroPoster key={p.id} d={p.data} priority={i === 0} />
            ))}
            interval={design.heroSlider.interval}
            effect={design.heroSlider.effect}
            labels={{
              region: t('shop.featured'),
              prev: t('shop.prevSlide'),
              next: t('shop.nextSlide'),
              slide: t('shop.slideOf'),
            }}
          />
        </>
      )
    const { Hero } = theme.slots
    return (
      <Hero
        store={store}
        title={store.name}
        sub={`${t('shop.delivery')} · ${t('shop.cod')}`}
        cta={
          <Link
            href="#products"
            className="inline-flex min-h-11 items-center rounded-control bg-button px-6 font-semibold text-button-text"
          >
            {t('shop.shop')}
          </Link>
        }
      />
    )
  },
  'category-nav': ({ ctx: { theme, categories, t } }) => {
    const { CategoryNav } = theme.slots
    return (
      <div className="mx-auto w-full max-w-6xl px-4">
        <CategoryNav categories={categories} allLabel={t('shop.all')} />
      </div>
    )
  },
  'category-tiles': async ({ ctx: { catalog, store, allCategories, imagesOf, t } }) => {
    const tiles = await Promise.all(
      allCategories
        .filter((c) => !c.parentId)
        .map(async (c) => {
          const products = await catalog.listProducts(store.id, {
            status: 'active',
            categoryId: c.id,
          })
          // The tile wears the first photo among the category's own products.
          const image = [...(await imagesOf(products)).values()].flat()[0]
          return { c, n: products.length, image }
        }),
    )
    const shown = tiles.filter((x) => x.n > 0)
    return (
      <section
        aria-labelledby="tiles-title"
        className={`${wrap} gap-8 has-[ul:empty]:hidden md:gap-10`}
      >
        <h2 id="tiles-title" className={title}>
          {t('home.categories')}
        </h2>
        <ul
          className={`grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:gap-x-6 ${tileCols(shown.length)}`}
        >
          {shown.map(({ c, n, image }) => (
            <li key={c.id}>
              <Link href={`/c/${c.slug}`} className="group flex flex-col gap-4">
                <span className="relative block aspect-[4/5] overflow-hidden rounded-card bg-soft">
                  <span className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.04]">
                    {image && <ProductImage image={image} sizes="(min-width: 640px) 33vw, 50vw" />}
                  </span>
                </span>
                <span className="text-center">
                  <span className="block text-sm font-semibold uppercase tracking-[0.14em] group-hover:underline">
                    {c.name}
                  </span>
                  <span className="mt-1 block text-xs text-muted">{t('home.items', { n })}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/search" className={`${more} mx-auto`}>
          {t('shop.all')} →
        </Link>
      </section>
    )
  },
  'product-grid': async ({ ctx: { catalog, store, t } }) => (
    <section id="products" className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 md:gap-10">
      <h2 className={title}>{t('shop.products')}</h2>
      <ProductGrid products={await catalog.listProducts(store.id, { status: 'active' })} />
    </section>
  ),
  // B5: a row per top category that has products, each with "Shop X →".
  'category-rows': async ({ ctx: { catalog, store, allCategories, t }, settings }) => {
    const rows = await Promise.all(
      allCategories
        .filter((c) => !c.parentId)
        .map(async (c) => ({
          c,
          products: (
            await catalog.listProducts(store.id, { status: 'active', categoryId: c.id })
          ).slice(0, settings.count as number),
        })),
    )
    return rows
      .filter((r) => r.products.length > 0)
      .map(({ c, products }) => (
        <section key={c.id} aria-labelledby={`row-${c.id}`} className={wrap}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 id={`row-${c.id}`} className="font-heading text-2xl">
              {c.name}
            </h2>
            <Link href={`/c/${c.slug}`} className="text-sm font-semibold underline">
              {t('home.shopCategory', { name: c.name })}
            </Link>
          </div>
          <ProductGrid products={products} />
        </section>
      ))
  },
  brands: async ({ ctx: { catalog, store, t } }) => {
    const brands = (await catalog.listBrands(store.id)).filter((b) => !b.archived)
    return (
      // Hidden by CSS while there is nothing to show (no brands yet).
      <section aria-labelledby="brands-title" className={`${wrap} has-[ul:empty]:hidden`}>
        <h2 id="brands-title" className="font-heading text-2xl">
          {t('home.brands')}
        </h2>
        <ul className="flex flex-wrap gap-3">
          {brands.map((b) => (
            <li key={b.id}>
              <Link
                href={`/b/${b.slug}`}
                className="flex min-h-14 items-center gap-2 rounded-card border border-line bg-surface px-4 font-semibold"
              >
                {b.logoId && (
                  <span className="relative size-10 overflow-hidden rounded-control">
                    <Image
                      src={`/api/media/${b.logoId}`}
                      alt=""
                      fill
                      sizes="40px"
                      className="object-contain"
                    />
                  </span>
                )}
                {b.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    )
  },
  // B12: owner-named price caps → the filtered product list.
  'budget-bands': ({ ctx: { business, t } }) => (
    <section aria-labelledby="budget-title" className={`${wrap} has-[ul:empty]:hidden`}>
      <h2 id="budget-title" className="font-heading text-2xl">
        {t('home.budget')}
      </h2>
      <ul className="flex flex-wrap gap-3">
        {business.budgetBands.map((b) => (
          <li key={b.max}>
            <Link
              href={`/search?max=${b.max / 100}`}
              className="flex min-h-12 items-center rounded-full bg-button px-5 font-semibold text-button-text"
            >
              {b.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  ),
  promises: ({ ctx: { business, money, t } }) => (
    <section aria-label={t('home.promises')} className="border-y border-line">
      <ul className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 text-center md:grid-cols-3 md:py-12">
        {[
          {
            head: t('shop.delivery'),
            body: business.deliveryZones.map((z) => `${z.label} ${money(z.charge)}`).join(' · '),
          },
          { head: t('home.promiseCod'), body: t('home.promiseCodBody') },
          { head: t('home.promiseHelp'), body: t('home.promiseHelpBody') },
        ].map((p) => (
          <li key={p.head} className="flex flex-col gap-2">
            <span className="font-heading text-xl">{p.head}</span>
            <span className="text-sm text-muted">{p.body}</span>
          </li>
        ))}
      </ul>
    </section>
  ),
  'trust-strip': ({ ctx: { business, t } }) => (
    <div className={wrap}>
      <TrustStrip trust={business.trust} t={t} place="home" />
    </div>
  ),
  'screenshot-reviews': async ({ ctx: { reviews, store, t } }) => {
    const shots = await reviews.screenshots(store.id)
    return (
      <div className={wrap}>
        <ScreenshotStrip shots={shots} labels={{ title: t('shots.shop'), alt: t('shots.alt') }} />
      </div>
    )
  },
}

/** Renders a page's resolved sections in order. */
export const Sections = ({ sections, ctx }: { sections: ResolvedSection[]; ctx: Ctx }) => (
  <div className="flex flex-col gap-14 md:gap-24">
    {sections.map((s, i) => {
      const Section = renderers[s.id]
      return <Section key={`${s.id}-${i}`} ctx={ctx} settings={s.settings} />
    })}
  </div>
)
