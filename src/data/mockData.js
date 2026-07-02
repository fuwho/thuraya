// Deterministic pseudo-random walk (seeded LCG) so charts look organic
// but render identically on every reload — demo-stable visuals.
function seeded(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function makeSeries(start, drift, vol, n, seed = 1) {
  const rnd = seeded(seed);
  const out = [start];
  for (let i = 1; i < n; i++) {
    out.push(out[i - 1] * (1 + drift + (rnd() - 0.5) * vol));
  }
  return out;
}

export const baseQuotes = [
  { id: "eurusd", symbol: "EUR/USD", price: 1.0876, change: 0.34, decimals: 4, volatility: 0.0012 },
  { id: "gbpusd", symbol: "GBP/USD", price: 1.2712, change: -0.12, decimals: 4, volatility: 0.0012 },
  { id: "usdjpy", symbol: "USD/JPY", price: 157.42, change: 0.51, decimals: 2, volatility: 0.0018 },
  { id: "usdsar", symbol: "USD/SAR", price: 3.7502, change: 0.0, decimals: 4, volatility: 0.0001 },
  { id: "xauusd", symbol: "XAU/USD", price: 2361.5, change: 0.86, decimals: 1, volatility: 0.002 },
  { id: "btcusd", symbol: "BTC/USD", price: 96540, change: 2.14, decimals: 0, volatility: 0.005 },
  { id: "spx", symbol: "S&P 500", price: 5482.7, change: 0.42, decimals: 1, volatility: 0.001 },
  { id: "tasi", symbol: "TASI", price: 11894.3, change: -0.28, decimals: 1, volatility: 0.0014 },
  { id: "ftse", symbol: "FTSE 100", price: 8221.4, change: 0.15, decimals: 1, volatility: 0.001 },
  { id: "nikkei", symbol: "Nikkei 225", price: 39875.9, change: 1.02, decimals: 1, volatility: 0.0018 },
];

// Static micro-trends for the Overview watchlist rows.
export const quoteSparks = Object.fromEntries(
  baseQuotes.map((q, i) => [q.id, makeSeries(100, 0, 0.04, 16, 60 + i)])
);

function withForecast(history, drift, seed) {
  const forecast = makeSeries(history[history.length - 1], drift, 0.004, 9, seed).slice(1);
  return { history, forecast };
}

// Composite-index series per timeframe (Overview predictive chart).
export const compositeTrend = {
  "1D": withForecast(makeSeries(102.4, 0.0012, 0.006, 24, 11), 0.0022, 111),
  "1W": withForecast(makeSeries(99.8, 0.0018, 0.009, 24, 23), 0.0026, 222),
  "1M": withForecast(makeSeries(95.2, 0.0028, 0.012, 24, 37), 0.002, 333),
  "1Y": withForecast(makeSeries(82.5, 0.0042, 0.02, 24, 53), 0.0034, 444),
};

const signalDrift = { buy: 0.0016, hold: 0.0002, risk: -0.0018 };

function fxChart(price, signal, seed) {
  const history = makeSeries(price, 0, 0.006, 20, seed);
  const forecast = makeSeries(history[history.length - 1], signalDrift[signal], 0.003, 11, seed + 7).slice(1);
  return { history, forecast };
}

export const fxSignals = [
  {
    id: "eurusd",
    pair: "EUR/USD",
    price: 1.0876,
    decimals: 4,
    change: 0.34,
    signal: "buy",
    confidence: 87,
    riskScore: 32,
    chart: fxChart(1.0876, "buy", 101),
    rationale: {
      en: "The ECB easing cycle is fully priced in while US disinflation is accelerating. Momentum, positioning and rate-differential models all align bullish for the next 48 hours.",
      ar: "دورة التيسير لدى المركزي الأوروبي مُسعّرة بالكامل بينما يتسارع تراجع التضخم الأمريكي. تتوافق نماذج الزخم والتمركز وفوارق الفائدة على اتجاه صاعد خلال 48 ساعة القادمة.",
    },
    window: { en: "Next 6–12 hours", ar: "خلال 6–12 ساعة القادمة" },
  },
  {
    id: "xauusd",
    pair: "XAU/USD",
    price: 2361.5,
    decimals: 1,
    change: 0.86,
    signal: "buy",
    confidence: 81,
    riskScore: 38,
    chart: fxChart(2361.5, "buy", 102),
    rationale: {
      en: "Central-bank gold accumulation and softening real yields keep the structural bid intact. A confirmed breakout above $2,350 opens room toward $2,420.",
      ar: "استمرار تراكم البنوك المركزية للذهب وتراجع العوائد الحقيقية يدعمان الطلب الهيكلي. تجاوز مستوى 2,350 دولاراً يفتح المجال نحو 2,420 دولاراً.",
    },
    window: { en: "Next 24 hours", ar: "خلال 24 ساعة القادمة" },
  },
  {
    id: "gbpusd",
    pair: "GBP/USD",
    price: 1.2712,
    decimals: 4,
    change: -0.12,
    signal: "hold",
    confidence: 64,
    riskScore: 47,
    chart: fxChart(1.2712, "hold", 103),
    rationale: {
      en: "Sterling is range-bound ahead of the BoE minutes. Options skew is neutral and the model sees no edge until a break of the 1.2650–1.2780 range.",
      ar: "الإسترليني يتحرك ضمن نطاق محدود قبل محضر بنك إنجلترا. انحراف الخيارات محايد ولا يرى النموذج أفضلية قبل كسر نطاق 1.2650–1.2780.",
    },
    window: { en: "Await BoE minutes (Thu)", ar: "بانتظار محضر بنك إنجلترا (الخميس)" },
  },
  {
    id: "usdjpy",
    pair: "USD/JPY",
    price: 157.42,
    decimals: 2,
    change: 0.51,
    signal: "risk",
    confidence: 78,
    riskScore: 84,
    chart: fxChart(157.42, "risk", 104),
    rationale: {
      en: "The pair trades deep in the MoF intervention zone. The model assigns a 68% probability of verbal or direct intervention within 48 hours — asymmetric downside risk.",
      ar: "الزوج يتداول في عمق منطقة تدخل وزارة المالية اليابانية. يقدّر النموذج احتمال تدخل لفظي أو مباشر بنسبة 68% خلال 48 ساعة — مخاطر هبوط غير متكافئة.",
    },
    window: { en: "Avoid new exposure", ar: "تجنّب مراكز جديدة" },
  },
  {
    id: "usdsar",
    pair: "USD/SAR",
    price: 3.7502,
    decimals: 4,
    change: 0.0,
    signal: "hold",
    confidence: 96,
    riskScore: 8,
    chart: fxChart(3.7502, "hold", 105),
    rationale: {
      en: "The peg remains firmly anchored; SAMA reserves cover 20+ months of imports. No de-peg premium detected in the forwards market.",
      ar: "ربط العملة راسخ؛ احتياطيات البنك المركزي السعودي تغطي أكثر من 20 شهراً من الواردات. لا توجد علاوة فك ربط في سوق العقود الآجلة.",
    },
    window: { en: "Stable — treasury ops only", ar: "مستقر — لعمليات الخزينة فقط" },
  },
  {
    id: "btcusd",
    pair: "BTC/USD",
    price: 96540,
    decimals: 0,
    change: 2.14,
    signal: "risk",
    confidence: 71,
    riskScore: 76,
    chart: fxChart(96540, "risk", 106),
    rationale: {
      en: "Funding rates are overheated and leverage is crowded near the highs. The model flags elevated liquidation-cascade risk despite bullish spot flows.",
      ar: "معدلات التمويل محمومة والرافعة المالية مزدحمة قرب القمم. يرصد النموذج مخاطر تصفية متسلسلة مرتفعة رغم التدفقات الشرائية الفورية.",
    },
    window: { en: "Wait for funding reset", ar: "انتظار إعادة ضبط معدلات التمويل" },
  },
];

export const regulations = [
  {
    id: "basel",
    impact: "high",
    score: 8.7,
    date: "2026-06-28",
    authority: "Federal Reserve",
    region: { en: "United States", ar: "الولايات المتحدة" },
    title: {
      en: "Basel III Endgame — Final Capital Rules for Large Banks",
      ar: "بازل 3 النهائية — قواعد رأس المال للبنوك الكبرى",
    },
    summary: {
      en: "Final rules raise risk-weighted capital requirements ~9% for banks above $100B in assets, with expanded operational-risk charges. Expect tighter corporate credit pricing and higher hedging costs from H1 2027; treasury teams should reprice revolving facilities now.",
      ar: "ترفع القواعد النهائية متطلبات رأس المال المرجّح بالمخاطر بنحو 9% للبنوك التي تتجاوز أصولها 100 مليار دولار، مع رسوم موسّعة للمخاطر التشغيلية. يُتوقع تشديد تسعير الائتمان للشركات وارتفاع تكاليف التحوط اعتباراً من النصف الأول من 2027؛ وعلى فرق الخزينة إعادة تسعير التسهيلات المتجددة الآن.",
    },
    sectors: [
      { en: "Banking", ar: "الخدمات المصرفية" },
      { en: "Capital Markets", ar: "أسواق المال" },
      { en: "Corporate Treasury", ar: "خزينة الشركات" },
    ],
  },
  {
    id: "eu-ai",
    impact: "high",
    score: 8.1,
    date: "2026-06-25",
    authority: "European Commission",
    region: { en: "European Union", ar: "الاتحاد الأوروبي" },
    title: {
      en: "EU AI Act — High-Risk Classification for Credit & Trading Models",
      ar: "قانون الذكاء الاصطناعي الأوروبي — تصنيف نماذج الائتمان والتداول عالية المخاطر",
    },
    summary: {
      en: "Credit-scoring and algorithmic-trading models are confirmed as high-risk systems requiring conformity assessments, audit trails and human oversight by August 2027. Institutions using third-party models remain fully liable — vendor due diligence becomes a board-level item.",
      ar: "تم تأكيد تصنيف نماذج التقييم الائتماني والتداول الخوارزمي كأنظمة عالية المخاطر تتطلب تقييمات مطابقة وسجلات تدقيق وإشرافاً بشرياً بحلول أغسطس 2027. وتظل المؤسسات المستخدمة لنماذج طرف ثالث مسؤولة بالكامل — لتصبح العناية الواجبة بالمورّدين بنداً على مستوى مجلس الإدارة.",
    },
    sectors: [
      { en: "FinTech", ar: "التقنية المالية" },
      { en: "Asset Management", ar: "إدارة الأصول" },
      { en: "Retail Banking", ar: "الخدمات المصرفية للأفراد" },
    ],
  },
  {
    id: "sama-ob",
    impact: "medium",
    score: 6.4,
    date: "2026-06-21",
    authority: "SAMA",
    region: { en: "Saudi Arabia", ar: "المملكة العربية السعودية" },
    title: {
      en: "SAMA Open Banking Framework — Phase 2 (Payment Initiation)",
      ar: "إطار الخدمات المصرفية المفتوحة — المرحلة الثانية (بدء المدفوعات)",
    },
    summary: {
      en: "Phase 2 mandates payment-initiation APIs for all licensed banks by Q2 2027, expanding beyond account information. Opens corporate payment-automation opportunities; banks face new API uptime SLAs of 99.5%.",
      ar: "تُلزم المرحلة الثانية جميع البنوك المرخصة بتوفير واجهات برمجية لبدء المدفوعات بحلول الربع الثاني من 2027، متجاوزةً خدمات معلومات الحسابات. تفتح المرحلة فرصاً لأتمتة مدفوعات الشركات؛ وتواجه البنوك اتفاقيات مستوى خدمة جديدة بنسبة توافر 99.5%.",
    },
    sectors: [
      { en: "Banking", ar: "الخدمات المصرفية" },
      { en: "Payments", ar: "المدفوعات" },
      { en: "FinTech", ar: "التقنية المالية" },
    ],
  },
  {
    id: "vara",
    impact: "medium",
    score: 5.8,
    date: "2026-06-18",
    authority: "VARA",
    region: { en: "United Arab Emirates", ar: "الإمارات العربية المتحدة" },
    title: {
      en: "VARA Custody Rulebook Update — Segregation & Proof of Reserves",
      ar: "تحديث قواعد الحفظ لدى «فارا» — الفصل وإثبات الاحتياطيات",
    },
    summary: {
      en: "Virtual-asset custodians in Dubai must implement client-asset segregation and publish quarterly proof-of-reserves attestations from Q4 2026. Raises compliance costs but strengthens institutional confidence in regional digital-asset infrastructure.",
      ar: "يتعين على أمناء حفظ الأصول الافتراضية في دبي تطبيق فصل أصول العملاء ونشر شهادات إثبات احتياطيات ربع سنوية اعتباراً من الربع الأخير من 2026. يرفع ذلك تكاليف الامتثال لكنه يعزز الثقة المؤسسية في البنية التحتية الإقليمية للأصول الرقمية.",
    },
    sectors: [
      { en: "Digital Assets", ar: "الأصول الرقمية" },
      { en: "Custody", ar: "خدمات الحفظ" },
    ],
  },
  {
    id: "fca-sdr",
    impact: "low",
    score: 3.2,
    date: "2026-06-12",
    authority: "FCA",
    region: { en: "United Kingdom", ar: "المملكة المتحدة" },
    title: {
      en: "FCA Sustainability Disclosure — Labelling Extension to Portfolio Management",
      ar: "إفصاحات الاستدامة — توسيع نطاق التصنيف ليشمل إدارة المحافظ",
    },
    summary: {
      en: "Sustainability labels extend to discretionary portfolio management from December 2026. Mostly administrative for firms already SDR-compliant; marketing materials will need re-approval.",
      ar: "تمتد تصنيفات الاستدامة لتشمل إدارة المحافظ التقديرية اعتباراً من ديسمبر 2026. الأثر إداري في معظمه على الشركات الملتزمة أصلاً بنظام الإفصاح؛ وستحتاج المواد التسويقية إلى إعادة اعتماد.",
    },
    sectors: [
      { en: "Wealth Management", ar: "إدارة الثروات" },
      { en: "ESG", ar: "الاستدامة والحوكمة" },
    ],
  },
];

export const alerts = [
  {
    id: 1,
    severity: "critical",
    time: "09:42",
    unread: true,
    title: {
      en: "USD/JPY intervention probability crossed 65%",
      ar: "احتمال التدخل في دولار/ين تجاوز 65%",
    },
    detail: {
      en: "MoF rhetoric intensified; the options market is pricing a 250-pip downside gap. Hedge unprotected JPY payables.",
      ar: "تصاعدت تصريحات وزارة المالية اليابانية؛ ويسعّر سوق الخيارات فجوة هبوط بواقع 250 نقطة. قم بالتحوط للمدفوعات غير المحمية بالين.",
    },
  },
  {
    id: 2,
    severity: "critical",
    time: "08:15",
    unread: true,
    title: {
      en: "High-impact regulation detected: Basel III Endgame",
      ar: "رصد تشريع عالي التأثير: قواعد بازل 3 النهائية",
    },
    detail: {
      en: "Impact score 8.7/10 for corporate credit lines. Full AI summary available in Regulatory Pulse.",
      ar: "درجة التأثير 8.7/10 على خطوط الائتمان للشركات. الملخص الكامل متاح في نبض التشريعات.",
    },
  },
  {
    id: 3,
    severity: "warning",
    time: "07:58",
    unread: false,
    title: {
      en: "Gold breakout confirmed above $2,350",
      ar: "تأكيد اختراق الذهب فوق 2,350 دولاراً",
    },
    detail: {
      en: "Momentum signal upgraded to Buy — conviction 81%. Target zone $2,420.",
      ar: "تمت ترقية إشارة الزخم إلى شراء — بقناعة 81%. المنطقة المستهدفة 2,420 دولاراً.",
    },
  },
  {
    id: 4,
    severity: "warning",
    time: "06:30",
    unread: false,
    title: {
      en: "Portfolio FX exposure above policy threshold",
      ar: "انكشاف المحفظة على العملات تجاوز حد السياسة",
    },
    detail: {
      en: "Unhedged EUR exposure reached 12.4% vs the 10% policy cap. Review hedge ratios.",
      ar: "بلغ الانكشاف غير المُتحوَّط على اليورو 12.4% مقابل سقف 10% في السياسة. راجع نسب التحوط.",
    },
  },
  {
    id: 5,
    severity: "info",
    time: "05:00",
    unread: false,
    title: {
      en: "Nightly model retrain completed",
      ar: "اكتملت إعادة تدريب النماذج الليلية",
    },
    detail: {
      en: "12 signal models refreshed on 4.2M new data points. Average validation accuracy 94.1%.",
      ar: "تم تحديث 12 نموذج إشارات على 4.2 مليون نقطة بيانات جديدة. متوسط دقة التحقق 94.1%.",
    },
  },
];

export const executiveReport = {
  summary: {
    en: [
      "Global risk posture is constructive: the composite index is up 0.4% with AI conviction at 78/100 and an open opportunity window in EUR/USD and gold.",
      "Two high-impact regulations (Basel III Endgame, EU AI Act) require board attention this quarter; combined compliance exposure is assessed as manageable but time-sensitive.",
      "The primary tactical risk is USD/JPY intervention (68% probability within 48h) affecting unhedged JPY payables.",
    ],
    ar: [
      "الوضع العالمي للمخاطر إيجابي: المؤشر المركّب مرتفع 0.4% مع قناعة للذكاء الاصطناعي عند 78/100 ونافذة فرص مفتوحة في اليورو/دولار والذهب.",
      "تشريعان عاليا التأثير (بازل 3 النهائية وقانون الذكاء الاصطناعي الأوروبي) يتطلبان اهتمام مجلس الإدارة هذا الربع؛ ويُقيَّم الانكشاف الامتثالي المجمّع بأنه قابل للإدارة لكنه حساس زمنياً.",
      "الخطر التكتيكي الأبرز هو تدخل محتمل في الدولار/ين (باحتمال 68% خلال 48 ساعة) بما يؤثر على المدفوعات غير المُتحوَّطة بالين.",
    ],
  },
  risks: {
    en: [
      "USD/JPY: asymmetric downside from the MoF intervention zone.",
      "Unhedged EUR exposure at 12.4% exceeds the 10% policy cap.",
      "Crypto leverage crowding raises liquidation-cascade risk.",
    ],
    ar: [
      "دولار/ين: مخاطر هبوط غير متكافئة من منطقة تدخل وزارة المالية.",
      "الانكشاف غير المُتحوَّط على اليورو عند 12.4% يتجاوز سقف السياسة البالغ 10%.",
      "ازدحام الرافعة المالية في الأصول الرقمية يرفع مخاطر التصفية المتسلسلة.",
    ],
  },
  opportunities: {
    en: [
      "EUR/USD long — 87% conviction, optimal window in the next 6–12 hours.",
      "Gold breakout above $2,350 targets $2,420 with 81% conviction.",
      "SAMA Open Banking Phase 2 opens corporate payment-automation partnerships.",
    ],
    ar: [
      "شراء اليورو/دولار — قناعة 87%، والنافذة المثلى خلال 6–12 ساعة.",
      "اختراق الذهب فوق 2,350 دولاراً يستهدف 2,420 دولاراً بقناعة 81%.",
      "المرحلة الثانية من الخدمات المصرفية المفتوحة تفتح شراكات لأتمتة مدفوعات الشركات.",
    ],
  },
  actions: {
    en: [
      "Hedge JPY payables before the Tokyo open.",
      "Rebalance EUR exposure to policy limits within 5 trading days.",
      "Commission a Basel III capital-impact assessment for credit facilities.",
      "Stand up an EU AI Act model-inventory workstream this month.",
    ],
    ar: [
      "التحوط لمدفوعات الين قبل افتتاح جلسة طوكيو.",
      "إعادة موازنة الانكشاف على اليورو ضمن حدود السياسة خلال 5 أيام تداول.",
      "تكليف فريق بتقييم أثر بازل 3 على رأس المال والتسهيلات الائتمانية.",
      "إطلاق مسار عمل لحصر النماذج وفق قانون الذكاء الاصطناعي الأوروبي هذا الشهر.",
    ],
  },
};
