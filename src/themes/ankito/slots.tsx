import Link from 'next/link'
import { BrandLogo } from '@/ui/brand-logo'
import { CardRating, ProductBadges, StockLeft } from '@/ui/product-badges'
import { ProductImage } from '@/ui/product-image'
import type { Slots } from '../_contract'

const initial = (name: string) => name.trim().charAt(0).toUpperCase()

export const Header: Slots['Header'] = ({ store, categories, actions }) => (
  <header className="rlc-header sticky top-0 z-20 border-b border-line bg-header text-header-text">
    <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2">
      <Link
        data-show-name={String(store.showName)}
        href="/"
        className="flex min-h-11 items-center gap-2 font-heading text-2xl"
      >
        <BrandLogo
          src={store.logo}
          fallback={
            <span
              aria-hidden
              className="inline-flex size-10 items-center justify-center rounded-full bg-button text-lg text-button-text"
            >
              {initial(store.name)}
            </span>
          }
        />
        <span className="rlc-brand-name">{store.name}</span>
      </Link>
      <nav
        aria-label="Categories"
        className="hidden flex-1 justify-center gap-4 text-xs font-semibold uppercase tracking-[0.14em] md:flex"
      >
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/c/${c.slug}`}
            className="px-2 py-3 underline-offset-8 hover:underline"
          >
            {c.name}
          </Link>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-1 md:ml-0">{actions}</div>
    </div>
  </header>
)

export const Hero: Slots['Hero'] = ({ store, title, sub, cta }) => (
  <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-2 md:py-16">
    <div className="flex flex-col gap-5">
      <p className="w-fit rounded-full bg-soft px-3 py-1 text-sm font-semibold">{sub}</p>
      <h1 className="font-heading text-4xl leading-tight md:text-6xl">{title}</h1>
      {cta}
    </div>
    <div
      aria-hidden
      className="flex aspect-[4/3] items-center justify-center rounded-card bg-soft font-heading text-8xl text-muted"
    >
      {initial(store.name)}
    </div>
  </section>
)

// The photo is the card here: the words sit bare underneath, whatever card style is picked.
export const ProductCard: Slots['ProductCard'] = ({ product, action, labels }) => (
  <article data-bare className="rlc-card group relative flex h-full flex-col">
    {/* Duplicate of the title link: hidden from AT and tab order to avoid a nameless link. */}
    <Link
      href={`/p/${product.slug}`}
      aria-hidden
      tabIndex={-1}
      className="relative z-10 block overflow-hidden rounded-card transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-xl"
    >
      <span className="rlc-media relative flex aspect-square items-center justify-center bg-soft font-heading text-5xl text-muted">
        {product.image ? (
          <ProductImage image={product.image} sizes="(min-width: 768px) 25vw, 50vw" />
        ) : (
          initial(product.name)
        )}
      </span>
      <ProductBadges badges={product.badges} className="absolute left-3 top-3" />
    </Link>
    <div className="flex flex-1 flex-col gap-1.5 pt-4">
      <Link
        href={`/p/${product.slug}`}
        className="after:absolute after:inset-0 font-semibold leading-snug group-hover:underline"
      >
        {product.name}
      </Link>
      <CardRating rating={product.rating} />
      <p className="flex items-baseline gap-2">
        <span className="text-lg font-semibold">{product.price}</span>
        {product.compareAt && <s className="text-sm text-muted">{product.compareAt}</s>}
      </p>
      <div className="mt-auto pt-1">
        <StockLeft n={product.left} label={labels.left} />
        {product.inStock ? (
          <div className="relative z-10">{action}</div>
        ) : (
          <p className="rlc-note" data-tone="danger">
            {labels.soldOut}
          </p>
        )}
      </div>
    </div>
  </article>
)
