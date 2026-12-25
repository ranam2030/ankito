import { parseBody, parseInline } from '@/modules/pages'

// Owner text is rendered as React text nodes only — no HTML from the database ever reaches the page.
const Inline = ({ text }: { text: string }) =>
  parseInline(text).map((r, i) =>
    r.href ? (
      <a key={i} href={r.href} className="font-semibold underline underline-offset-4">
        {r.text}
      </a>
    ) : r.bold ? (
      <strong key={i}>{r.text}</strong>
    ) : (
      r.text
    ),
  )

/** J8/B14: the simple formatting of pages and blog posts (## headings, - lists, **bold**, [links](/)). */
export const RichText = ({ body }: { body: string }) =>
  parseBody(body).map((b, i) =>
    b.kind === 'ul' ? (
      <ul key={i} className="flex list-disc flex-col gap-2 pl-6 marker:text-muted">
        {b.items.map((it, j) => (
          <li key={j}>
            <Inline text={it} />
          </li>
        ))}
      </ul>
    ) : b.kind === 'p' ? (
      <p key={i} className="leading-relaxed">
        <Inline text={b.text} />
      </p>
    ) : b.kind === 'h2' ? (
      <h2 key={i} className="mt-4 font-heading text-2xl md:text-3xl">
        <Inline text={b.text} />
      </h2>
    ) : (
      <h3 key={i} className="mt-2 font-heading text-xl">
        <Inline text={b.text} />
      </h3>
    ),
  )
