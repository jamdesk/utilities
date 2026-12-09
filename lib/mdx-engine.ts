import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkMdx from 'remark-mdx'
import remarkGfm from 'remark-gfm'
import remarkFrontmatter from 'remark-frontmatter'
import remarkStringify from 'remark-stringify'
import type { Root, RootContent } from 'mdast'
import { visit, SKIP } from 'unist-util-visit'

export interface ValidationError {
  line: number
  column: number
  message: string
  severity: 'error' | 'warning'
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}

/**
 * Remark plugin that strips YAML frontmatter nodes from the AST.
 */
function remarkStripFrontmatter() {
  return (tree: Root) => {
    visit(tree, 'yaml', (_node, index, parent) => {
      if (!parent || typeof index !== 'number') return
      parent.children.splice(index, 1)
      return [SKIP, index]
    })
  }
}

/**
 * Remark plugin that strips MDX-specific nodes from the AST:
 * - Removes mdxjsEsm (import/export declarations)
 * - Removes mdxFlowExpression and mdxTextExpression
 * - Unwraps mdxJsxFlowElement/mdxJsxTextElement with children
 * - Removes self-closing JSX elements (no children)
 */
function remarkStripMdx() {
  return (tree: Root) => {
    visit(tree, (node, index, parent) => {
      if (!parent || typeof index !== 'number') return

      switch (node.type) {
        case 'mdxjsEsm':
        case 'mdxFlowExpression':
        case 'mdxTextExpression':
          parent.children.splice(index, 1)
          return [SKIP, index]

        case 'mdxJsxFlowElement':
        case 'mdxJsxTextElement': {
          const jsxNode = node as unknown as { children: RootContent[] }
          if (jsxNode.children?.length > 0) {
            parent.children.splice(index, 1, ...(jsxNode.children as typeof parent.children))
          } else {
            parent.children.splice(index, 1)
          }
          return [SKIP, index]
        }
      }
    })
  }
}

/**
 * Remark plugin that turns GFM literal autolinks (a bare `https://…`, `www.…`
 * or email) back into their verbatim source. remark-gfm parses them as links,
 * and remark-stringify would write each one out as `[url](url)`, so MDX to
 * Markdown would rewrite every bare URL in the input. Explicit `[text](url)`
 * links start with `[` in the source and are kept.
 *
 * The replacement is an `html` node, not `text`: GFM's stringify escapes `:`,
 * `.` and `@` in text (`https\://`) so it can't re-parse as an autolink.
 */
function remarkUnlinkAutolinkLiterals() {
  return (tree: Root, file: { value: unknown }) => {
    // micromark drops a leading BOM, so node offsets don't count it
    const source = String(file.value).replace(/^\uFEFF/, '')
    visit(tree, 'link', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return
      const start = node.position?.start.offset
      const end = node.position?.end.offset
      if (start === undefined || end === undefined || source[start] === '[') return
      const raw = source.slice(start, end)
      parent.children.splice(index, 1, { type: 'html', value: raw })
      return [SKIP, index]
    })
  }
}

// GFM (tables, strikethrough, task lists, autolinks) is on everywhere because
// MDX sites, Jamdesk included, render it: without it the viewer showed tables
// as plain text and mdx-to-markdown escaped `- [ ]` and `~~` in its output.
const mdxParser = () =>
  unified().use(remarkParse).use(remarkMdx).use(remarkGfm).use(remarkFrontmatter)

// Cached pipelines — unified processors are frozen after first use,
// but parse() and process() handle that correctly.
const baseProcessor = mdxParser()
const validateProcessor = mdxParser().use(remarkStringify)
const stripProcessor = mdxParser()
  .use(remarkStripMdx)
  .use(remarkUnlinkAutolinkLiterals)
  .use(remarkStringify)
const stripWithFrontmatterProcessor = mdxParser()
  .use(remarkStripMdx)
  .use(remarkUnlinkAutolinkLiterals)
  .use(remarkStripFrontmatter)
  .use(remarkStringify)

/**
 * Parse MDX content into an AST tree.
 */
export async function parseMdxToAst(input: string): Promise<Root> {
  return baseProcessor.parse(input)
}

/**
 * Validate MDX content, returning structured errors with positions.
 * Uses remark-mdx parsing which throws on malformed JSX (unclosed tags, etc).
 */
export async function validateMdx(input: string): Promise<ValidationResult> {
  const errors: ValidationError[] = []

  try {
    // Parse the MDX -- remark-mdx throws VFileMessages for syntax errors
    const file = await validateProcessor.process(input)

    // Collect any warnings/errors from the VFile
    for (const msg of file.messages) {
      errors.push({
        line: msg.line ?? 1,
        column: msg.column ?? 1,
        message: msg.reason || msg.message,
        severity: msg.fatal ? 'error' : 'warning',
      })
    }
  } catch (err: unknown) {
    // Parse errors (e.g., unclosed JSX tags) are thrown as VFileMessages
    const { line, column } = extractPosition(err)
    const message =
      err instanceof Error ? err.message : 'Unknown parse error'

    errors.push({
      line,
      column,
      message,
      severity: 'error',
    })
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Strip MDX-specific syntax (JSX components, imports, exports) and return
 * plain markdown. JSX wrappers with children are unwrapped (children kept),
 * self-closing components are removed entirely.
 *
 * Options:
 * - `stripFrontmatter`: Also remove the YAML frontmatter block.
 */
export async function stripMdxToMarkdown(
  input: string,
  options?: { stripFrontmatter?: boolean }
): Promise<string> {
  const processor = options?.stripFrontmatter ? stripWithFrontmatterProcessor : stripProcessor
  const file = await processor.process(input)
  return String(file)
}

/** Extract line and column from a VFileMessage-like error */
function extractPosition(err: unknown): { line: number; column: number } {
  if (err && typeof err === 'object') {
    const e = err as Record<string, unknown>
    const line = typeof e.line === 'number' ? e.line : undefined
    const column = typeof e.column === 'number' ? e.column : undefined
    if (line !== undefined && column !== undefined) return { line, column }
    if (typeof e.name === 'string') {
      const match = e.name.match(/^(\d+):(\d+)/)
      if (match) return { line: parseInt(match[1], 10), column: parseInt(match[2], 10) }
    }
  }
  return { line: 1, column: 1 }
}
