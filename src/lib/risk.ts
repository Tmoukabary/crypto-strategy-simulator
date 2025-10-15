import type { Bar, Trade, RiskParams, SimParams } from '../App'

export function applyRisk(bars: Bar[], signals: Trade[], risk: RiskParams, sim: SimParams) {
  const executed: Trade[] = []
  const equity: number[] = []
  const drawdown: number[] = []
  let cash = 10000
  let peak = cash
  let exposure = 0
  const open: Trade[] = []

  const dayLen = 1440
  let dayStartEquity = cash

  function fees(notional: number, maker=false) { return notional * (maker ? risk.feeMakerPct : risk.feeTakerPct) }
  function bps(x: number) { return x / 10000 }

  const spread = bps(sim.spreadBps)
  const slip = bps(sim.slippageBps)

  for (let i = 0; i < bars.length; i++) {
    const price = bars[i].close

    const eq = cash + open.reduce((s, t) => s + unrealized(t, price), 0)
    if (i % dayLen === 0) dayStartEquity = eq
    const dayPnL = (eq - dayStartEquity) / dayStartEquity
    const hitDayStop = dayPnL <= -risk.dayStop

    const newSignals = hitDayStop ? [] : signals.filter(t => t.bar === i)

    for (const s of newSignals) {
      const riskAmount = eq * risk.riskPct
      const stop = s.sl ?? (s.side==='long' ? s.entry * 0.98 : s.entry * 1.02)
      const perUnitLoss = Math.abs(s.entry - stop) || (price*0.01)
      const qty = Math.max(0, Math.floor(riskAmount / (perUnitLoss)))
      if (qty <= 0) continue

      const newExposure = (exposure*eq + qty * price) / eq
      if (newExposure > risk.maxExposure) continue

      const execPrice = s.side==='long' ? s.entry * (1 + spread + slip) : s.entry * (1 - spread - slip)
      const cost = qty * execPrice
      const f = fees(cost, true)

      if (s.side === 'long') cash -= cost + f
      else cash += cost - f

      const t: Trade = { ...s, qty, entry: execPrice }
      open.push(t)
      executed.push(t)
    }

    for (let k = open.length - 1; k >= 0; k--) {
      const t = open[k]
      const cur = price
      const hitTP = t.tp && (t.side==='long' ? cur >= t.tp : cur <= t.tp)
      const hitSL = t.sl && (t.side==='long' ? cur <= t.sl : cur >= t.sl)
      if (hitTP || hitSL) {
        const exitPrice = (hitTP ? t.tp! : t.sl!) * (t.side==='long' ? (1 - spread - slip) : (1 + spread + slip))
        const notional = t.qty * exitPrice
        const f = fees(notional, false)
        if (t.side === 'long') cash += notional - f
        else cash -= notional + f
        t.exit = exitPrice
        t.pnl = (t.side==='long' ? (exitPrice - t.entry) : (t.entry - exitPrice)) * t.qty - f
        open.splice(k, 1)
      }
    }

    const curEq = cash + open.reduce((s, t) => s + unrealized(t, price), 0)
  equity.push(curEq)
  peak = Math.max(peak, curEq || 1e-9)
  drawdown.push((curEq - peak) / (peak || 1e-9))
  exposure = open.reduce((s, t) => s + Math.abs(t.qty * price), 0) / Math.max(curEq, 1e-9)
  }

  const lastPrice = bars.length ? bars[bars.length - 1].close : 0
  for (const t of open) {
    const notional = t.qty * lastPrice
    const f = notional * risk.feeTakerPct
    const pnl = (t.side==='long' ? (lastPrice - t.entry) : (t.entry - lastPrice)) * t.qty - f
    t.exit = lastPrice
    t.pnl = pnl
    executed.push(t)
  }

  return { equity, drawdown, trades: executed }
}

function unrealized(t: Trade, price: number) {
  return (t.side==='long' ? (price - t.entry) : (t.entry - price)) * t.qty
}
