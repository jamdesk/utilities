import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import { describe, it, expect, afterEach, vi } from 'vitest'
import { InlineSignupPrompt } from '@/components/seo/InlineSignupPrompt'
import { ConversionCta } from '@/components/seo/ConversionCta'
import { tools } from '@/lib/tools'

afterEach(() => {
  cleanup()
  delete window.plausible
})

describe('InlineSignupPrompt', () => {
  it('links to signup with the same tool attribution as the bottom CTA', () => {
    render(
      <>
        <InlineSignupPrompt text="Diagram looks right?" toolSlug="mermaid-editor" />
        <ConversionCta text="T" description="D" toolSlug="mermaid-editor" />
      </>,
    )
    const [inline, bottom] = screen.getAllByRole('link')
    expect(inline.textContent).toContain('Try Jamdesk free')
    const href = inline.getAttribute('href') ?? ''

    expect(href).toContain('dashboard.jamdesk.com/signup')
    expect(href).toContain('from=%2Futilities%2Fmermaid-editor')
    expect(href).toBe(bottom.getAttribute('href'))
  })

  it('hides the arrow from screen readers', () => {
    render(<InlineSignupPrompt text="T" toolSlug="mdx-viewer" />)
    const arrow = screen.getByText('→')
    expect(arrow.getAttribute('aria-hidden')).toBe('true')
  })

  it('opens in a new tab like the bottom CTA', () => {
    render(<InlineSignupPrompt text="T" toolSlug="mdx-viewer" />)
    const link = screen.getByRole('link')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
  })

  it('tags the click as the inline placement', () => {
    const mock = vi.fn()
    window.plausible = mock
    render(<InlineSignupPrompt text="T" toolSlug="mdx-viewer" />)
    fireEvent.click(screen.getByRole('link'))
    expect(mock).toHaveBeenCalledWith('CTA Click', {
      props: { tool: 'mdx-viewer', placement: 'inline' },
    })
  })

  it('tags the bottom CTA click so the two can be compared', () => {
    const mock = vi.fn()
    window.plausible = mock
    render(<ConversionCta text="T" description="D" toolSlug="mdx-viewer" />)
    fireEvent.click(screen.getByRole('link'))
    expect(mock).toHaveBeenCalledWith('CTA Click', {
      props: { tool: 'mdx-viewer', placement: 'bottom' },
    })
  })
})

describe('inline prompt copy', () => {
  // Words the owner treats as marketing filler; keep the line plain.
  // Stems, so 'seamlessly', 'unlocks' and 'beautifully' are caught too.
  const BANNED = /\b(seamless|effortless|unlock|supercharg|leverag|empower|streamlin|robust|elevat|powerful|beautiful|perfect)\w*/i

  it('every tool has a short, plain prompt of one or two sentences', () => {
    for (const tool of tools) {
      const text = tool.inlinePrompt
      expect(text, tool.slug).toBeTruthy()
      expect(text.length, tool.slug).toBeLessThanOrEqual(100)
      expect(text, tool.slug).not.toMatch(/[—–]/)
      expect(text, tool.slug).not.toMatch(BANNED)
      expect(text, tool.slug).toContain('Jamdesk')
      const sentences = text.split(/[.?!](?:\s|$)/).filter(Boolean)
      expect(sentences.length, tool.slug).toBeLessThanOrEqual(2)
    }
  })

  it('keeps the same plain-language rule on the bottom CTA copy', () => {
    for (const tool of tools) {
      expect(tool.ctaText, tool.slug).not.toMatch(BANNED)
      expect(tool.ctaDescription, tool.slug).not.toMatch(BANNED)
    }
  })

  // opengraph-preview is the only tool that loads with no sample output
  // (lib/samples only supplies its input placeholder), so its prompt can't
  // say "this" about a result that isn't there yet. Add a slug here if
  // another tool starts empty.
  it('does not point at output on tools that start empty', () => {
    for (const slug of ['opengraph-preview']) {
      const tool = tools.find((t) => t.slug === slug)
      expect(tool?.inlinePrompt, slug).not.toMatch(/\b(this|these|that|here)\b/i)
    }
  })
})
