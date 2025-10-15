import type { Trade } from '../App'

export type SimMetrics = {
  pnlAbs: number
  returnPct: number
  winRate: number
  avgRet: number
  profitFactor: number
  maxDD: number
  sharpeLite: number
}

export function computeMetrics(equity: number[], trades: Trade[]): SimMetrics {
  const start = equity[0] ?? 10000
  const end = equity.length ? equity[equity.length - 1] : start
  const pnlAbs = end - start
  const returnPct = (end - start) / start
  const rets: number[] = []
  for (let i = 1; i < equity.length; i++) rets.push((equity[i] - equity[i-1]) / equity[i-1])
  const avg = mean(rets)
  const sd = std(rets)
  const sharpeLite = sd ? avg / sd * Math.sqrt(252) : 0
  const { winRate, avgRet, profitFactor } = tradeStats(trades)
  const maxDD = Math.min(...equity.reduce<{ peak: number; dds: number[] }>((acc, e) => {
    acc.peak = Math.max(acc.peak, e)
    acc.dds.push((e - acc.peak) / acc.peak)
    return acc
  }, { peak: start, dds: [] as number[] }).dds)

  return { pnlAbs, returnPct, winRate, avgRet, profitFactor, maxDD, sharpeLite }
}

function tradeStats(trades: Trade[]) {
  const closed = trades.filter(t => t.exit !== undefined && t.pnl !== undefined)
  const wins = closed.filter(t => (t.pnl ?? 0) > 0)
  const losses = closed.filter(t => (t.pnl ?? 0) <= 0)
  const winRate = closed.length ? wins.length / closed.length : 0
  const avgRet = closed.length ? mean(closed.map(t => (t.pnl ?? 0) / (t.entry * (t.qty||1)))) : 0
  const grossWin = wins.reduce((s, t) => s + (t.pnl ?? 0), 0)
  const grossLoss = Math.abs(losses.reduce((s, t) => s + (t.pnl ?? 0), 0))
  const profitFactor = grossLoss ? grossWin / grossLoss : (grossWin ? Infinity : 0)
  return { winRate, avgRet, profitFactor }
}

function mean(a: number[]) { return a.length ? a.reduce((s,x)=>s+x,0)/a.length : 0 }
function std(a: number[]) { const m = mean(a); return a.length ? Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/a.length) : 0 }
