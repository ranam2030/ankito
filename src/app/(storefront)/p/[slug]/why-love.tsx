import type { ImageView } from '@/themes'
import { ProductImage } from '@/ui/product-image'

/** Close crops of the product's own photos beside what the owner listed as its key benefits. */
export const WhyLove = ({
  title,
  benefits,
  shots,
}: {
  title: string
  benefits: string[]
  shots: ImageView[]
}) => (
  <section
    aria-labelledby="love-title"
    className="grid items-center gap-8 border-t border-line pt-10 md:col-span-2 md:grid-cols-2 md:gap-x-14 md:pt-16 lg:gap-x-20"
  >
    {/* Decorative: the same photos are in the gallery, with their controls. */}
    <ul aria-hidden className="grid grid-cols-2 gap-3 empty:hidden">
      {shots.map((s) => (
        <li
          key={s.src}
          className="relative aspect-square overflow-hidden rounded-card bg-soft first:col-span-2 first:aspect-[3/2] even:last:col-span-2 even:last:aspect-[3/2]"
        >
          <span className="absolute inset-0 scale-[1.15]">
            <ProductImage image={s} sizes="(min-width: 768px) 50vw, 100vw" />
          </span>
        </li>
      ))}
    </ul>
    <div className="flex flex-col gap-4">
      <h2 id="love-title" className="font-heading text-3xl md:text-4xl">
        {title}
      </h2>
      <ol className="flex flex-col">
        {benefits.map((b, i) => (
          <li key={b} className="flex gap-4 border-b border-line py-4 text-sm leading-relaxed">
            <span aria-hidden className="font-heading text-lg leading-snug text-muted">
              {String(i + 1).padStart(2, '0')}
            </span>
            {b}
          </li>
        ))}
      </ol>
    </div>
  </section>
)
