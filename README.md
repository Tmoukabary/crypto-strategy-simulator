# Crypto Strategy Simulator – React + TypeScript + Vite + Tailwind

## Overview
This simulator helps you **learn and practice profitable crypto trading strategies** safely using synthetic price data — no exchange APIs or real money. You can simulate price action, test Momentum and Swing strategies, tweak risk controls, and see how different market regimes behave.

## Setup
```bash
npm i
npm run dev

Strategy Modules
1. Momentum Breakout

When to use: Trending or breakout markets.

Logic: Go long when close > recent high (N-bar lookback), volatility expanding (ATR%), and volume spike (z-score ≥ k).

Params:

Lookback N: 5–60 (default 20)

ATR% threshold: 1.0–2.0 (default 1.2)

Volume z ≥: 0–3 (default 1)

Take profit %: 0.5–5 (default 2)

Stop loss %: 0.3–3 (default 1)

Trailing ATR: 1–3 (default 1.5)

Teaches: Momentum follows strength. Breakouts work best after compression.

2. Swing / Mean-Reversion

When to use: Range-bound or sideways markets.

Logic: Buy near lower Bollinger Band + RSI<30; sell near upper band + RSI>70.

Params:

BB length m: 10–50 (default 20)

BB std s: 1.5–3 (default 2)

RSI length: 7–21 (default 14)

ATR stop x: 0.5–2 (default 1)

Teaches: Buy fear, sell greed. Loses badly in strong trends.


| Metric             | Meaning               | Interpretation              |
| ------------------ | --------------------- | --------------------------- |
| **P&L / Return %** | Total profit          | Headline performance        |
| **Win rate**       | % profitable trades   | 50–70% is healthy           |
| **Avg/trade**      | Mean return per trade | Higher = efficient strategy |
| **Profit factor**  | Gross profit ÷ loss   | >1 = profitable             |
| **Max DD**         | Max drawdown          | Measures pain/risk          |
| **Sharpe-lite**    | Return ÷ volatility   | Smoothness of returns       |
| **# Trades**       | Number of positions   | Too many = overtrading      |

| Preset          | Drift μ | Vol σ | Events         | Description                       |
| --------------- | ------- | ----- | -------------- | --------------------------------- |
| **Trending**    | High +  | Med   | Low            | Smooth uptrend, good for Momentum |
| **Range-bound** | ≈0      | Low   | Low            | Mean-reversion ideal              |
| **Choppy**      | ≈0      | High  | Med            | Whipsaw zone, hard for both       |
| **News Spike**  | Small + | Med   | High freq/size | Simulates sudden pumps/crashes    |
