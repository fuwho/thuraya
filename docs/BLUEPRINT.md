# Thuraya (ثُرَيّا) — MVP Blueprint & Architecture Map

> **Phase 1 deliverable.** This document is the structural map of the MVP: information
> architecture, component interaction map, and state-management strategy. The code in
> `src/` implements this blueprint one-to-one.

---

## 1. Product Frame

| Dimension | Decision |
|---|---|
| Product | AI-powered financial intelligence platform — "a guiding constellation for decision-makers" |
| Audience | CFOs, corporate executives, investors, institutional decision-makers |
| MVP form factor | Single-page dashboard application (SPA), four views behind tab navigation |
| Aesthetic | Bloomberg-terminal density × Stripe/Linear polish; dark navy base, emerald = growth, gold/amber = the Thuraya star |
| Languages | English (default, LTR) and Arabic (RTL) via a one-click toggle |
| Data | Fully simulated (deterministic seeded series + live random-walk ticks). No backend in MVP. |

---

## 2. Information Architecture (IA)

### 2.1 Application shell

```
App (LanguageProvider)
└── Shell
    ├── Backdrop            — fixed decorative layer: star field + amber/emerald glows
    ├── Navbar (sticky)     — ThurayaMark logo · 4 view tabs · LIVE indicator · EN/AR toggle
    ├── TickerBar           — infinite marquee of live global quotes (always LTR)
    ├── <main>              — exactly ONE active view, keyed remount → fade-up transition
    │   ├── [overview]    Overview        — Executive Overview
    │   ├── [fx]          FxSignals       — Predictive FX & Investment Timing
    │   ├── [regulatory]  RegPulse        — Regulatory AI Pulse
    │   └── [alerts]      AlertsReports   — Smart Alerts & Executive Reporting
    └── Footer              — demo-data disclaimer + brand line
```

### 2.2 Navigation hierarchy & flow

- **Level 0 — Shell chrome.** Persistent across all views: Navbar, TickerBar, Footer.
  The ticker keeps every view feeling "live" regardless of which tab is open.
- **Level 1 — Views (tabs).** Flat, four siblings. Landing view is `overview`
  (the C-level "10-second read"), with the three specialist views one click away.
  Desktop: inline tab row in the navbar. Mobile: horizontally scrollable tab strip
  under the logo row.
- **Level 2 — In-view drill-downs.** Each view has exactly one drill-down gesture:
  - Overview → timeframe switch (1D/1W/1M/1Y) on the predictive chart
  - FX → select a currency pair → detail pane (forecast, rationale, entry window, risk)
  - Regulatory → filter by impact + expand a regulation → AI summary, sectors, score
  - Alerts → generate report → simulated pipeline → rendered executive report

### 2.3 View states

| View | States |
|---|---|
| Shell | `tab ∈ {overview, fx, regulatory, alerts}` · `lang ∈ {en, ar}` |
| Overview | `timeframe ∈ {1D, 1W, 1M, 1Y}` |
| FxSignals | `selectedPairId` (always one selected; defaults to first pair) |
| RegPulse | `filter ∈ {all, high, medium, low}` · `openId` (accordion, nullable) |
| AlertsReports | `reportStatus ∈ {idle → generating(step 0…3) → ready}` · `copied` flag |

---

## 3. Component Map

### 3.1 Inventory

