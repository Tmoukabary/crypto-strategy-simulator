import { useEffect, useRef, useState } from 'react'
import Chart from './components/Chart'
import Controls from './components/Controls'
import Metrics from './components/Metrics'
import Walkthrough from './components/Walkthrough'
import DownloadButtons from './components/DownloadButtons'
import { simulate } from './lib/simulate'
import { runMomentum } from './lib/strategies/momentum'
import { runSwing } from './lib/strategies/swing'
import { applyRisk } from './lib/risk'
import { computeMetrics, type SimMetrics } from './lib/metrics'

export type Bar = { idx: number; t: number; open: number; high: number; low: number; close: number; vol: number; atr?: number; rsi?: number; bb?: { mid: number; upper: number; lower: number } }
export type Trade = { id: string; bar: number; side: 'long' | 'short'; qty: number; entry: number; exit?: number; pnl?: number; reason: string; sl?: number; tp?: number }

export type SimParams = {
  seed: number
  steps: number
  drift: number
  vol: number
  eventFreq: number
  eventMag: number
  spreadBps: number
  slippageBps: number
}

export type RiskParams = {
  riskPct: number
  maxExposure: number
  dayStop: number
  feeMakerPct: number
  feeTakerPct: number
}

export type MomentumParams = {
  enabled: boolean
  lookback: number
  atrMult: number
  volZ: number
  tpPct: number
  slPct: number
  trailAtr: number
}

export type SwingParams = {
  enabled: boolean
  bbLen: number
  bbStd: number
  rsiLen: number
  atrStopMult: number
}

const DEFAULT_SIM: SimParams = { seed: 42, steps: 5000, drift: 0.00002, vol: 0.015, eventFreq: 0.0008, eventMag: 0.06, spreadBps: 2, slippageBps: 3 }
const DEFAULT_RISK: RiskParams = { riskPct: 0.01, maxExposure: 0.5, dayStop: 0.05, feeMakerPct: 0.004, feeTakerPct: 0.006 }
const DEFAULT_MOM: MomentumParams = { enabled: true, lookback: 20, atrMult: 1.2, volZ: 1.0, tpPct: 0.02, slPct: 0.01, trailAtr: 1.5 }
const DEFAULT_SWING: SwingParams = { enabled: true, bbLen: 20, bbStd: 2.0, rsiLen: 14, atrStopMult: 1.0 }

export type Scenario = 'Trending' | 'Range' | 'Choppy' | 'News'

export default function App() {
  const [scenario, setScenario] = useState<Scenario>('Trending')
  const [simParams, setSimParams] = useState<SimParams>(DEFAULT_SIM)
  const [risk, setRisk] = useState<RiskParams>(DEFAULT_RISK)
  const [mom, setMom] = useState<MomentumParams>(DEFAULT_MOM)
  const [swing, setSwing] = useState<SwingParams>(DEFAULT_SWING)
  const [bars, setBars] = useState<Bar[]>([])
  const [equity, setEquity] = useState<number[]>([])
  const [drawdown, setDrawdown] = useState<number[]>([])
  const [trades, setTrades] = useState<Trade[]>([])
  const [metrics, setMetrics] = useState<SimMetrics | null>(null)
  const busy = useRef(false)

  const applyPreset = (s: Scenario) => {
    setScenario(s)
    if (s === 'Trending') setSimParams(p => ({ ...p, drift: 0.00008, vol: 0.012, eventFreq: 0.0004 }))
    if (s === 'Range') setSimParams(p => ({ ...p, drift: 0.0, vol: 0.008, eventFreq: 0.0003 }))
    if (s === 'Choppy') setSimParams(p => ({ ...p, drift: 0.0, vol: 0.02, eventFreq: 0.0006 }))
    if (s === 'News') setSimParams(p => ({ ...p, drift: 0.00001, vol: 0.012, eventFreq: 0.00015, eventMag: 0.12 }))
  }

  const run = async () => {
    if (busy.current) return
    busy.current = true
    try {
      const sim = simulate(simParams)
      const momTrades = mom.enabled ? runMomentum(sim.bars, mom) : []
      const swingTrades = swing.enabled ? runSwing(sim.bars, swing) : []
      const rawTrades = [...momTrades, ...swingTrades].sort((a, b) => a.bar - b.bar)
      const { equity, drawdown, trades: executed } = applyRisk(sim.bars, rawTrades, risk, simParams)
      setBars(sim.bars); setTrades(executed); setEquity(equity); setDrawdown(drawdown)
      setMetrics(computeMetrics(equity, executed))
    } finally { busy.current = false }
  }

  useEffect(() => { run() }, [])

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      <header className="mb-4 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Crypto Strategy Simulator</h1>
        <div className="flex gap-2" role="group" aria-label="Scenario presets">
          {(['Trending','Range','Choppy','News'] as Scenario[]).map(s => (
            <button key={s} className={`px-3 py-1.5 rounded border text-sm focus:outline-none focus:ring-2 focus:ring-primary ${scenario===s? 'bg-primary text-white border-primary':'bg-white'}`} onClick={() => applyPreset(s)} aria-pressed={scenario===s}>{s}</button>
          ))}
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section>
          <div className="rounded-2xl border bg-white shadow-sm">
            <Chart bars={bars} trades={trades} equity={equity} drawdown={drawdown} />
          </div>
          <div className="mt-4 rounded-2xl border bg-white shadow-sm">
            <Controls
              simParams={simParams}
              setSimParams={setSimParams}
              risk={risk}
              setRisk={setRisk}
              mom={mom}
              setMom={setMom}
              swing={swing}
              setSwing={setSwing}
              onRun={run}
            />
          </div>
          <div className="mt-4">
            <DownloadButtons bars={bars} equity={equity} drawdown={drawdown} trades={trades} />
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <Walkthrough />
          <Metrics metrics={metrics} trades={trades} />
        </section>
      </main>

      <footer className="mt-8 text-sm text-zinc-600">
        <p>Keyboard: <kbd>Tab</kbd> moves focus • <kbd>Enter</kbd> toggles buttons • <kbd>R</kbd> reruns sim</p>
      </footer>
    </div>
  )
}
