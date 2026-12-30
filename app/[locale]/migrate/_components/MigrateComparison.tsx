import { hasKana } from '@/lib/i18n/phrase'
import { Ember } from '../../_components/Ember'
import { Phrase } from '../../_components/Phrase'

type Cell = { label: string; tone: 'yes' | 'partial' | 'no' }
type Row = { feature: string; futari: Cell; other: Cell }

// Non-color cue per tone (PRODUCT.md commits to non-color cues for the
// sage/clay distinction; same care applies here). Cell text stays in --ink
// for AA contrast; the leading mark carries the visual signal redundantly.
// This component owns the mark (#1519): labels in sources.ts / comparisonText
// are plain text, so a cell shows exactly one mark. Marks match the ✓ / △ / ✕
// the labels used to carry.
const TONE_GLYPH: Record<Cell['tone'], { mark: string; color: string }> = {
  yes:     { mark: '✓', color: 'var(--saving)' },
  partial: { mark: '△', color: 'var(--ink-2)' },
  no:      { mark: '✕', color: 'var(--ink-3)' },
}

/**
 * Side-by-side comparison table: Futari vs the source app (#599).
 * Rendered as a real <table> so screen readers + search engines parse it
 * correctly; the visual treatment leans on hairlines instead of borders
 * to match the migrate page's quiet aesthetic.
 */
export function MigrateComparison({
  heading,
  futariLabel,
  otherLabel,
  rows,
}: {
  heading: string
  futariLabel: string
  otherLabel: string
  rows: readonly Row[]
}) {
  return (
    <section>
      <h2 className="m-0 mb-5 text-xl md:text-title font-medium text-ink tracking-[-0.2px]">
        <Phrase text={heading} />
      </h2>
      {/* Keep the CJK columns on fixed widths; Latin locales use auto layout
          so longer words can widen their columns (#1522). */}
      <style>{`
        :lang(zh) .cmp-table, :lang(ja) .cmp-table { table-layout: fixed; }
        :lang(zh) .cmp-table th:first-child, :lang(ja) .cmp-table th:first-child { width: 38%; }
        @media (max-width: 359px) {
          .cmp-mark { display: block; margin: 0; }
          .cmp-head { font-size: var(--fs-xs); }
          /* ja value columns are ~87px at 320: at text-sm with px-2,
             「リアルタイム」(84px) breaks before 「ム」. */
          :lang(ja) .cmp-table td { font-size: var(--fs-xs); padding-inline: 2px; }
          /* The name column is ~98px: at text-sm, Phrase splits 「書き／出し」
             and 「プラットフォー／ム」. */
          :lang(ja) .cmp-table tbody th { font-size: var(--fs-xs); }
        }
        @media (min-width: 768px) {
          :lang(zh) .cmp-table th:first-child, :lang(ja) .cmp-table th:first-child { width: 32%; }
        }
      `}</style>
      <table className="cmp-table w-full border-collapse border-y border-hairline text-sm text-ink">
        <thead>
          <tr>
            <th scope="col" />
            <th
              scope="col"
              className="cmp-head cmp-futari px-2 py-3 text-center font-medium tracking-[-0.2px] md:px-4"
            >
              <span className="inline-flex items-center whitespace-nowrap">
                <Ember />
                {futariLabel}
              </span>
            </th>
            <th
              scope="col"
              className="cmp-head px-2 py-3 text-center font-medium text-ink-2 tracking-[-0.2px] md:px-4"
            >
              {otherLabel}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.feature} className="border-t border-hairline">
              <th scope="row" className="py-3 pr-2 text-left font-normal md:pr-5">
                {hasKana(row.feature) ? <Phrase text={row.feature} /> : row.feature}
              </th>
              <td className="cmp-futari px-2 py-3 text-center md:px-4">
                <span
                  aria-hidden="true"
                  className="cmp-mark inline-block mr-1"
                  style={{ color: TONE_GLYPH[row.futari.tone].color }}
                >
                  {TONE_GLYPH[row.futari.tone].mark}
                </span>
                {row.futari.label}
              </td>
              <td className="px-2 py-3 text-center md:px-4">
                <span
                  aria-hidden="true"
                  className="cmp-mark inline-block mr-1"
                  style={{ color: TONE_GLYPH[row.other.tone].color }}
                >
                  {TONE_GLYPH[row.other.tone].mark}
                </span>
                {row.other.label}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
