import { Bar, Trade } from '../App'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceDot, Area, AreaChart
} from 'recharts'

function PriceTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  const hasBB =
    p.upper != null && p.lower != null &&
    Number.isFinite(p.upper) && Number.isFinite(p.lower)

  return (
    <div className="tooltip">
      <div><strong>Bar {p.idx}</strong></div>
      <div>Close: {Number.isFinite(p.close) ? p.close.toFixed(2) : '-'}</div>
      {hasBB && (
        <div>BB: {p.lower.toFixed(2)} — {p.mid.toFixed(2)} — {p.upper.toFixed(2)}</div>
      )}
      {Number.isFinite(p.atr) && <div>ATR: {p.atr.toFixed(2)}</div>}
      {Number.isFinite(p.rsi) && <div>RSI: {p.rsi.toFixed(1)}</div>}
    </div>
  )
}

export default function Chart({
  bars, trades, equity, drawdown,
}: {
  bars: Bar[]; trades: Trade[]; equity: number[]; drawdown: number[];
}) {
  // Initial state: no bars yet
  if (!bars?.length) {
    return <div className="p-6 text-sm text-zinc-600">Running simulation…</div>
  }

  // Build price series with indicators guarded
  const priceData = bars.map(b => ({
    idx: b.idx,
    close: b.close,
    upper: b.bb?.upper,
    mid: b.bb?.mid,
    lower: b.bb?.lower,
    atr: b.atr,
    rsi: b.rsi,
  }))

  // Safe bounds for price Y axis
  const closes = priceData.map(d => d.close).filter(Number.isFinite) as number[]
  const lowers = priceData.map(d => d.lower).filter(Number.isFinite) as number[]
  const uppers = priceData.map(d => d.upper).filter(Number.isFinite) as number[]

  const minClose = closes.length ? Math.min(...closes) : 0
  const maxClose = closes.length ? Math.max(...closes) : 0
  const minY = Math.min(minClose, ...(lowers.length ? lowers : [minClose]))
  const maxY = Math.max(maxClose, ...(uppers.length ? uppers : [maxClose]))
  const yPadLow = isFinite(minY) ? minY * 0.99 : 0
  const yPadHigh = isFinite(maxY) ? maxY * 1.01 : 1

  // Equity curve data + safe bounds
  const equityData = equity.map((e, i) => ({
    idx: i,
    equity: e,
    dd: drawdown[i] ?? 0,
  }))
  const eqVals = equityData.map(d => d.equity).filter(Number.isFinite) as number[]
  const minEq = eqVals.length ? Math.min(...eqVals) : 0
  const maxEq = eqVals.length ? Math.max(...eqVals) : 0
  const yMinEq = Math.min(0, minEq)
  const yMaxEq = Math.max(0, maxEq || 1)

  return (
    <div className="p-4">
      <h2 className="sr-only">Price & Indicators</h2>

      {/* PRICE + BOLLINGER + TRADES */}
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={priceData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="idx" hide />
            <YAxis domain={[yPadLow, yPadHigh]} />
            <Tooltip content={<PriceTooltip />} />
            <Line type="monotone" dataKey="close" dot={false} strokeWidth={1.5} />
            <Line type="monotone" dataKey="upper" dot={false} strokeDasharray="4 3" />
            <Line type="monotone" dataKey="mid" dot={false} strokeDasharray="2 2" />
            <Line type="monotone" dataKey="lower" dot={false} strokeDasharray="4 3" />
            {trades.map(t => {
              const y = priceData[t.bar]?.close
              return Number.isFinite(y)
                ? <ReferenceDot key={t.id} x={t.bar} y={y} r={4} stroke={t.side === 'long' ? '#0F766E' : '#7C3AED'} />
                : null
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* EQUITY CURVE */}
      <div className="h-28 mt-4" aria-label="Equity curve">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={equityData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="idx" hide />
            <YAxis domain={[yMinEq, yMaxEq]} />
            <Tooltip content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const p = payload[0].payload
              return (
                <div className="tooltip">
                  Equity: {Number.isFinite(p.equity) ? p.equity.toFixed(2) : '-'}
                  <div>Drawdown: {Number.isFinite(p.dd) ? (p.dd * 100).toFixed(1) : '-'}%</div>
                </div>
              )
            }} />
            <Area dataKey="equity" type="monotone" fillOpacity={0.2} strokeWidth={1.5} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
