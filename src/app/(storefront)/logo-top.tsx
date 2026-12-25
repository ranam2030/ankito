'use client'

import type { ReactNode } from 'react'

/**
 * A tap on the header's home link always lands at the top. On the home page itself the link
 * goes nowhere new, so without this nothing would move.
 */
export const LogoTop = ({ children }: { children: ReactNode }) => (
  <div
    className="contents"
    onClick={(e) => {
      if ((e.target as Element).closest('a[href="/"]')) scrollTo({ top: 0, behavior: 'smooth' })
    }}
  >
    {children}
  </div>
)
