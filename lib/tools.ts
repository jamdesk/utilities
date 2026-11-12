import { toolSeoContent } from './tool-seo-content'

export interface Tool {
  slug: string
  name: string
  description: string
  icon: string
  seoTitle: string
  seoDescription: string
  /** Subject phrase used in body prose, e.g. "The MDX Viewer" — hand-tuned so grammar reads naturally with "is free and open source, and runs entirely…". */
  seoSubject: string
  ctaText: string
  ctaDescription: string
  /**
   * Signup nudge shown right under the tool's editor (see InlineSignupPrompt).
   * Written to someone who just used the tool: plain and conversational, one
   * or two short sentences, no em dashes. Don't refer to "this" output on a
   * tool that starts empty (opengraph-preview has no sample). Claims must be
   * ones the bottom CTA (ctaDescription) or Jamdesk's own docs already make.
   */
  inlinePrompt: string
  /** True when the tool calls a Jamdesk API route instead of running fully client-side. Drives the hero badge and OpenSourceNote copy. */
  serverSide?: boolean
  /** Optional explicit ordering for the Related Tools section. If omitted, falls back to prefix-based grouping. */
  relatedSlugs?: string[]
  /** Optional per-tool facts surfaced in llms.txt. Each item is a standalone quotable sentence. */
  llmsFacts?: string[]
}

/**
 * Single shared review date. Bump when any tool's content materially changes.
 * Must be a valid ISO `YYYY-MM-DD` so `new Date(LAST_REVIEWED)` parses as UTC midnight
 * — relied on by Last-Modified header, sitemap lastmod, and JSON-LD dateModified.
 */
export const LAST_REVIEWED = '2026-08-21'

if (!/^\d{4}-\d{2}-\d{2}$/.test(LAST_REVIEWED) || isNaN(Date.parse(LAST_REVIEWED))) {
  throw new Error(`LAST_REVIEWED must be valid YYYY-MM-DD: got "${LAST_REVIEWED}"`)
}

/**
 * Human-readable form of LAST_REVIEWED, computed once at module load. Pinned to
 * `en-US` + UTC so SSR output matches across environments and never depends on
 * the request's locale or timezone.
 */
export const LAST_REVIEWED_FORMATTED = new Date(
  LAST_REVIEWED + 'T00:00:00Z',
).toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

