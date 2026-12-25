import type { Metadata } from 'next'
import { pageSummary } from '@/modules/pages'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '../../breadcrumbs'
import { origin } from '../../origin'
import { RichText } from '../../rich-text'
import { storefront } from '../../storefront'

type Props = { params: Promise<{ slug: string }> }

const page = async (slug: string) => {
  const { pages, store } = await storefront()
  return (await pages.get(store.id, slug)) ?? notFound()
}

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const p = await page((await params).slug)
  return {
    title: p.title,
    description: pageSummary(p.body),
    alternates: { canonical: `/page/${p.slug}` },
  }
}

export default async function CmsPage({ params }: Props) {
  const p = await page((await params).slug)
  const { t, pages, store } = await storefront()
  return (
    <article>
      <header className="bg-soft px-4 py-10 md:py-16">
        <div className="mx-auto flex max-w-5xl flex-col gap-4">
          <Breadcrumbs
            base={await origin()}
            label={t('list.breadcrumb')}
            items={[
              { name: t('nav.home'), path: '/' },
              { name: p.title, path: `/page/${p.slug}` },
            ]}
          />
          <h1 className="font-heading text-4xl after:mt-5 after:block after:h-1 after:w-14 after:rounded-full after:bg-button md:text-6xl">
            {p.title}
          </h1>
        </div>
      </header>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 md:py-14 lg:grid-cols-[13rem_1fr] lg:gap-16">
        <nav aria-label={t('pages.menu')} className="lg:sticky lg:top-28 lg:self-start">
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:gap-0 lg:px-0">
            {(await pages.published(store.id)).map((o) => (
              <li key={o.id} className="shrink-0">
                <Link
                  href={`/page/${o.slug}`}
                  aria-current={o.slug === p.slug ? 'page' : undefined}
                  className="flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-medium whitespace-nowrap transition-colors hover:border-text aria-[current]:border-text aria-[current]:bg-text aria-[current]:text-bg lg:rounded-none lg:border-0 lg:border-l-2 lg:aria-[current]:bg-transparent lg:aria-[current]:font-semibold lg:aria-[current]:text-text"
                >
                  {o.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex max-w-2xl flex-col gap-5 text-[1.0625rem] [&>h2:first-child]:mt-0 [&>p:first-child]:text-xl">
          <RichText body={p.body} />
        </div>
      </div>
    </article>
  )
}
