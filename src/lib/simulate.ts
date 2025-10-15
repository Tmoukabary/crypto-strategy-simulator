import type { Bar, SimParams } from '../App'
import { atr, bollinger, rsi } from './indicators'

function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function simulate(p: SimParams) {
  const rand = mulberry32(p.seed)
  const bars: Bar[] = []
  let price = 100
  const volBase = p.vol
  const eventProb = p.eventFreq
  for (let i = 0; i < p.steps; i++) {
    const z = normal(rand)
    const jump = rand() < eventProb ? (rand() < 0.5 ? -1 : 1) * p.eventMag * (0.5 + rand()) : 0
    const ret = p.drift + volBase * z + jump
    const close = price * Math.exp(ret)
    const high = Math.max(price, close) * (1 + 0.002 * rand())
    const low = Math.min(price, close) * (1 - 0.002 * rand())
    const vol = Math.abs(ret) * 1e6 * (0.5 + 2*rand())
    bars.push({ idx: i, t: i, open: price, high, low, close, vol })
    price = close
  }

  const closes = bars.map(b => b.close)
  const a = atr(bars, 14)
  const bb = bollinger(closes, 20, 2)
  const r = rsi(closes, 14)
  for (let i = 0; i < bars.length; i++) {
    bars[i].atr = a[i]
    bars[i].bb = { mid: bb.mid[i], upper: bb.upper[i], lower: bb.lower[i] }
    bars[i].rsi = r[i]
  }

  return { bars }
}

function normal(rand: () => number) {
  const u = 1 - rand()
  const v = 1 - rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}
