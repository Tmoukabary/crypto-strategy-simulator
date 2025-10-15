import { Bar, Trade } from '../App'

function download(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

export default function DownloadButtons({ bars, equity, drawdown, trades }: { bars: Bar[]; equity: number[]; drawdown: number[]; trades: Trade[] }) {
  const dlTrades = () => download('trades.json', JSON.stringify(trades, null, 2))
  const dlEquity = () => {
    const lines = ['bar,timestamp,price,equity,drawdown']
    for (let i = 0; i < equity.length; i++) {
      const b = bars[i] ?? { t: 0, close: 0 }
      lines.push(`${i},${b.t},${b.close},${equity[i]},${drawdown[i] ?? 0}`)
    }
    download('equity.csv', lines.join('\n'))
  }
  return (
    <div className="flex gap-2">
      <button className="px-3 py-1.5 rounded bg-white border shadow-sm" onClick={dlTrades} aria-label="Download trades JSON">Export Trades JSON</button>
      <button className="px-3 py-1.5 rounded bg-white border shadow-sm" onClick={dlEquity} aria-label="Download equity CSV">Export Equity CSV</button>
    </div>
  )
}
