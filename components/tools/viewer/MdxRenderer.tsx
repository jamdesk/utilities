import type { Root, RootContent, PhrasingContent, Table, TableRow } from 'mdast'
import { ComponentStub } from './ComponentStub'

/** Block javascript: and data: URIs to prevent XSS in rendered previews */
function sanitizeUrl(url: string): string {
  try {
    const parsed = new URL(url, 'https://example.com')
    if (!['http:', 'https:', 'mailto:'].includes(parsed.protocol)) return '#'
  } catch {
    // relative URL — allow
  }
  return url
}

interface MdxJsxAttribute {
  type: 'mdxJsxAttribute'
  name: string
  value: string | null
}

interface MdxJsxNode {
  type: 'mdxJsxFlowElement' | 'mdxJsxTextElement'
  name: string | null
  attributes: MdxJsxAttribute[]
  children: RootContent[]
}

interface YamlNode {
  type: 'yaml'
  value: string
}

function getAttributes(node: MdxJsxNode): Record<string, string> {
  const attrs: Record<string, string> = {}
  for (const attr of node.attributes) {
    if (attr.type === 'mdxJsxAttribute' && attr.name) {
      attrs[attr.name] = attr.value ?? 'true'
    }
  }
  return attrs
}

function renderChildren(children: (RootContent | PhrasingContent)[]): React.ReactNode[] {
  return children.map((child, i) => <AstNode key={i} node={child} />)
}

function AstNode({ node }: { node: RootContent | PhrasingContent }) {
  switch (node.type) {
    case 'heading': {
      const Tag = `h${node.depth}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
      const sizes: Record<number, string> = {
        1: 'text-2xl',
        2: 'text-xl',
        3: 'text-lg',
        4: 'text-base',
        5: 'text-sm',
        6: 'text-xs',
      }
      return (
        <Tag className={`${sizes[node.depth] ?? 'text-base'} mt-4 mb-2 font-bold text-[#e0e0e4]`}>
          {renderChildren(node.children)}
        </Tag>
      )
    }

    case 'paragraph':
      return (
        <p className="my-2 leading-relaxed text-[#c0bdd0]">
          {renderChildren(node.children)}
        </p>
      )

    case 'list':
      if (node.ordered) {
        return (
          <ol className="my-2 list-decimal pl-6 text-[#c0bdd0]">
            {renderChildren(node.children)}
          </ol>
        )
      }
      return (
        <ul className="my-2 list-disc pl-6 text-[#c0bdd0]">
          {renderChildren(node.children)}
        </ul>
      )

    case 'listItem':
      // GFM task list item: `checked` is true/false, null/undefined for a plain item
      if (typeof node.checked === 'boolean') {
        return (
          // Bullets give way to the checkbox; ordered lists keep their numbers
          <li className="my-0.5 [ul>&]:list-none [&>p:first-of-type]:inline">
            <input
              type="checkbox"
              checked={node.checked}
              disabled
              readOnly
              aria-label={node.checked ? 'Completed task' : 'Open task'}
              className="mr-2 align-middle accent-[#7c3aed] [ul>li>&]:-ml-5"
            />
            {renderChildren(node.children)}
          </li>
        )
      }
      return (
        <li className="my-0.5">
          {renderChildren(node.children)}
        </li>
      )

    case 'table':
      return <GfmTable node={node} />

    case 'delete':
      return (
        <del className="text-[#6b6b78]">
          {renderChildren(node.children)}
        </del>
      )

    case 'footnoteReference':
      return (
        <sup className="text-[#a78bfa]">[{node.label ?? node.identifier}]</sup>
      )

    case 'footnoteDefinition':
      return (
        <div className="my-2 flex gap-2 text-sm text-[#6b6b78]">
          <span className="text-[#a78bfa]">[{node.label ?? node.identifier}]</span>
          <div>{renderChildren(node.children)}</div>
        </div>
      )

    case 'code':
      return (
        <pre className="my-3 overflow-x-auto rounded-md border border-[#2a2640] bg-[#0f0d17] p-3">
          <code className="text-sm text-[#c0bdd0]">
            {node.lang && (
              <span className="mb-2 block text-xs text-[#4a4858]">{node.lang}</span>
            )}
            {node.value}
          </code>
        </pre>
      )

    case 'inlineCode':
      return (
        <code className="rounded bg-[#2a2640] px-1.5 py-0.5 text-sm text-[#a78bfa]">
          {node.value}
        </code>
      )

    case 'strong':
      return (
        <strong className="font-bold text-[#e0e0e4]">
          {renderChildren(node.children)}
        </strong>
      )

    case 'emphasis':
      return (
        <em className="italic text-[#c0bdd0]">
          {renderChildren(node.children)}
        </em>
      )

    case 'link':
      return (
        <a
          href={sanitizeUrl(node.url)}
          className="text-[#a78bfa] underline decoration-[#a78bfa]/50 hover:decoration-[#a78bfa]"
          target="_blank"
          rel="noopener noreferrer"
        >
          {renderChildren(node.children)}
        </a>
      )

    case 'image':
      return (
        <span className="my-2 block rounded border border-[#2a2640] bg-[#0f0d17] p-2 text-sm text-[#4a4858]">
          [Image: {node.alt || node.url}]
        </span>
      )

    case 'blockquote':
      return (
        <blockquote className="my-2 border-l-2 border-[#7c3aed] pl-4 text-[#6b6b78]">
          {renderChildren(node.children)}
        </blockquote>
      )

    case 'thematicBreak':
      return <hr className="my-4 border-[#2a2640]" />

    case 'text':
      return <>{node.value}</>

    case 'break':
      return <br />

    case 'html':
      return (
        <span className="text-xs text-[#4a4858]">{node.value}</span>
      )

    case 'yaml': {
      const yamlNode = node as unknown as YamlNode
      return (
        <div className="mb-4 rounded-md border border-[#2a2640] bg-[#0f0d17] p-3">
          <span className="mb-1 block text-xs font-medium text-[#a78bfa]">
            Frontmatter
          </span>
          <pre className="text-sm text-[#c0bdd0]">{yamlNode.value}</pre>
        </div>
      )
    }

    case 'mdxJsxFlowElement':
    case 'mdxJsxTextElement': {
      const jsxNode = node as unknown as MdxJsxNode
      const attrs = getAttributes(jsxNode)
      const name = jsxNode.name || 'Fragment'

      if (jsxNode.children && jsxNode.children.length > 0) {
        return (
          <ComponentStub name={name} attributes={attrs}>
            {renderChildren(jsxNode.children)}
          </ComponentStub>
        )
      }
      return <ComponentStub name={name} attributes={attrs} />
    }

    default: {
      // For unknown node types, try to render children if they exist
      const unknownNode = node as { children?: RootContent[] }
      if (unknownNode.children && Array.isArray(unknownNode.children)) {
        return <>{renderChildren(unknownNode.children)}</>
      }
      return null
    }
  }
}

