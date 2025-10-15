import type { Bar } from '../App'

export function sma(values: number[], len: number) {
  const out = new Array(values.length).fill(NaN)
  let sum = 0
  for (let i = 0; i < values.length; i++) {
    sum += values[i]
    if (i >= len) sum -= values[i - len]
    if (i >= len - 1) out[i] = sum / len
  }
  return out
}

export function std(values: number[], len: number, mean: number[]) {
  const out = new Array(values.length).fill(NaN)
  for (let i = 0; i < values.length; i++) {
    if (i >= len - 1) {
      let s = 0
      for (let k = i - len + 1; k <= i; k++) s += Math.pow(values[k] - mean[i], 2)
      out[i] = Math.sqrt(s / len)
    }
  }
  return out
}

export function rsi(values: number[], len: number) {
  const out = new Array(values.length).fill(NaN)
  let gain = 0, loss = 0
  for (let i = 1; i < values.length; i++) {
    const ch = values[i] - values[i-1]
    const g = Math.max(ch, 0)
    const l = Math.max(-ch, 0)
    if (i <= len) {
      gain += g; loss += l
      if (i === len) {
        const rs = (gain/len) / ((loss/len)||1e-12)
        out[i] = 100 - 100/(1+rs)
      }
    } else {
      gain = (gain*(len-1) + g)/len
      loss = (loss*(len-1) + l)/len
      const rs = gain / (loss || 1e-12)
      out[i] = 100 - 100/(1+rs)
    }
  }
  return out
}

export function atr(bars: Bar[], len: number) {
  const out = new Array(bars.length).fill(NaN)
  let sum = 0
  for (let i = 0; i < bars.length; i++) {
    const tr = i === 0 ? (bars[i].high - bars[i].low) : Math.max(
      bars[i].high - bars[i].low,
      Math.abs(bars[i].high - bars[i-1].close),
      Math.abs(bars[i].low - bars[i-1].close)
    )
    if (i < len) {
      sum += tr
      if (i === len-1) out[i] = sum / len
    } else {
      out[i] = (out[i-1] * (len-1) + tr) / len
    }
  }
  return out
}

export function bollinger(values: number[], len: number, mult: number) {
  const m = sma(values, len)
  const s = std(values, len, m)
  const upper: number[] = new Array(values.length).fill(NaN)
  const lower: number[] = new Array(values.length).fill(NaN)
  for (let i = 0; i < values.length; i++) {
    if (!Number.isNaN(m[i]) && !Number.isNaN(s[i])) {
      upper[i] = m[i] + mult * s[i]
      lower[i] = m[i] - mult * s[i]
    }
  }
  return { mid: m, upper, lower }
}
