// Guard the SEO-critical meta titles/descriptions against accidental drift.
//
// The home/analyze/example `meta` blocks in each locale dictionary are tuned for
// organic CTR and must not be silently overwritten — not by the daily blog job,
// not by a manual commit. This script snapshots those blocks into
// scripts/locked-meta.json and fails if the live dictionaries diverge from it.
//
// Usage:
//   node scripts/check-locked-meta.mjs           # verify; exit 1 on any drift
//   node scripts/check-locked-meta.mjs --update   # re-lock to current values
//                                                 # (run this only when you
//                                                 #  intentionally change the meta)
//
// CI runs the verify form (.github/workflows/guard-meta.yml). To change a locked
// title/description on purpose: edit the dictionary, run `--update`, and commit
// the updated locked-meta.json alongside it.

import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DICT_DIR = path.join(ROOT, 'lib/i18n/dictionaries')
const SNAPSHOT = path.join(__dirname, 'locked-meta.json')

const LOCALES = ['en', 'pl', 'es', 'pt', 'fr', 'it', 'de', 'uk', 'sv', 'cs', 'el']

// The guarded span: the `home`, `analyze` and `example` sub-objects of `meta`,
// captured verbatim as the exact source text (no JS-string parsing, so escaped
// quotes and multi-line descriptions compare byte-for-byte).
function extractGuardedBlock(src, locale) {
  const lines = src.split('\n')
  const start = lines.indexOf('    home: {')
  if (start < 0) {
    throw new Error(`[${locale}] could not find the "    home: {" line in meta — dictionary shape changed?`)
  }
  let seenExample = false
  let end = -1
  for (let i = start; i < lines.length; i++) {
    if (lines[i] === '    example: {') seenExample = true
    if (seenExample && lines[i] === '    },') {
      end = i
      break
    }
  }
  if (end < 0) {
    throw new Error(`[${locale}] could not find the end of the "example" meta block`)
  }
  return lines.slice(start, end + 1).join('\n')
}

async function currentBlocks() {
  const out = {}
  for (const locale of LOCALES) {
    const src = await readFile(path.join(DICT_DIR, `${locale}.ts`), 'utf8')
    out[locale] = extractGuardedBlock(src, locale)
  }
  return out
}

async function main() {
  const update = process.argv.includes('--update')
  const blocks = await currentBlocks()

  if (update) {
    await writeFile(SNAPSHOT, JSON.stringify(blocks, null, 2) + '\n')
    console.log(`✓ Re-locked meta for ${LOCALES.length} locales → ${path.relative(ROOT, SNAPSHOT)}`)
    return
  }

  let locked
  try {
    locked = JSON.parse(await readFile(SNAPSHOT, 'utf8'))
  } catch {
    console.error(`✗ Missing or unreadable ${path.relative(ROOT, SNAPSHOT)}.`)
    console.error('  Create it once with: node scripts/check-locked-meta.mjs --update')
    process.exit(1)
  }

  const drifted = []
  for (const locale of LOCALES) {
    if (blocks[locale] !== locked[locale]) drifted.push(locale)
  }

  if (drifted.length === 0) {
    console.log(`✓ Locked meta intact for all ${LOCALES.length} locales.`)
    return
  }

  console.error(`✗ Locked meta changed in ${drifted.length} locale(s): ${drifted.join(', ')}`)
  console.error('')
  for (const locale of drifted) {
    console.error(`── ${locale}.ts ──`)
    const lockedLines = (locked[locale] ?? '').split('\n')
    const nowLines = blocks[locale].split('\n')
    const max = Math.max(lockedLines.length, nowLines.length)
    for (let i = 0; i < max; i++) {
      if (lockedLines[i] !== nowLines[i]) {
        if (lockedLines[i] !== undefined) console.error(`  - ${lockedLines[i]}`)
        if (nowLines[i] !== undefined) console.error(`  + ${nowLines[i]}`)
      }
    }
    console.error('')
  }
  console.error('If this change is intentional, re-lock it:')
  console.error('  node scripts/check-locked-meta.mjs --update')
  console.error('and commit scripts/locked-meta.json with your change.')
  process.exit(1)
}

main().catch((err) => {
  console.error(err.message || err)
  process.exit(1)
})
