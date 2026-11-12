'use client'

import type { ReactNode } from 'react'
import { trackEvent } from '@/lib/analytics'
import { signupUrlFromTool } from '@/lib/site'

export type SignupPlacement = 'inline' | 'bottom'

interface SignupLinkProps {
  toolSlug?: string
  /** Fallback label for the event when there's no slug (hub/guide pages). */
  label?: string
  placement: SignupPlacement
  className?: string
  children: ReactNode
}

/**
 * The one signup link every utilities CTA goes through, so the href, the
 * new-tab behaviour and the Plausible event can't drift between placements.
 *
 * Opens in a new tab DELIBERATELY (see conversion-cta.test.tsx): the Plausible
 * XHR would race a same-tab unload, and several tools don't persist what the
 * visitor pasted. `rel="noopener noreferrer"` keeps that safe.
 *
 * The signup URL is identical for every placement, so the dashboard's `from`
 * attribution is unchanged; `placement` on the event tells them apart.
 * Plausible only shows that split once `placement` is added as a custom
 * property in the site's Plausible settings.
 */
export function SignupLink({
  toolSlug,
  label,
  placement,
  className,
  children,
}: SignupLinkProps) {
  return (
    <a
      href={signupUrlFromTool(toolSlug)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        trackEvent('CTA Click', {
          tool: toolSlug ?? label ?? 'utilities',
          placement,
        })
      }
      className={className}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}
