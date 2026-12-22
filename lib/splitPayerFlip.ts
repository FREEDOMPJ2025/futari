import type { SplitType } from './balance'

export function flipStoredSplitOnPayerChange(
  previousPayer: 'M' | 'T',
  nextPayer: 'M' | 'T',
  split: SplitType,
): SplitType {
  if (previousPayer === nextPayer) return split
  if (split === 'all_mine') return 'all_theirs'
  if (split === 'all_theirs') return 'all_mine'
  return split
}