| Component | File | Purpose | Reads | Owns state |
|---|---|---|---|---|
| `App` | `src/App.jsx` | Mounts `LanguageProvider`, renders Shell | — | — |
| `Shell` | `src/App.jsx` | Layout + active-view switch | `t()` | `tab` |
| `Backdrop` | `src/App.jsx` | Star-field + gradient glows (pure decoration) | — | — |
| `Navbar` / `ThurayaMark` | `components/layout/Navbar.jsx` | Branding, tabs, EN/AR toggle, LIVE pulse | `lang, t()` | — (lifts `tab` up) |
| `TickerBar` | `components/layout/TickerBar.jsx` | Marquee of live quotes | `useLiveQuotes` | — |
| `Overview` | `components/dashboard/Overview.jsx` | KPI row · predictive chart · AI status · watchlist | mock data + live quotes | `timeframe` |
| `Gauge` | in `Overview.jsx` | SVG conviction-score ring (78/100) | props | — |
| `FxSignals` | `components/fx/FxSignals.jsx` | Pair list + AI signal detail pane | `fxSignals` | `selectedPairId` |
| `RegPulse` | `components/regulatory/RegPulse.jsx` | Regulation feed, impact filter, AI summaries | `regulations` | `filter`, `openId` |
| `AlertsReports` | `components/alerts/AlertsReports.jsx` | Alert log + report generator | `alerts`, `executiveReport` | `status`, `step`, `generatedAt`, `copied` |
| `AreaChart` | `components/shared/AreaChart.jsx` | History (solid) + AI forecast (dashed) + widening confidence band + "now" divider | props | — |
| `Sparkline` | `components/shared/Sparkline.jsx` | Micro trend line for KPI cards / pair rows / watchlist | props | — |
| `Badge` | `components/shared/Badge.jsx` | Pill for signals, impact, severity | props | — |
| `SectionHeader` | `components/shared/SectionHeader.jsx` | View title + subtitle with star accent | `t()` | — |
| `useLiveQuotes` | `hooks/useLiveQuotes.js` | Interval-driven random-walk over base quotes | `baseQuotes` | internal `quotes` |
| mock data | `data/mockData.js` | Seeded series generator + all domain content (bilingual) | — | — |
| translations | `i18n/translations.js` + `LanguageContext.jsx` | UI strings EN/AR, `t()` + `pick()` helpers, `dir` side-effect | — | `lang` |

### 3.2 Interaction map (who reacts to what)

```
user clicks tab ──────────► Shell.tab ──► unmount old view, mount new (fade-up)
user clicks EN/AR ────────► LanguageContext.lang
                              ├─► document.documentElement.dir = rtl|ltr  (whole layout flips)
                              ├─► document.documentElement.lang          (font switches to Tajawal)
                              └─► every t()/pick() consumer re-renders with translated content
2s interval tick ─────────► useLiveQuotes.quotes ──► TickerBar rows + Overview watchlist
                                                     (price + Δ% recolor green/red per tick)
user clicks timeframe ────► Overview.timeframe ──► AreaChart gets a different seeded series
user clicks FX pair row ──► FxSignals.selectedPairId ──► detail pane: forecast chart,
                                                          rationale, entry window, risk meter
user clicks impact chip ──► RegPulse.filter ──► feed list filtered, counts stay global
user expands regulation ──► RegPulse.openId ──► AI summary + sectors + 10-segment score
user clicks Generate ─────► AlertsReports.status = generating
                              └─ 650ms interval walks step 0→3 (pipeline messages, progress bar)
                                 └─► status = ready ──► report rendered, Copy/Regenerate enabled
user clicks Copy ─────────► clipboard gets plain-text report in the ACTIVE language
```

---

## 4. State-Management Strategy

### 4.1 Principles

1. **Local-first.** Every piece of state lives in the lowest component that needs it.
   The only cross-cutting concern — language/direction — is a single React Context.
   No Redux/Zustand at MVP scale: four views, six state atoms, zero shared mutations.
2. **Derived, never duplicated.** Filtered regulation lists, top-3 AI calls, and chart
   point geometry are computed from source data at render time (`useMemo` where the
   computation is non-trivial), so there is exactly one source of truth per fact.
3. **Simulated live data is a hook, not a store.** `useLiveQuotes(intervalMs)` runs a
   bounded random walk (per-instrument volatility) on an interval and cleans up on
   unmount. Components that want live prices opt in; everything else stays static and
   re-render-free.
4. **Deterministic mock series.** All charts use a seeded LCG (`makeSeries`) so the
   visuals are organic but identical on every reload — critical for demos/screenshots.

