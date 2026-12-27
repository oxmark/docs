import type { MarkdownRenderer } from 'vitepress'

type Token = ReturnType<MarkdownRenderer['parse']>[number]

interface Bar {
  label: Token
  text: string
  ms: number
}

/** A duration cell, with or without a trailing note: `50 ms (oxlight 0.2)`. */
const duration = /^([\d.,]+) ms\b/

/** The `inline` token of every cell of a table, row by row, header first. */
function readRows(tokens: Token[]): Token[][] {
  const rows: Token[][] = []
  for (const token of tokens) {
    if (token.type === 'tr_open') rows.push([])
    else if (token.type === 'inline') rows.at(-1)!.push(token)
  }
  return rows
}

function readBar(label: Token, cell: Token): Bar | undefined {
  const match = duration.exec(cell.content)
  return match ? { label, text: match[0], ms: Number(match[1].replaceAll(',', '')) } : undefined
}

const isBar = (bar: Bar | undefined): bar is Bar => bar !== undefined

/**
 * Draws bars above every Markdown table of durations, and folds the table
 * under them. The table stays the only source of the figures: the README check,
 * llms.txt and the Markdown copies of the pages keep reading it.
 *
 * Two shapes are drawn: one engine per column (one group of bars per row), and
 * one engine per row (a single group). Other tables are left alone.
 */
export function benchmarkBars(md: MarkdownRenderer): void {
  md.core.ruler.push('benchmark_bars', (state) => {
    const inline = (token: Token) => md.renderer.renderInline(token.children ?? [], md.options, state.env)

    const drawBar = ({ label, text, ms }: Bar, slowest: number) => {
      const own = /^ox/i.test(label.content) ? ' own' : ''
      const width = ((ms / slowest) * 100).toFixed(2)
      return (
        `<li class="bar${own}"><span class="label">${inline(label)}</span>` +
        `<span class="track" aria-hidden="true"><span class="fill" style="width:${width}%"></span></span>` +
        `<span class="value">${text}</span></li>`
      )
    }

    const drawGroup = (bars: Bar[], input: Token, speedup?: Token) => {
      const slowest = Math.max(...bars.map((bar) => bar.ms))
      const badge = speedup ? `<span class="speedup">${inline(speedup)} faster</span>` : ''
      return `<p class="input"><span>${inline(input)}</span>${badge}</p><ul>${bars.map((bar) => drawBar(bar, slowest)).join('')}</ul>`
    }

    const drawChart = (groups: string[]) => {
      const scale = groups.length > 1 ? ' Each group has its own scale.' : ''
      return `<div class="benchmark-bars">${groups.join('')}<p class="hint">Shorter is faster.${scale}</p></div>\n`
    }

    const draw = (table: Token[]): string => {
      const [header, ...rows] = readRows(table)
      const speedup = header.findIndex((cell) => cell.content === 'Speedup')
      const byRow = rows.map((row) => row.slice(1).map((cell, i) => readBar(header[i + 1], cell)).filter(isBar))
      if (byRow.every((bars) => bars.length >= 2)) {
        return drawChart(byRow.map((bars, i) => drawGroup(bars, rows[i][0], rows[i][speedup])))
      }
      const byColumn = rows.map((row) => readBar(row[0], row[1])).filter(isBar)
      return header.length === 2 && byColumn.length >= 2 ? drawChart([drawGroup(byColumn, header[0])]) : ''
    }

    const html = (content: string) => {
      const token = new state.Token('html_block', '', 0)
      token.content = content
      return token
    }

    const output: Token[] = []
    let table: Token[] | undefined
    for (const token of state.tokens) {
      if (token.type === 'table_open') table = []
      ;(table ?? output).push(token)
      if (token.type !== 'table_close' || !table) continue
      const chart = draw(table)
      if (chart) {
        output.push(
          html(`${chart}<details class="benchmark-table"><summary>Show as a table</summary>\n`),
          ...table,
          html('</details>\n'),
        )
      } else {
        output.push(...table)
      }
      table = undefined
    }
    state.tokens = output
  })
}
