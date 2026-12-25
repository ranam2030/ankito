import { Icon } from '@/ui/icon'
import { CopyLink } from './copy-link'

type Labels = Record<'share' | 'facebook' | 'whatsapp' | 'messenger' | 'copy' | 'copied', string>

const round =
  'inline-flex size-11 items-center justify-center rounded-full border border-line hover:bg-soft'

/** A12: one quiet Share button; the share links (no third-party scripts) and copy link open from it. */
export const Share = ({ url, labels }: { url: string; labels: Labels }) => {
  const u = encodeURIComponent(url)
  const links = [
    ['facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ['whatsapp', `https://wa.me/?text=${u}`],
    ['messenger', `fb-messenger://share/?link=${u}`],
  ] as const
  return (
    <div role="group" aria-label={labels.share} className="text-sm">
      <details className="group">
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold [&::-webkit-details-marker]:hidden">
          <Icon name="share" size={18} />
          {labels.share}
        </summary>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {links.map(([k, href]) => (
            <a
              key={k}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={labels[k]}
              title={labels[k]}
              className={round}
            >
              <Icon name={k} size={18} />
            </a>
          ))}
          <CopyLink url={url} labels={{ copy: labels.copy, copied: labels.copied }} />
        </div>
      </details>
    </div>
  )
}
