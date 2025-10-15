import { Trade } from '../App'
import { SimMetrics } from '../lib/metrics'

export default function Metrics({ metrics, trades }: { metrics: SimMetrics | null; trades: Trade[] }) {
  if (!metrics) return null
  const items: { label: string; value: string }[] = [
    { label: 'P&L', value: metrics.pnlAbs.toFixed(2) },
    { label: 'Return %', value: (metrics.returnPct*100).toFixed(2) + '%' },
    { label: 'Win rate', value: (metrics.winRate*100).toFixed(1) + '%' },
    { label: 'Avg / trade', value: (metrics.avgRet*100).toFixed(2) + '%' },
    { label: 'Profit factor', value: metrics.profitFactor.toFixed(2) },
    { label: 'Max DD', value: (metrics.maxDD*100).toFixed(1) + '%' },
    { label: 'Sharpe-lite', value: metrics.sharpeLite.toFixed(2) },
    { label: '# Trades', value: String(trades.length) },
  ]

  return (
    <section className="rounded-2xl border bg-white shadow-sm">
      <header className="px-4 py-3 border-b bg-zinc-50 rounded-t-2xl">
        <h3 className="font-semibold">Metrics</h3>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 text-sm">
        {items.map(i => (
          <div key={i.label} className="p-3 rounded-lg bg-zinc-50">
            <div className="text-zinc-600">{i.label}</div>
            <div className="text-lg font-semibold">{i.value}</div>
          </div>
        ))}
      </div>

      <div className="px-4 pb-4 text-sm text-zinc-700">
        <p>
          <strong>Interpretation:</strong> P&amp;L and Return tell you the headline; Max Drawdown shows the pain; 
          Profit Factor {'>'} 1 means gross profits exceed losses; Sharpe-lite rewards smoother equity. 
          Use this to choose parameters that balance growth vs. risk.
        </p>
      </div>
    </section>
  )
}
