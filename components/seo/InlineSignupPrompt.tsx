import { SignupLink } from '@/components/seo/SignupLink'

interface InlineSignupPromptProps {
  text: string
  toolSlug: string
}

/**
 * One-line signup nudge that sits right under a tool's editor, where people
 * look right after using it. The bigger ConversionCta at the bottom of the
 * page stays; this one catches the people who never scroll that far.
 *
 * It renders on the server while the editor (ssr:false) is still loading, so
 * it can sit under an empty card for a moment. The editors reserve 400px, so
 * it doesn't jump on them; opengraph-preview grows with its results, which
 * already moves everything below it, and its copy doesn't point at output.
 */
export function InlineSignupPrompt({ text, toolSlug }: InlineSignupPromptProps) {
  return (
    <p className="mt-3 px-2 text-sm text-muted-foreground sm:px-0">
      {text}{' '}
      <SignupLink
        toolSlug={toolSlug}
        placement="inline"
        className="whitespace-nowrap rounded-sm font-medium text-primary underline underline-offset-2 transition-colors hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Try Jamdesk free<span aria-hidden="true"> →</span>
      </SignupLink>
    </p>
  )
}
