<div align="center">

# ✦ Thuraya · ثُرَيّا

**AI Financial Intelligence — a guiding constellation for decision-makers**

*Named after the Thuraya (Pleiades) star cluster that travelers have navigated by for millennia,*
*Thuraya converts global market, currency and regulatory data into predictive, board-ready insight.*

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white&labelColor=0a1120)
![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white&labelColor=0a1120)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white&labelColor=0a1120)
![i18n](https://img.shields.io/badge/EN%20%2F%20AR-RTL_ready-f6c453?labelColor=0a1120)
![License](https://img.shields.io/badge/License-MIT-34d399?labelColor=0a1120)

</div>

---

## 🌌 What is Thuraya?

Thuraya is an **AI-powered financial intelligence platform** for CFOs, corporate executives,
investors and institutional decision-makers. It analyzes global markets, currency fluctuations
and financial regulations in real time — converting complex data into predictive, actionable
strategic insight.

This repository contains the **MVP: a single-page dashboard** with fully simulated live data,
built to Bloomberg-terminal density with modern SaaS polish (dark navy base, emerald growth
accents, and the signature Thuraya gold).

> ⚠️ **Demo environment.** All market data, signals and regulatory items are simulated.
> Nothing in this application is financial advice.

## ✨ Features

| Module | What it does |
|---|---|
| 📊 **Executive Overview** | Live mock ticker & KPI cards, a central **AI Recommendation Status** gauge (conviction score + top calls), and a predictive trend chart with an AI-projected trajectory and widening confidence band |
| 💱 **Predictive FX & Investment Timing** | Currency pairs & assets with AI signals — **Buy Now / Hold / High Risk** — confidence meters, 48h forecast visuals, AI rationale and optimal entry windows |
| ⚖️ **Regulatory AI Pulse** | A feed of recent financial regulations, each with an **AI Summary**, affected sectors and a **High/Medium/Low impact score**, filterable by impact |
| 🔔 **Smart Alerts & Executive Reporting** | Proactive severity-graded alert log plus a one-click **Generate Executive Report** that simulates an AI pipeline and renders an instant C-level briefing (copyable) |
| 🌐 **EN / AR with full RTL** | One-click language toggle: the entire layout mirrors right-to-left, typography switches to Tajawal, and all content renders in Arabic — while charts and prices stay LTR per regional fintech convention |

## 🛠 Tech Stack

- **React 19** — UI (hooks + context, no state library needed at MVP scale)
- **Vite 7** — dev server & production bundler
- **Tailwind CSS 4** — styling via the `@tailwindcss/vite` plugin, logical (RTL-safe) utilities throughout
- **lucide-react** — iconography
- **Hand-rolled SVG charts** — sparklines, predictive area charts, conviction gauge (zero chart-lib dependencies)

## 🚀 Getting Started

**Prerequisites:** [Node.js](https://nodejs.org) ≥ 20.19 (LTS 22 recommended) and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:5173)
npm run dev

# 3. Production build (outputs to dist/)
npm run build

# 4. Preview the production build locally
npm run preview
```

## 📁 Project Structure

```
thuraya/
├── index.html                     # Entry document (fonts, meta, #root)
├── package.json
├── vite.config.js                 # Vite + React + Tailwind plugins
├── docs/
│   └── BLUEPRINT.md               # Phase-1 MVP architecture map (IA, components, state)
└── src/
    ├── main.jsx                   # React bootstrap
    ├── App.jsx                    # Shell: provider, backdrop, tab routing, footer
    ├── index.css                  # Tailwind theme tokens, fonts, animations
    ├── i18n/
    │   ├── LanguageContext.jsx    # lang state, t()/pick(), <html dir> side-effect
    │   └── translations.js        # Full EN/AR UI dictionary
    ├── data/
    │   └── mockData.js            # Seeded series generator + all bilingual domain data
    ├── hooks/
    │   └── useLiveQuotes.js       # Interval random-walk "live market feed"
    └── components/
        ├── layout/                # Navbar (logo, tabs, EN/AR toggle) · TickerBar
        ├── shared/                # AreaChart · Sparkline · Badge · SectionHeader · palette
        ├── dashboard/Overview.jsx
        ├── fx/FxSignals.jsx
        ├── regulatory/RegPulse.jsx
        └── alerts/AlertsReports.jsx
```

The full architecture rationale — information architecture, component interaction map, and
the state/RTL strategy — lives in [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md).

## 🌐 Internationalization & RTL

- The EN/AR toggle sets `document.documentElement.dir`, letting the browser mirror the
  entire flex/grid layout natively — no duplicated components.
- Only **logical** Tailwind utilities are used (`ms-*`, `me-*`, `border-e`, `text-start`),
  so no per-direction style overrides exist anywhere.
- Financial charts, the price ticker and numeric clusters are pinned `dir="ltr"`,
  matching institutional fintech convention in Arabic-language products.

## 🗺 Roadmap

- [ ] Real market data over WebSocket + authentication
- [ ] LLM-backed regulatory ingestion & summarization pipeline
- [ ] Persisted user preferences and alert routing (email/Slack)
- [ ] PDF export for executive reports
- [ ] Deep-linkable views via React Router

## 📄 License

MIT — free to use, modify and distribute.

---

<div align="center">
<sub>✦ Built as an MVP demonstration. All data is simulated and not financial advice. ✦</sub>
</div>
