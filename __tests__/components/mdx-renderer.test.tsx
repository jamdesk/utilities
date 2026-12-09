import { describe, it, expect, afterEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { parseMdxToAst } from '../../lib/mdx-engine'
import { MdxRenderer } from '../../components/tools/viewer/MdxRenderer'

afterEach(() => {
  cleanup()
})

async function renderMdx(input: string) {
  const ast = await parseMdxToAst(input)
  return render(<MdxRenderer ast={ast} />)
}

describe('MdxRenderer — GitHub-Flavored Markdown', () => {
  // Regression: on 2026-12-09 the MDX Viewer showed this table as plain text.
  it('renders a pipe table as a <table> with header and body rows', async () => {
    const { container } = await renderMdx(
      '| Category | Item | Price |\n| --- | --- | ---: |\n| Fruit | Apple | $1.00 |\n| Dairy | Milk | $3.50 |'
    )
    const table = container.querySelector('table')
    expect(table).not.toBeNull()
    const headers = [...container.querySelectorAll('thead th')].map((th) => th.textContent)
    expect(headers).toEqual(['Category', 'Item', 'Price'])
    const rows = container.querySelectorAll('tbody tr')
    expect(rows).toHaveLength(2)
    expect(rows[0].querySelectorAll('td')[1].textContent).toBe('Apple')
    expect(rows[1].querySelectorAll('td')[2].className).toContain('text-right')
    expect(container.textContent).not.toContain('| Category')
  })

  it('renders a table inside a JSX component', async () => {
    const { container } = await renderMdx('<Note>\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n</Note>')
    expect(container.querySelector('table')).not.toBeNull()
  })

  it('renders strikethrough as <del>', async () => {
    const { container } = await renderMdx('~~gone~~')
    expect(container.querySelector('del')?.textContent).toBe('gone')
  })

  it('renders task list items as disabled checkboxes', async () => {
    const { container } = await renderMdx('- [ ] todo\n- [x] done')
    const boxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')
    expect(boxes).toHaveLength(2)
    expect(boxes[0].checked).toBe(false)
    expect(boxes[1].checked).toBe(true)
    expect(boxes[0].disabled).toBe(true)
  })

  it('autolinks bare URLs', async () => {
    const { container } = await renderMdx('See https://jamdesk.com today')
    expect(container.querySelector('a')?.getAttribute('href')).toBe('https://jamdesk.com')
  })

  it('pads short rows and drops extra cells to match the header', async () => {
    const { container } = await renderMdx('| a | b | c |\n| - | - | - |\n| 1 |\n| 1 | 2 | 3 | 4 |')
    const rows = container.querySelectorAll('tbody tr')
    expect(rows[0].querySelectorAll('td')).toHaveLength(3)
    expect(rows[1].querySelectorAll('td')).toHaveLength(3)
    expect(container.textContent).not.toContain('4')
  })
})
