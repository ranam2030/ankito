'use client'

import { useState } from 'react'
import { Icon } from '@/ui/icon'

export const CopyLink = ({
  url,
  labels,
}: {
  url: string
  labels: { copy: string; copied: string }
}) => {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      title={labels.copy}
      onClick={() => void navigator.clipboard.writeText(url).then(() => setDone(true))}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line px-3 hover:bg-soft"
    >
      <Icon name={done ? 'check' : 'link'} size={18} />
      {/* The words stay for screen readers; sighted shoppers see them once the link is copied. */}
      <span aria-live="polite" className={done ? '' : 'sr-only'}>
        {done ? labels.copied : labels.copy}
      </span>
    </button>
  )
}
