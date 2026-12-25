// Checks that the tables this site copies from the libraries' READMEs still
// match them. A site table is compared with the README table that has the
// same header row; site tables without one are the site's own and skipped,
// except in `copied` pages, where every table must have one.
// The site may reword a table, so only what goes stale is compared: the
// number of rows (a new option or case), and every figure (a cell holding
// only a number, a duration, a speedup or a percentage), row by row.
// Usage: node scripts/check-readme-tables.mjs [path to a folder of checkouts]
import { readFile } from 'node:fs/promises'

const pages = {
  'guide/benchmarks.md': ['oxmark', 'oxlight', 'oxmaid', 'oxmark-js', 'oxmark-php-ext'],
  'rust/oxmaid-conformance.md': ['oxmaid'],
  'rust/oxlight.md': ['oxlight'],
  'php/library.md': ['oxmark-php'],
  'php/extension.md': ['oxmark-php-ext'],
  'js/index.md': ['oxmark-js'],
}

// Pages where every table is a copy: one without a README table is an error.
const copied = new Set(['guide/benchmarks.md'])

const local = process.argv[2]

async function readme(repo) {
  if (local) return readFile(`${local}/${repo}/README.md`, 'utf8')
  const url = `https://raw.githubusercontent.com/oxmark/${repo}/main/README.md`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return response.text()
}

/** Tables of a Markdown file: header row and body rows, keyed by header. */
function tables(markdown) {
  const found = new Map()
  const lines = markdown.split('\n')
  for (let i = 0; i + 1 < lines.length; i++) {
    if (!lines[i].startsWith('|') || !/^\|[\s:|-]+\|$/.test(lines[i + 1])) continue
    const rows = []
    let j = i + 2
    while (j < lines.length && lines[j].startsWith('|')) rows.push(lines[j++].trim())
    // A header seen twice in one file is ambiguous: compare neither.
    found.set(lines[i].trim(), found.has(lines[i].trim()) ? null : rows)
    i = j
  }
  return found
}

const figure = /^[−+±×]?[\d.,]+\s*(ms|s|MB\/s|KB|×|%)?$/

/** A cell without bold and without a trailing note: `**48×**`, `50 ms (oxlight 0.2)`. */
const plain = (cell = '') => cell.replace(/\*/g, '').replace(/\(.*\)$/, '').trim()

const cells = (row) => row.split('|').slice(1, -1).map((cell) => cell.trim())

function differences(readmeRows, siteRows) {
  if (readmeRows.length !== siteRows.length) {
    const theirs = readmeRows.map((row) => cells(row)[0])
    const ours = new Set(siteRows.map((row) => cells(row)[0]))
    const missing = theirs.filter((label) => !ours.has(label))
    return [`${readmeRows.length} rows in the README, ${siteRows.length} on the site; missing here: ${missing.join(', ') || '?'}`]
  }
  const problems = []
  readmeRows.forEach((row, i) => {
    const theirs = cells(row)
    const ours = cells(siteRows[i])
    theirs.forEach((cell, column) => {
      if (column > 0 && figure.test(plain(cell)) && plain(cell) !== plain(ours[column])) {
        problems.push(`row "${theirs[0]}": README has ${cell}, the site ${ours[column] ?? 'nothing'}`)
      }
    })
  })
  return problems
}

let stale = 0
const cache = new Map()
for (const [page, repos] of Object.entries(pages)) {
  const site = tables(await readFile(page, 'utf8'))
  const unmatched = new Set(copied.has(page) ? site.keys() : [])
  for (const repo of repos) {
    if (!cache.has(repo)) cache.set(repo, tables(await readme(repo)))
    for (const [header, rows] of cache.get(repo)) {
      const ours = site.get(header)
      if (!rows || !ours) continue
      unmatched.delete(header)
      const problems = differences(rows, ours)
      if (problems.length === 0) continue
      stale++
      console.error(`::error file=${page}::table "${header}" differs from ${repo}'s README`)
      for (const problem of problems) console.error(`  ${problem}`)
    }
  }
  for (const header of unmatched) {
    stale++
    console.error(`::error file=${page}::table "${header}" has no README table with this header`)
  }
}
if (stale) {
  console.error(`${stale} table(s) differ from the READMEs: copy them again.`)
  process.exit(1)
}
console.log('Every copied table matches its README.')
