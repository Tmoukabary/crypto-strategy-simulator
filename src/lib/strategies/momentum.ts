import type { Bar, Trade } from '../../App'

export function runMomentum(bars: Bar[], p: { lookback: number; atrMult: number; volZ: number; tpPct: number; slPct: number; trailAtr: number; }): Trade[] {
  const trades: Trade[] = []
  const highs: number[] = []
  const vols = bars.map(b => b.vol)
  const mv = mean(vols)
  const sv = std(vols)

  for (let i = 0; i < bars.length; i++) {
    const b = bars[i]
    highs.push(b.high)
    if (i < p.lookback) continue
    const hh = Math.max(...highs.slice(i - p.lookback, i))

    const atr = b.atr ?? 0
    const atrBase = median((bars.slice(Math.max(0, i - 100), i).map(x => x.atr || 0)).filter(Boolean)) || atr
    const atrOk = atr > p.atrMult * (atrBase || 1e-6)

    const z = (b.vol - mv) / (sv || 1)
    const volOk = z >= p.volZ

    if (b.close > hh && atrOk && volOk) {
      const entry = b.close
      const sl = entry * (1 - p.slPct)
      const tp = entry * (1 + p.tpPct)
      trades.push({ id: `mom-${i}`, bar: i, side: 'long', qty: 1, entry, sl, tp, reason: `Breakout > HH(${p.lookback}) with ATR & volume expansion` })
    }
  }
  return trades
}

function mean(a: number[]) { return a.reduce((s, x) => s + x, 0) / a.length }
function std(a: number[]) { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x-m)**2, 0) / a.length) }
function median(a: number[]) {
  if (!a.length) return 0
  const s = [...a].sort((x, y) => x - y)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : 0.5*(s[mid-1]+s[mid])
}