### 4.2 Live updates

- TickerBar and the Overview watchlist each mount their own `useLiveQuotes` instance
  (2–2.5s cadence). Updates are immutable maps over the previous quote array; React
  reconciles cheaply because row identity is stable (`id`).
- The report "generation" is a `setInterval` walking a 4-step pipeline; the interval id
  lives in a `ref` and is cleared on unmount and on regenerate, so rapid clicking or
  tab-switching mid-generation can't leak timers.

### 4.3 Tab switches

The active view is remounted via `key={tab}`, which (a) triggers the `fade-up`
entrance animation and (b) resets drill-down state on return — deliberate for an MVP:
each visit starts from the canonical state, avoiding stale-selection bugs for free.

### 4.4 EN/AR — the LTR→RTL conversion

This is a **layout strategy, not a component fork**. One codebase renders both:

| Concern | Mechanism |
|---|---|
| Direction flip | `LanguageProvider` effect sets `document.documentElement.dir = "rtl"` — the browser mirrors the entire flex/grid layout natively |
| Spacing/alignment | Only **logical** utilities are used (`ms-*`, `me-*`, `border-e`, `text-start`, `text-end`) — never `ml/mr/left/right` — so nothing needs per-direction overrides |
| Typography | `html[lang="ar"] body { font-family: Tajawal }` swaps Inter → Tajawal |
| UI strings | `t("path.to.key")` against a nested EN/AR dictionary |
| Domain content | Bilingual objects `{ en, ar }` in mock data, resolved by `pick()` |
| Charts & prices | SVG charts, the ticker strip, and numeric clusters are pinned `dir="ltr"` — financial time axes and figures read left-to-right even in Arabic UIs (standard regional fintech convention) |
| Numerals | Western digits kept in both languages (institutional finance convention) |

---

## 5. Data Model (mock layer)

```
Quote        { id, symbol, price, change, decimals, volatility }
FxSignal     { id, pair, price, decimals, change, signal: buy|hold|risk,
               confidence: 0-100, riskScore: 0-100,
               chart: { history[20], forecast[10] },
               rationale: {en, ar}, window: {en, ar} }
Regulation   { id, impact: high|medium|low, score: 0-10, date, authority,
               region: {en, ar}, title: {en, ar}, summary: {en, ar},
               sectors: [{en, ar}] }
Alert        { id, severity: critical|warning|info, time, unread,
               title: {en, ar}, detail: {en, ar} }
Report       { summary|risks|opportunities|actions: { en: string[], ar: string[] } }
```

Swapping mock → real is a seam, not a rewrite: replace `useLiveQuotes` with a
WebSocket/TanStack Query hook and `data/mockData.js` with API adapters returning the
same shapes.

---

## 6. Design System Tokens

| Token | Value | Role |
|---|---|---|
| `night-950 … night-700` | `#050810 → #1c2a47` | Backgrounds, panels, borders |
| `star-200 … star-500` | `#ffe7ab → #e3a92e` | Thuraya gold — brand, forecasts, focus |
| `emerald-*` | Tailwind default | Growth, buy signals, positive deltas |
| `rose-*` | Tailwind default | Risk, high impact, negative deltas |
| `sky-*` | Tailwind default | Informational accents |
| Fonts | Inter (EN) / Tajawal (AR) | `tabular-nums` on all figures |
| Surfaces | `.panel` = rounded-2xl, 1px white/5 border, blurred night-900/70 | Every card |
| Motion | `marquee` (ticker), `fade-up` (view/accordion entrances), `ping` (live dots) | Subtle, non-blocking |

---

## 7. Post-MVP Roadmap (out of scope, designed for)

1. Real market data (WebSocket) + auth/tenancy
2. Regulatory ingestion pipeline (LLM summarization of primary sources)
3. Persisted user preferences (language, watchlist) and alert routing (email/Slack)
4. PDF export for the executive report
5. Route-based navigation (React Router) once views need deep links
