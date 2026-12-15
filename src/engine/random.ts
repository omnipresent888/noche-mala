// Mulberry32 with explicit state. Never capture a mutable generator in a run.
export function mulberry32(seed: number) {
  const next = (seed + 0x6d2b79f5) >>> 0
  let t = Math.imul(next ^ (next >>> 15), next | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return { next, value: ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

export function shuffle<T>(input: readonly T[], seed: number) {
  const pile = [...input]
  for (let i = pile.length - 1; i > 0; i--) {
    const { next, value } = mulberry32(seed)
    seed = next
    const j = Math.floor(value * (i + 1))
    ;[pile[i], pile[j]] = [pile[j], pile[i]]
  }
  return { pile, seed }
}
