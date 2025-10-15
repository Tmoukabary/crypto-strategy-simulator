import type { Bar, Trade } from '../../App'

export function runSwing(bars: Bar[], p: { bbLen: number; bbStd: number; rsiLen: number; atrStopMult: number; }): Trade[] {
  const trades: Trade[] = []
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i]
    const bb = b.bb
    const rsi = b.rsi ?? 50
    if (!bb || Number.isNaN(bb.lower) || Number.isNaN(bb.upper) || Number.isNaN(bb.mid)) continue

    if (b.close < bb.lower && rsi < 30) {
      const entry = b.close
      const sl = Math.max(0, (bb.lower - (b.atr ?? 0) * p.atrStopMult))
      const tp = bb.mid
      trades.push({ id: `swing-long-${i}`, bar: i, side: 'long', qty: 1, entry, sl, tp, reason: 'Price < lower BB and RSI < 30' })
    }

    if (b.close > bb.upper && rsi > 70) {
      const entry = b.close
      const sl = bb.upper + (b.atr ?? 0) * p.atrStopMult
      const tp = bb.mid
      trades.push({ id: `swing-short-${i}`, bar: i, side: 'short', qty: 1, entry, sl, tp, reason: 'Price > upper BB and RSI > 70' })
    }
  }
  return trades
}