export const tools: Tool[] = [
  {
    slug: 'mdx-formatter',
    name: 'MDX Formatter',
    description: 'Format and beautify MDX files',
    icon: '⚡',
    seoTitle: 'MDX Formatter — Free Online MDX Beautifier | Jamdesk',
    seoDescription:
      'Format and beautify MDX files online. Free, open source, client-side. Handles frontmatter, JSX components, and markdown.',
    seoSubject: 'The MDX Formatter',
    ctaText: 'Deploy formatted MDX as live docs',
    ctaDescription: 'Push your MDX to Jamdesk and it goes live as a docs site.',
    inlinePrompt:
      'Jamdesk publishes MDX like this as a docs site and checks the syntax on every deploy.',
    llmsFacts: [
      'Uses Prettier 3.x with the official MDX parser.',
      'Handles frontmatter, JSX components, and Markdown in a single pass.',
      'Runs entirely in the browser — input is never uploaded.',
      'Apache 2.0 licensed; full source on GitHub.',
    ],
  },
  {
    slug: 'mdx-validator',
    name: 'MDX Validator',
    description: 'Check MDX for syntax errors',
    icon: '✓',
    seoTitle: 'MDX Validator — Free Online MDX Syntax Checker | Jamdesk',
    seoDescription:
      'Validate MDX files online. Catch unclosed JSX tags, mismatched components, and broken expressions. Free, open source, client-side.',
    seoSubject: 'The MDX Validator',
    ctaText: 'Validate MDX on every deploy',
    ctaDescription:
      'Jamdesk validates your MDX automatically, so broken docs never ship.',
    inlinePrompt:
      "A broken tag fails the Jamdesk build, so it doesn't reach your live docs.",
    llmsFacts: [
      'Uses the remark-mdx parser — the same parser as Next.js, Docusaurus, and Astro.',
      'If a file passes validation here, it compiles in your project.',
      'All validation runs client-side; nothing is uploaded.',
      'Apache 2.0 licensed; full source on GitHub.',
    ],
  },
  {
    slug: 'mdx-viewer',
    name: 'MDX Viewer',
    description: 'Preview rendered MDX output',
    icon: '👁',
    seoTitle: 'MDX Viewer — Free Online MDX Preview | Jamdesk',
    seoDescription:
      'Preview rendered MDX output online with live updating. See how your MDX looks with component stubs. Free, open source, client-side.',
    seoSubject: 'The MDX Viewer',
    ctaText: 'See this on a real docs site',
    ctaDescription: 'Jamdesk turns MDX files into a hosted docs site.',
    inlinePrompt:
      'This is a plain preview. Jamdesk publishes the same MDX as a full, styled docs site.',
    llmsFacts: [
      'Renders a live preview of MDX with JSX components shown as labeled stubs.',
      'No component implementations needed — preview structure without your component library.',
      'Runs entirely in the browser; input is never uploaded.',
      'Apache 2.0 licensed; full source on GitHub.',
    ],
  },
  {
    slug: 'mdx-to-markdown',
    name: 'MDX to Markdown',
    description: 'Strip JSX, get clean Markdown',
    icon: '↓',
    seoTitle: 'MDX to Markdown Converter — Free Online Tool | Jamdesk',
    seoDescription:
      'Convert MDX to clean Markdown. Strip JSX components, imports, and exports. Free, open source, client-side.',
    seoSubject: 'The MDX to Markdown converter',
    ctaText: 'Jamdesk supports MDX natively',
    ctaDescription: 'No conversion needed. Jamdesk renders MDX as-is.',
    inlinePrompt:
      "If you're converting because your docs tool can't read MDX, Jamdesk reads it as-is.",
    relatedSlugs: ['markdown-to-html', 'mdx-validator', 'mdx-viewer'],
    llmsFacts: [
      'Strips JSX components, imports, and exports while preserving Markdown content.',
      'Output is standard Markdown that works in any renderer (GitHub, GitLab, VS Code).',
      'Runs entirely in the browser; input is never uploaded.',
      'Apache 2.0 licensed; full source on GitHub.',
    ],
  },
  {
    slug: 'html-to-mdx',
    name: 'HTML to MDX',
    description: 'Convert HTML to clean MDX-ready Markdown',
    icon: '↑',
    seoTitle: 'HTML to MDX Converter — Free Online Tool | Jamdesk',
    seoDescription:
      'Convert HTML to MDX-compatible Markdown online. Migrate from Notion, Confluence, WordPress. Preserves markup as raw HTML. Free, open source, client-side.',
    seoSubject: 'The HTML to MDX converter',
    ctaText: 'Publish converted MDX as live docs',
    ctaDescription:
      'Jamdesk renders MDX natively — no further conversion needed.',
    inlinePrompt:
      "Moving off an old docs site? Jamdesk can host these pages once you've tidied up the MDX.",
    relatedSlugs: ['mdx-to-markdown', 'markdown-to-html', 'mdx-formatter'],
    llmsFacts: [
      'Uses rehype-parse + rehype-remark to convert HTML to MDX-ready Markdown.',
      'Markup that does not round-trip cleanly is preserved as raw HTML, which is valid MDX.',
      'Useful for migrating from Notion, Confluence, WordPress, or any HTML source.',
      'Runs entirely in the browser; input is never uploaded.',
      'Apache 2.0 licensed; full source on GitHub.',
    ],
  },
  {
    slug: 'markdown-to-html',
    name: 'Markdown to HTML',
    description: 'Convert Markdown to clean HTML',
    icon: '🔄',
    seoTitle: 'Markdown to HTML Converter — Free Online Tool | Jamdesk',
    seoDescription:
      'Convert Markdown to clean HTML online. Handles headings, lists, code blocks, links, and images. Free, open source, client-side.',
    seoSubject: 'The Markdown to HTML converter',
    ctaText: 'Publish Markdown as live documentation',
    ctaDescription:
      'Jamdesk turns your Markdown and MDX files into a docs site.',
    inlinePrompt:
      'Jamdesk turns a folder of Markdown or MDX files into a docs site, no HTML step needed.',
    relatedSlugs: ['mdx-to-markdown', 'markdown-table-generator', 'mdx-viewer'],
    llmsFacts: [
      'Uses remark-rehype to produce clean, semantic HTML5.',
      'Output has no inline styles or framework classes — suitable for CMS, email, static sites.',
      'Runs entirely in the browser; input is never uploaded.',
      'Apache 2.0 licensed; full source on GitHub.',
    ],
  },
  {
    slug: 'yaml-validator',
    name: 'YAML Validator',
    description: 'Validate YAML syntax and find errors',
    icon: '📋',
    seoTitle: 'YAML Validator — Free Online YAML Syntax Checker | Jamdesk',
    seoDescription:
      'Validate YAML online. Catch syntax errors, duplicate keys, and indentation issues. Shows parsed output as JSON. Free, open source, client-side.',
    seoSubject: 'The YAML Validator',
    ctaText: 'YAML frontmatter powers your docs',
    ctaDescription:
      'Jamdesk validates frontmatter automatically when you deploy documentation.',
    inlinePrompt:
      'Writing YAML frontmatter for docs? Jamdesk checks it on every deploy before anything goes live.',
    llmsFacts: [
      'Catches duplicate keys at any nesting level (yaml package strict mode).',
      'Flags tabs in indentation; YAML requires spaces.',
      'Displays parsed output as JSON for verification.',
      'Runs entirely in the browser; input is never uploaded.',
      'Apache 2.0 licensed; full source on GitHub.',
    ],
  },
  {
    slug: 'json-yaml-converter',
    name: 'JSON ↔ YAML',
    description: 'Convert between JSON and YAML',
    icon: '⇄',
    seoTitle: 'JSON to YAML / YAML to JSON Converter — Free Online | Jamdesk',
    seoDescription:
      'Convert JSON to YAML and YAML to JSON online. Bidirectional conversion with error detection. Free, open source, client-side.',
    seoSubject: 'The JSON ↔ YAML converter',
    ctaText: 'Config files power your docs',
    ctaDescription:
      'Jamdesk handles JSON and YAML configuration natively.',
    inlinePrompt:
      'Jamdesk sites keep config in one docs.json file, with YAML frontmatter on each page.',
    llmsFacts: [
      'Bidirectional: JSON to YAML and YAML to JSON.',
      'Lossless for standard types (string, number, boolean, array, object).',
      'YAML comments and anchors are not preserved when converting to JSON (JSON has no equivalent).',
      'Runs entirely in the browser; input is never uploaded.',
      'Apache 2.0 licensed; full source on GitHub.',
    ],
  },
  {
    slug: 'markdown-table-generator',
    name: 'Markdown Table Generator',
    description: 'Convert CSV or TSV to Markdown tables',
    icon: '📊',
    seoTitle: 'Markdown Table Generator — Free Online CSV to Table | Jamdesk',
    seoDescription:
      'Generate Markdown tables from CSV or TSV data. Paste spreadsheet data, get a formatted Markdown table. Free, open source, client-side.',
    seoSubject: 'The Markdown Table Generator',
    ctaText: 'Tables look great in Jamdesk docs',
    ctaDescription:
      'Jamdesk renders Markdown tables with responsive styling and dark mode support.',
    inlinePrompt:
      "Paste this table into a Jamdesk docs page and it's styled for dark mode and small screens.",
    llmsFacts: [
      'Accepts CSV (comma-separated) or TSV (tab-separated) input.',
      'Pipe characters in cells are escaped automatically.',
      'Compatible with paste-from-Excel / Google Sheets (TSV mode).',
      'Runs entirely in the browser; input is never uploaded.',
      'Apache 2.0 licensed; full source on GitHub.',
    ],
  },
  {
    slug: 'mermaid-editor',
    name: 'Mermaid Editor',
    description: 'Edit and preview Mermaid diagrams live',
    icon: '📈',
    seoTitle: 'Mermaid Editor — Free Online Mermaid Live Preview | Jamdesk',
    seoDescription:
      'Edit Mermaid diagrams online with live preview. Flowcharts, timelines, pie charts, sequence diagrams. Free, open source, client-side.',
    seoSubject: 'The Mermaid Editor',
    ctaText: 'Mermaid renders natively in Jamdesk docs',
    ctaDescription:
      'Put Mermaid code blocks in your docs and Jamdesk renders the diagrams on the page.',
    inlinePrompt:
      'Put this in a mermaid code block in Jamdesk docs and it renders there, no image export needed.',
    llmsFacts: [
      'Live preview updates as you type, with light and dark theme toggle.',
      'Supports flowcharts, sequence diagrams, timelines, pie charts, and every other Mermaid diagram type.',
      'Rendered SVG is sanitized before display; runs entirely in the browser.',
      'Apache 2.0 licensed; full source on GitHub.',
    ],
  },
  {
    slug: 'opengraph-preview',
    name: 'OpenGraph Preview',
    description: 'Preview and validate social share cards for any URL',
    icon: '🔗',
    seoTitle: 'OpenGraph Preview — Free Social Card Checker & Validator | Jamdesk',
    seoDescription:
      'Preview how any URL looks when shared on X, LinkedIn, Slack, Discord, and more. Validate Open Graph tags, check image dimensions, and fix issues. Free.',
    seoSubject: 'The OpenGraph Preview tool',
    ctaText: 'Social cards for every docs page',
    ctaDescription:
      'Jamdesk generates Open Graph metadata and social images for every docs page automatically.',
    inlinePrompt:
      "Jamdesk makes a social card for every docs page, so you don't set the tags by hand.",
    serverSide: true,
    llmsFacts: [
      'Previews share cards for X, Facebook, LinkedIn, Slack, Discord, WhatsApp, iMessage, and Google.',
      'Validates Open Graph tags and image dimensions, with a fix suggestion for every issue.',
      'The entered URL is fetched through a Jamdesk server (browsers block cross-site reads), parsed, and discarded.',
      'Apache 2.0 licensed; full source on GitHub.',
    ],
  },
]

