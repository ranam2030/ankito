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
import { HeroCopy, HeroPhoto } from './poster'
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
const title =
  'text-center font-heading text-4xl after:mx-auto after:mt-4 after:block after:h-1 after:w-14 after:rounded-full after:bg-button md:text-5xl'
const more =
  'text-xs font-semibold uppercase tracking-[0.14em] underline decoration-line underline-offset-8'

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
            slides={posters.map((p, i) => ({
              id: p.id,
              copy: <HeroCopy d={p.data} />,
              photo: <HeroPhoto d={p.data} priority={i === 0} />,
            }))}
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
          // The tile wears the first photo among the category's own products; the next few
          // products' photos peek out when the tile opens.
          const [image, ...more] = [...(await imagesOf(products)).values()].flatMap((l) =>
            l.slice(0, 1),
          )
          return { c, n: products.length, image, peek: more.slice(0, 3) }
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
        {/* On a computer the tiles share one row and the one under the pointer (or focus) opens
            wider, showing a few of its products; phones keep a two-column grid. */}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-6 lg:flex lg:gap-4">
          {shown.map(({ c, n, image, peek }) => (
            <li
              key={c.id}
              className="max-sm:last:odd:col-span-2 lg:min-w-0 lg:flex-1 lg:transition-[flex-grow] lg:duration-500 lg:ease-out lg:focus-within:flex-[2] lg:hover:flex-[2]"
            >
              {/* The name is written on the photo, over a dark fade, so each tile reads as a poster. */}
              <Link
                href={`/c/${c.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden max-sm:[li:last-child:nth-child(odd)>&]:aspect-[8/5] rounded-card bg-neutral-800 text-white transition-transform active:scale-[0.97] lg:aspect-auto lg:h-[30rem]"
              >
                <span className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.07]">
                  {image && <ProductImage image={image} sizes="(min-width: 640px) 33vw, 50vw" />}
                </span>
                <span
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent"
                />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-6">
                  <span>
                    <span className="block font-heading text-xl leading-tight md:text-3xl">
                      {c.name}
                    </span>
                    <span className="mt-1.5 block text-xs font-semibold uppercase tracking-[0.14em]">
                      {t('home.items', { n })}
                    </span>
                    <span
                      aria-hidden
                      className="hidden items-center gap-2 overflow-hidden transition-all duration-500 lg:flex lg:max-h-0 lg:opacity-0 lg:group-hover:mt-4 lg:group-hover:max-h-14 lg:group-hover:opacity-100 lg:group-focus-visible:mt-4 lg:group-focus-visible:max-h-14 lg:group-focus-visible:opacity-100"
                    >
                      {peek.map((p) => (
                        <span
                          key={p.src}
                          className="relative size-12 shrink-0 overflow-hidden rounded-full border-2 border-white"
                        >
                          <ProductImage image={p} sizes="48px" />
                        </span>
                      ))}
                      <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.14em]">
                        {t('shop.shop')}
                      </span>
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="hidden size-11 shrink-0 items-center justify-center rounded-full bg-white text-lg text-neutral-900 transition-transform duration-300 group-hover:-rotate-45 md:inline-flex"
                  >
                    →
                  </span>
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
    // A tinted band from edge to edge sets the products apart from the sections around them.
    <section id="products" className="bg-soft py-14 md:py-20">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 md:gap-12">
        <h2 className={title}>{t('shop.products')}</h2>
        <ProductGrid products={await catalog.listProducts(store.id, { status: 'active' })} />
      </div>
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
  // A ticker: the promises run across a dark strip, tucked under the hero when it follows one.
  promises: ({ ctx: { business, money, t } }) => {
    const row = 'flex min-w-[100vw] shrink-0 items-center justify-around gap-10 px-5'
    const items = [
      {
        head: t('shop.delivery'),
        body: business.deliveryZones.map((z) => `${z.label} ${money(z.charge)}`).join(' · '),
      },
      { head: t('home.promiseCod'), body: t('home.promiseCodBody') },
      { head: t('home.promiseHelp'), body: t('home.promiseHelpBody') },
    ].map((p) => (
      <li key={p.head} className="flex items-baseline gap-3 whitespace-nowrap text-sm">
        <span aria-hidden>✦</span>
        <span className="font-semibold uppercase tracking-[0.14em]">{p.head}</span>
        <span>{p.body}</span>
      </li>
    ))
    return (
      <section
        aria-label={t('home.promises')}
        className="rlc-ticker overflow-hidden bg-text py-4 text-bg [.rlc-slider+&]:-mt-14 md:[.rlc-slider+&]:-mt-24"
      >
        <div className="rlc-ticker-track flex w-max">
          <ul className={row}>{items}</ul>
          {/* The same row again, so the strip loops without a gap; read out once only. */}
          <ul aria-hidden className={row}>
            {items}
          </ul>
        </div>
      </section>
    )
  },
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