const ALIGN_CLASS = { left: 'text-left', center: 'text-center', right: 'text-right' } as const

/** GFM pipe table. The first row is the header row, as in GitHub's rendering. */
function GfmTable({ node }: { node: Table }) {
  const [head, ...body] = node.children
  // Rows render as many cells as the header has, padding short rows and
  // dropping extras, the same as GitHub and the Markdown to HTML tool
  const columns = head?.children.length ?? 0
  const renderRow = (row: TableRow, header: boolean, key?: number) => {
    const Cell = header ? 'th' : 'td'
    const tone = header ? 'bg-[#0f0d17] font-semibold text-[#e0e0e4]' : 'text-[#c0bdd0]'
    return (
      <tr key={key}>
        {Array.from({ length: columns }, (_, i) => {
          const cell = row.children[i]
          // th centers by default; unaligned columns read left like GitHub
          const align = node.align?.[i]
          return (
            <Cell
              key={i}
              scope={header ? 'col' : undefined}
              className={`border border-[#2a2640] px-3 py-1.5 ${align ? ALIGN_CLASS[align] : 'text-left'} ${tone}`}
            >
              {cell && renderChildren(cell.children)}
            </Cell>
          )
        })}
      </tr>
    )
  }
  return (
    <div className="my-3 overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        {head && <thead>{renderRow(head, true)}</thead>}
        {body.length > 0 && <tbody>{body.map((row, i) => renderRow(row, false, i))}</tbody>}
      </table>
    </div>
  )
}

interface MdxRendererProps {
  ast: Root
}

export function MdxRenderer({ ast }: MdxRendererProps) {
  return (
    <div className="prose-custom">
      {renderChildren(ast.children)}
    </div>
  )
}
