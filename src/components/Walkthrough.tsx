export default function Walkthrough() {
  return (
    <section className="rounded-2xl border bg-white shadow-sm">
      <header className="px-4 py-3 border-b bg-zinc-50 rounded-t-2xl">
        <h3 className="font-semibold">Coach</h3>
      </header>
      <div className="p-4 text-sm leading-relaxed">
        <ol className="list-decimal pl-5 space-y-2">
          <li><strong>Pick a regime</strong>: Trending, Range, Choppy, or News. Each reshapes the price path.</li>
          <li><strong>Enable a strategy</strong>: Momentum hunts breakouts after volatility + volume expansion. Swing buys dips to lower Bollinger and sells near upper band.</li>
          <li><strong>Press Run</strong> and study the trade markers. Click presets, then tweak parameters to see how P&L and drawdown respond.</li>
        </ol>
        <div className="mt-3 p-3 rounded bg-zinc-50">
          <p className="font-medium">Why Momentum?</p>
          <p>Breakouts often follow compression. We require: price {'>'} recent high, ATR above baseline, and volume z‑score ≥ threshold. That filters weak fakes.</p>
        </div>
        <div className="mt-3 p-3 rounded bg-zinc-50">
          <p className="font-medium">Why Swing?</p>
          <p>Range‑bound markets oscillate. We use Bollinger Bands + RSI to avoid catching a falling knife. Works poorly when trend or news dominates—watch for regime mismatch!</p>
        </div>
      </div>
    </section>
  )
}