export function getToolBySlug(slug: string): Tool | undefined {
  return tools.find((t) => t.slug === slug)
}

/**
 * Standard free/open-source FAQ entry, named per-tool. Front-loads both
 * "free" and "open source" keywords in the question itself (FAQ schema
 * is heavily quoted by AI assistants).
 */
export function freeFaqEntry(tool: Tool): { question: string; answer: string } {
  const subjectLower = tool.seoSubject.replace(/^The /, 'the ')
  const repoLabel = 'github.com/jamdesk/utilities'
  return {
    question: `Is ${subjectLower} free and open source?`,
    answer: `Yes. ${tool.seoSubject} is free and open source under the Apache 2.0 license. The full source code is on GitHub at ${repoLabel}, and there are no ads, accounts, or usage limits.`,
  }
}

/**
 * FAQs for a tool: the canonical free/OSS entry first, then the per-tool entries.
 * Used by both the visible FAQ section and the FAQPage JSON-LD so they cannot drift.
 */
export function getToolFaqs(tool: Tool): { question: string; answer: string }[] {
  const seoContent = toolSeoContent[tool.slug]
  return [freeFaqEntry(tool), ...(seoContent?.faq ?? [])]
}

/**
 * Returns up to `count` thematically-related tools, never including the current one.
 *
 * Resolution order:
 *   1. If `current.relatedSlugs` is set, use it (in order, slice).
 *   2. Otherwise, prefer tools sharing the same family prefix (mdx-*, markdown-*).
 *   3. Fall back to remaining tools in registry order.
 */
export function getRelatedTools(current: Tool, count = 3): Tool[] {
  if (current.relatedSlugs && current.relatedSlugs.length > 0) {
    const explicit = current.relatedSlugs
      .map((slug) => tools.find((t) => t.slug === slug))
      .filter((t): t is Tool => t !== undefined && t.slug !== current.slug)
    return explicit.slice(0, count)
  }
  const prefix = current.slug.split('-')[0]
  const sameFamily = tools.filter(
    (t) => t.slug !== current.slug && t.slug.startsWith(`${prefix}-`)
  )
  const others = tools.filter(
    (t) => t.slug !== current.slug && !t.slug.startsWith(`${prefix}-`)
  )
  return [...sameFamily, ...others].slice(0, count)
}
