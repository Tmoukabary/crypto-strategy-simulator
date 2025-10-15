import { SimParams, RiskParams, MomentumParams, SwingParams } from '../App'

function Num({ id, label, value, set, step = 0.001, min, max, help }: { id: string; label: string; value: number; set: (n: number) => void; step?: number; min?: number; max?: number; help?: string }) {
  return (
    <label htmlFor={id} className="flex items-center justify-between gap-2 border-b px-4 py-2">
      <div className="flex-1">
        <div className="font-medium">{label}</div>
        {help && <div className="text-xs text-zinc-600">{help}</div>}
      </div>
      <input id={id} type="number" className="w-28 rounded border px-2 py-1" value={value} step={step} min={min} max={max} onChange={e => set(Number(e.target.value))} />
    </label>
  )
}

export default function Controls({ simParams, setSimParams, risk, setRisk, mom, setMom, swing, setSwing, onRun }: {
  simParams: SimParams; setSimParams: (u: any) => void
  risk: RiskParams; setRisk: (u: any) => void
  mom: MomentumParams; setMom: (u: any) => void
  swing: SwingParams; setSwing: (u: any) => void
  onRun: () => void
}) {
  return (
    <div>
      <div className="px-4 py-3 border-b bg-zinc-50 rounded-t-2xl flex items-center justify-between">
        <h3 className="font-semibold">Controls</h3>
        <button className="px-3 py-1.5 rounded bg-primary text-white" onClick={onRun} aria-label="Run simulation">Run</button>
      </div>

      <details open>
        <summary className="px-4 py-2 font-semibold cursor-pointer">Simulation</summary>
        <Num id="seed" label="Seed" value={simParams.seed} set={n => setSimParams((p: SimParams) => ({ ...p, seed: n }))} step={1} help="Reproducible randomness" />
        <Num id="steps" label="Bars" value={simParams.steps} set={n => setSimParams((p: SimParams) => ({ ...p, steps: n }))} step={100} min={200} max={20000} help="Up to 20k bars smoothly" />
        <Num id="drift" label="Drift μ" value={simParams.drift} set={n => setSimParams((p: SimParams) => ({ ...p, drift: n }))} help="Trend bias per bar" />
        <Num id="vol" label="Volatility σ" value={simParams.vol} set={n => setSimParams((p: SimParams) => ({ ...p, vol: n }))} help="Std dev of returns" />
        <Num id="ef" label="Event freq" value={simParams.eventFreq} set={n => setSimParams((p: SimParams) => ({ ...p, eventFreq: n }))} help="Poisson jump probability per bar" />
        <Num id="em" label="Event size" value={simParams.eventMag} set={n => setSimParams((p: SimParams) => ({ ...p, eventMag: n }))} help="Magnitude of jump (%)" />
        <Num id="spr" label="Spread (bps)" value={simParams.spreadBps} set={n => setSimParams((p: SimParams) => ({ ...p, spreadBps: n }))} step={1} />
        <Num id="slip" label="Slippage (bps)" value={simParams.slippageBps} set={n => setSimParams((p: SimParams) => ({ ...p, slippageBps: n }))} step={1} />
      </details>

      <details>
        <summary className="px-4 py-2 font-semibold cursor-pointer">Risk & Fees</summary>
        <Num id="riskpct" label="Per-trade risk %" value={risk.riskPct} set={n => setRisk((p: RiskParams) => ({ ...p, riskPct: n }))} min={0.0025} max={0.02} help="% of equity risked per trade" />
        <Num id="maxexp" label="Max exposure" value={risk.maxExposure} set={n => setRisk((p: RiskParams) => ({ ...p, maxExposure: n }))} min={0.1} max={1} help="Cap concurrent capital" />
        <Num id="daystop" label="Daily stop" value={risk.dayStop} set={n => setRisk((p: RiskParams) => ({ ...p, dayStop: n }))} min={0.02} max={0.2} help="Halt trading after this loss" />
        <Num id="maker" label="Maker fee %" value={risk.feeMakerPct} set={n => setRisk((p: RiskParams) => ({ ...p, feeMakerPct: n }))} step={0.001} />
        <Num id="taker" label="Taker fee %" value={risk.feeTakerPct} set={n => setRisk((p: RiskParams) => ({ ...p, feeTakerPct: n }))} step={0.001} />
      </details>

      <details>
        <summary className="px-4 py-2 font-semibold cursor-pointer">Momentum Breakout</summary>
        <label className="flex items-center justify-between gap-2 border-b px-4 py-2">
          <span className="font-medium">Enabled</span>
          <input type="checkbox" checked={mom.enabled} onChange={e => setMom((p: MomentumParams) => ({ ...p, enabled: e.target.checked }))} />
        </label>
        <Num id="mlook" label="Lookback N" value={mom.lookback} set={n => setMom((p: MomentumParams) => ({ ...p, lookback: n }))} step={1} min={5} max={60} />
        <Num id="matr" label="ATR % threshold" value={mom.atrMult} set={n => setMom((p: MomentumParams) => ({ ...p, atrMult: n }))} min={1} max={2} step={0.1} />
        <Num id="mvolz" label="Volume z ≥" value={mom.volZ} set={n => setMom((p: MomentumParams) => ({ ...p, volZ: n }))} min={0} max={3} step={0.1} />
        <Num id="mtp" label="Take profit %" value={mom.tpPct} set={n => setMom((p: MomentumParams) => ({ ...p, tpPct: n }))} min={0.005} max={0.05} step={0.005} />
        <Num id="msl" label="Stop loss %" value={mom.slPct} set={n => setMom((p: MomentumParams) => ({ ...p, slPct: n }))} min={0.003} max={0.03} step={0.001} />
        <Num id="mtrail" label="Trailing ATR" value={mom.trailAtr} set={n => setMom((p: MomentumParams) => ({ ...p, trailAtr: n }))} min={1} max={3} step={0.1} />
      </details>

      <details>
        <summary className="px-4 py-2 font-semibold cursor-pointer">Swing / Mean‑Reversion</summary>
        <label className="flex items-center justify-between gap-2 border-b px-4 py-2">
          <span className="font-medium">Enabled</span>
          <input type="checkbox" checked={swing.enabled} onChange={e => setSwing((p: SwingParams) => ({ ...p, enabled: e.target.checked }))} />
        </label>
        <Num id="slen" label="BB length m" value={swing.bbLen} set={n => setSwing((p: SwingParams) => ({ ...p, bbLen: n }))} min={10} max={50} step={1} />
        <Num id="sstd" label="BB std s" value={swing.bbStd} set={n => setSwing((p: SwingParams) => ({ ...p, bbStd: n }))} min={1.5} max={3} step={0.1} />
        <Num id="srsi" label="RSI length" value={swing.rsiLen} set={n => setSwing((p: SwingParams) => ({ ...p, rsiLen: n }))} min={7} max={21} step={1} />
        <Num id="satr" label="ATR stop x" value={swing.atrStopMult} set={n => setSwing((p: SwingParams) => ({ ...p, atrStopMult: n }))} min={0.5} max={2} step={0.1} />
      </details>

      <div className="px-4 py-3">
        <p className="text-sm text-zinc-600">Tip: Use presets for quick regime testing. Momentum likes <strong>Trending</strong>; Swing prefers <strong>Range</strong>. Watch the drawdown panel for risk.</p>
      </div>
    </div>
  )
}
