// Rich bilingual (EN/AR) regulatory-intelligence dataset.
// UI labels for keys (category/jurisdiction/sector/status) live in i18n; only
// free-text fields (title, summary, obligations, remediation…) are inline here.

export const REGULATIONS = [
  {
    id: "basel-iii-endgame",
    title: { en: "Basel III Endgame — Final Capital Rules for Large Banks", ar: "بازل III النهائي — قواعد رأس المال النهائية للبنوك الكبرى" },
    authority: "Federal Reserve", jur: "us", category: "capital", impact: "high", status: "upcoming",
    published: "2026-06-28", effective: "2027-07-01", score: 9.2, sectors: ["banking", "asset_mgmt"],
    tags: ["RWA", "capital", "operational-risk"],
    summary: {
      en: "Final rules raise risk-weighted capital requirements roughly 9% for banks above $100B in assets, with expanded operational-risk charges and a revised standardised approach. Treasury and capital-planning teams should reprice facilities and rebuild buffers ahead of the 2027 phase-in.",
      ar: "ترفع القواعد النهائية متطلبات رأس المال المرجّح بالمخاطر بنحو 9% للبنوك التي تتجاوز أصولها 100 مليار دولار، مع توسيع أعباء المخاطر التشغيلية ونهج معياري مُنقّح. على فرق الخزينة وتخطيط رأس المال إعادة تسعير التسهيلات وبناء الاحتياطيات قبل التطبيق التدريجي في 2027.",
    },
    obligations: {
      en: ["Recalculate RWA under the revised standardised approach", "Hold expanded operational-risk capital charges", "Report the higher of standardised and internal-model outputs"],
      ar: ["إعادة احتساب الأصول المرجّحة بالمخاطر وفق النهج المعياري المُنقّح", "الاحتفاظ بأعباء رأس مال موسّعة للمخاطر التشغيلية", "الإفصاح عن الأعلى بين مخرجات النهج المعياري والنموذج الداخلي"],
    },
  },
  {
    id: "eu-ai-act",
    title: { en: "EU AI Act — High-Risk Classification for Credit & Trading Models", ar: "قانون الذكاء الاصطناعي الأوروبي — تصنيف عالي المخاطر لنماذج الائتمان والتداول" },
    authority: "European Commission", jur: "eu", category: "ai", impact: "high", status: "in_force",
    published: "2026-06-25", effective: "2026-08-02", score: 8.7, sectors: ["banking", "fintech", "insurance"],
    tags: ["model-risk", "explainability", "governance"],
    summary: {
      en: "Credit-scoring and certain trading/underwriting models are classified high-risk, triggering conformity assessments, technical documentation, human oversight and post-market monitoring. Model-risk and MRM frameworks must be extended to cover AI governance and explainability.",
      ar: "تُصنّف نماذج تقييم الائتمان وبعض نماذج التداول والاكتتاب كعالية المخاطر، ما يستوجب تقييمات المطابقة والتوثيق الفني والإشراف البشري والمراقبة بعد الطرح. يجب توسيع أطر مخاطر النماذج لتشمل حوكمة الذكاء الاصطناعي وقابلية التفسير.",
    },
    obligations: {
      en: ["Maintain technical documentation and risk-management system", "Ensure human oversight of automated decisions", "Log outputs and run post-market monitoring"],
      ar: ["الاحتفاظ بالتوثيق الفني ونظام إدارة المخاطر", "ضمان الإشراف البشري على القرارات الآلية", "تسجيل المخرجات وتشغيل المراقبة بعد الطرح"],
    },
  },
  {
    id: "dora",
    title: { en: "DORA — Digital Operational Resilience Act", ar: "قانون الصمود التشغيلي الرقمي (DORA)" },
    authority: "European Supervisory Authorities", jur: "eu", category: "resilience", impact: "high", status: "in_force",
    published: "2026-05-30", effective: "2025-01-17", score: 8.4, sectors: ["banking", "insurance", "fintech"],
    tags: ["ICT", "third-party", "incident-reporting"],
    summary: {
      en: "Establishes uniform ICT risk-management, incident-reporting, resilience-testing and third-party (cloud) oversight requirements across EU financial entities, including a critical-ICT-provider oversight regime.",
      ar: "يضع متطلبات موحّدة لإدارة مخاطر تقنية المعلومات والاتصالات، والإبلاغ عن الحوادث، واختبار الصمود، والإشراف على مزوّدي الطرف الثالث (السحابة) عبر الكيانات المالية الأوروبية، بما في ذلك نظام إشراف على مزوّدي التقنية الحرجين.",
    },
    obligations: {
      en: ["Classify and report major ICT-related incidents", "Run threat-led penetration testing", "Maintain a register of ICT third-party arrangements"],
      ar: ["تصنيف الحوادث التقنية الكبرى والإبلاغ عنها", "إجراء اختبارات اختراق قائمة على التهديدات", "الاحتفاظ بسجلّ لترتيبات مزوّدي التقنية من الأطراف الثالثة"],
    },
  },
  {
    id: "fatf-travel-rule",
    title: { en: "FATF Travel Rule — Virtual Asset Transfer Data", ar: "قاعدة السفر (FATF) — بيانات تحويل الأصول الافتراضية" },
    authority: "FATF", jur: "global", category: "aml", impact: "high", status: "in_force",
    published: "2026-06-10", effective: "2026-01-01", score: 8.1, sectors: ["crypto", "banking", "payments"],
    tags: ["AML", "VASP", "wire-transfer"],
    summary: {
      en: "Requires originator and beneficiary information to travel with virtual-asset transfers above the threshold. VASPs and banks facing crypto counterparties must implement Travel Rule messaging, sanctions screening and counterparty due diligence.",
      ar: "تُلزم بإرفاق معلومات المُصدِر والمستفيد مع تحويلات الأصول الافتراضية التي تتجاوز الحد. على مزوّدي خدمات الأصول الافتراضية والبنوك المتعاملة معهم تطبيق مراسلة قاعدة السفر وفحص العقوبات والعناية الواجبة تجاه الأطراف المقابلة.",
    },
    obligations: {
      en: ["Transmit originator/beneficiary data with transfers", "Screen counterparties against sanctions lists", "Assess counterparty VASP due diligence"],
      ar: ["إرسال بيانات المُصدِر/المستفيد مع التحويلات", "فحص الأطراف المقابلة مقابل قوائم العقوبات", "تقييم العناية الواجبة لمزوّد خدمة الطرف المقابل"],
    },
  },
  {
    id: "mica",
    title: { en: "MiCA — Markets in Crypto-Assets Regulation", ar: "لائحة أسواق الأصول المشفّرة (MiCA)" },
    authority: "ESMA / EBA", jur: "eu", category: "crypto", impact: "medium", status: "in_force",
    published: "2026-04-18", effective: "2024-12-30", score: 7.3, sectors: ["crypto", "payments", "banking"],
    tags: ["stablecoin", "CASP", "authorisation"],
    summary: {
      en: "Harmonises authorisation and conduct rules for crypto-asset service providers and stablecoin issuers across the EU, including reserve, disclosure and governance requirements for asset-referenced and e-money tokens.",
      ar: "توحّد قواعد الترخيص والسلوك لمزوّدي خدمات الأصول المشفّرة ومُصدِري العملات المستقرة عبر الاتحاد الأوروبي، بما في ذلك متطلبات الاحتياطي والإفصاح والحوكمة للرموز المرجعية بالأصول ورموز النقود الإلكترونية.",
    },
    obligations: {
      en: ["Obtain CASP authorisation in a member state", "Hold and disclose stablecoin reserves", "Publish a compliant crypto-asset white paper"],
      ar: ["الحصول على ترخيص مزوّد خدمة أصول مشفّرة في دولة عضو", "الاحتفاظ باحتياطيات العملات المستقرة والإفصاح عنها", "نشر ورقة بيضاء متوافقة للأصل المشفّر"],
    },
  },
  {
    id: "sama-open-banking",
    title: { en: "SAMA Open Banking Framework — Phase 2 (Payment Initiation)", ar: "إطار البنوك المفتوحة (ساما) — المرحلة الثانية (بدء المدفوعات)" },
    authority: "SAMA", jur: "ksa", category: "payments", impact: "medium", status: "upcoming",
    published: "2026-06-21", effective: "2026-11-01", score: 6.8, sectors: ["banking", "payments", "fintech"],
    tags: ["open-banking", "PIS", "API"],
    summary: {
      en: "Introduces payment-initiation services with standardised APIs, strong customer authentication and liability rules. Banks must expose compliant PIS endpoints and manage third-party provider onboarding and consent.",
      ar: "تُدخل خدمات بدء المدفوعات عبر واجهات برمجية معيارية، والمصادقة القوية للعميل، وقواعد المسؤولية. على البنوك إتاحة نقاط اتصال متوافقة لبدء المدفوعات وإدارة إعداد مزوّدي الطرف الثالث والموافقات.",
    },
    obligations: {
      en: ["Expose standardised PIS APIs", "Enforce strong customer authentication", "Manage TPP registration and consent revocation"],
      ar: ["إتاحة واجهات برمجية معيارية لبدء المدفوعات", "تطبيق المصادقة القوية للعميل", "إدارة تسجيل مزوّدي الطرف الثالث وإلغاء الموافقات"],
    },
  },
  {
    id: "uk-consumer-duty",
    title: { en: "UK Consumer Duty — Fair Value & Outcomes", ar: "واجب المستهلك البريطاني — القيمة العادلة والنتائج" },
    authority: "FCA", jur: "uk", category: "conduct", impact: "medium", status: "in_force",
    published: "2026-03-12", effective: "2023-07-31", score: 6.5, sectors: ["banking", "insurance", "asset_mgmt"],
    tags: ["conduct", "fair-value", "vulnerable"],
    summary: {
      en: "Requires firms to deliver good outcomes for retail customers across products, price/value, understanding and support, evidenced by outcome monitoring and an annual board attestation.",
      ar: "تُلزم الشركات بتحقيق نتائج جيّدة لعملاء التجزئة عبر المنتجات والسعر/القيمة والفهم والدعم، مُثبتةً بمراقبة النتائج وإقرار سنوي من مجلس الإدارة.",
    },
    obligations: {
      en: ["Evidence fair value across the product range", "Monitor and report customer outcomes", "Produce an annual board Consumer Duty report"],
      ar: ["إثبات القيمة العادلة عبر مجموعة المنتجات", "مراقبة نتائج العملاء والإبلاغ عنها", "إعداد تقرير سنوي لمجلس الإدارة عن واجب المستهلك"],
    },
  },
  {
    id: "cbuae-aml",
    title: { en: "CBUAE AML/CFT Guidelines — Enhanced Due Diligence Update", ar: "إرشادات مكافحة غسل الأموال (المصرف المركزي الإماراتي) — تحديث العناية الواجبة المعزّزة" },
    authority: "CBUAE", jur: "uae", category: "aml", impact: "high", status: "in_force",
    published: "2026-06-05", effective: "2026-04-01", score: 8.0, sectors: ["banking", "payments", "insurance"],
    tags: ["AML", "EDD", "PEP"],
    summary: {
      en: "Strengthens enhanced due diligence for high-risk customers, PEPs and correspondent relationships, with expectations on beneficial-ownership verification, transaction monitoring calibration and sanctions screening quality.",
      ar: "تعزّز العناية الواجبة المعزّزة للعملاء عالي المخاطر والأشخاص المعرّضين سياسياً وعلاقات المراسلة، مع توقّعات بشأن التحقق من المالك المستفيد ومعايرة مراقبة المعاملات وجودة فحص العقوبات.",
    },
    obligations: {
      en: ["Verify beneficial ownership for high-risk clients", "Recalibrate transaction-monitoring scenarios", "Apply EDD to PEP and correspondent relationships"],
      ar: ["التحقق من المالك المستفيد للعملاء عالي المخاطر", "إعادة معايرة سيناريوهات مراقبة المعاملات", "تطبيق العناية المعزّزة على علاقات الأشخاص المعرّضين سياسياً والمراسلة"],
    },
  },
];

export const RISK_REGISTER = [
  { area: { en: "AML / CFT transaction monitoring", ar: "مراقبة معاملات مكافحة غسل الأموال" }, score: 78, trend: "up", status: "high", coverage: 71, owner: "cco" },
  { area: { en: "Sanctions screening", ar: "فحص العقوبات" }, score: 66, trend: "up", status: "high", coverage: 82, owner: "cco" },
  { area: { en: "Data privacy & localisation", ar: "خصوصية البيانات والتوطين" }, score: 58, trend: "flat", status: "medium", coverage: 64, owner: "dpo" },
  { area: { en: "KYC / beneficial ownership", ar: "اعرف عميلك / المالك المستفيد" }, score: 52, trend: "down", status: "medium", coverage: 76, owner: "cco" },
  { area: { en: "Third-party / ICT resilience", ar: "صمود الطرف الثالث والتقنية" }, score: 47, trend: "up", status: "medium", coverage: 59, owner: "ciso" },
  { area: { en: "Capital adequacy (Basel III)", ar: "كفاية رأس المال (بازل III)" }, score: 31, trend: "flat", status: "low", coverage: 88, owner: "cro" },
];

export const GAPS = [
  { id: "g1", severity: "high", reg: "fatf-travel-rule", due: "2026-08-15", owner: "cco",
    title: { en: "No automated screening against the latest sanctions lists (EU 12th package)", ar: "لا يوجد فحص آلي مقابل أحدث قوائم العقوبات (الحزمة الأوروبية الثانية عشرة)" },
    remediation: { en: "Deploy real-time sanctions-list ingestion and re-screen the existing book.", ar: "تفعيل استيراد قوائم العقوبات لحظياً وإعادة فحص المحفظة الحالية." } },
  { id: "g2", severity: "high", reg: "eu-ai-act", due: "2026-09-30", owner: "cro",
    title: { en: "Model-risk documentation missing for the AML transaction-scoring engine", ar: "غياب توثيق مخاطر النماذج لمحرّك تقييم معاملات مكافحة غسل الأموال" },
    remediation: { en: "Produce technical documentation, validation and human-oversight controls per the AI Act.", ar: "إعداد التوثيق الفني والتحقق وضوابط الإشراف البشري وفق قانون الذكاء الاصطناعي." } },
  { id: "g3", severity: "medium", reg: "cbuae-aml", due: "2026-10-31", owner: "cco",
    title: { en: "KYC refresh cycle exceeds 24 months for 14% of corporate clients", ar: "دورة تحديث اعرف عميلك تتجاوز 24 شهراً لدى 14% من عملاء الشركات" },
    remediation: { en: "Prioritise high-risk corporates and automate periodic KYC refresh triggers.", ar: "إعطاء الأولوية للشركات عالية المخاطر وأتمتة مُحفّزات تحديث اعرف عميلك الدوري." } },
  { id: "g4", severity: "medium", reg: "dora", due: "2026-11-20", owner: "ciso",
    title: { en: "Incomplete register of critical ICT third-party arrangements", ar: "سجلّ غير مكتمل لترتيبات مزوّدي التقنية الحرجين من الأطراف الثالثة" },
    remediation: { en: "Complete the ICT third-party register and map concentration risk.", ar: "استكمال سجلّ مزوّدي التقنية ورسم خريطة مخاطر التركّز." } },
];

export const SIGNALS = [
  { level: "high", region: "eu", date: "2026-07-14",
    event: { en: "Escalating sanctions regime", ar: "تصاعد نظام العقوبات" },
    impact: { en: "Tighter AML/CFT screening and correspondent-banking due diligence expected across the EU and US.", ar: "من المتوقّع تشديد فحص مكافحة غسل الأموال والعناية الواجبة للبنوك المراسلة عبر الاتحاد الأوروبي والولايات المتحدة." } },
  { level: "high", region: "global", date: "2026-07-11",
    event: { en: "AI governance legislation accelerating", ar: "تسارع تشريعات حوكمة الذكاء الاصطناعي" },
    impact: { en: "Model-risk, explainability and audit requirements are entering financial supervision worldwide.", ar: "تدخل متطلبات مخاطر النماذج وقابلية التفسير والتدقيق ضمن الرقابة المالية عالمياً." } },
  { level: "medium", region: "global", date: "2026-07-08",
    event: { en: "Global minimum tax rollout", ar: "تطبيق الحد الأدنى للضريبة العالمية" },
    impact: { en: "New reporting and disclosure obligations for multinational financial groups.", ar: "التزامات جديدة للإبلاغ والإفصاح للمجموعات المالية متعددة الجنسيات." } },
  { level: "medium", region: "us", date: "2026-07-03",
    event: { en: "Cross-border data-localisation tension", ar: "توتر توطين البيانات عبر الحدود" },
    impact: { en: "Data-localisation versus GDPR requirements increases compliance complexity for banks.", ar: "يزيد التعارض بين توطين البيانات ومتطلبات اللائحة الأوروبية من تعقيد الامتثال للبنوك." } },
];

export const COMPARISON = [
  { jur: "eu", aml: { en: "Strict", ar: "صارم" }, data: { en: "GDPR", ar: "GDPR" }, capital: { en: "Basel III", ar: "بازل III" }, crypto: { en: "MiCA", ar: "MiCA" }, stance: { en: "Proactive", ar: "استباقي" } },
  { jur: "us", aml: { en: "Strict", ar: "صارم" }, data: { en: "Sectoral", ar: "قطاعي" }, capital: { en: "Basel III", ar: "بازل III" }, crypto: { en: "Fragmented", ar: "مجزّأ" }, stance: { en: "Enforcement-led", ar: "قائم على الإنفاذ" } },
  { jur: "uk", aml: { en: "Strict", ar: "صارم" }, data: { en: "UK GDPR", ar: "GDPR البريطاني" }, capital: { en: "Basel 3.1", ar: "بازل 3.1" }, crypto: { en: "Developing", ar: "قيد التطوير" }, stance: { en: "Proactive", ar: "استباقي" } },
  { jur: "uae", aml: { en: "Strengthening", ar: "يتعزّز" }, data: { en: "Emerging", ar: "ناشئ" }, capital: { en: "Basel III", ar: "بازل III" }, crypto: { en: "VARA", ar: "VARA" }, stance: { en: "Fast-evolving", ar: "سريع التطوّر" } },
  { jur: "ksa", aml: { en: "Strengthening", ar: "يتعزّز" }, data: { en: "PDPL", ar: "نظام حماية البيانات" }, capital: { en: "Basel III", ar: "بازل III" }, crypto: { en: "Cautious", ar: "متحفّظ" }, stance: { en: "Modernising", ar: "قيد التحديث" } },
  { jur: "sg", aml: { en: "Strict", ar: "صارم" }, data: { en: "PDPA", ar: "PDPA" }, capital: { en: "Basel III", ar: "بازل III" }, crypto: { en: "Licensed", ar: "مرخّص" }, stance: { en: "Innovation-friendly", ar: "داعم للابتكار" } },
];

export const DEADLINES = [
  { id: "d1", reg: "basel-iii-endgame", date: "2027-07-01", jur: "us", status: "upcoming",
    title: { en: "Basel III Endgame phase-in begins", ar: "بدء التطبيق التدريجي لبازل III النهائي" } },
  { id: "d2", reg: "sama-open-banking", date: "2026-11-01", jur: "ksa", status: "upcoming",
    title: { en: "SAMA Open Banking Phase 2 go-live", ar: "إطلاق المرحلة الثانية للبنوك المفتوحة (ساما)" } },
  { id: "d3", reg: "fatf-travel-rule", date: "2026-08-15", jur: "global", status: "due",
    title: { en: "Travel Rule sanctions-screening remediation due", ar: "استحقاق معالجة فحص العقوبات لقاعدة السفر" } },
  { id: "d4", reg: "eu-ai-act", date: "2026-09-30", jur: "eu", status: "upcoming",
    title: { en: "AI Act model documentation deadline", ar: "الموعد النهائي لتوثيق نماذج قانون الذكاء الاصطناعي" } },
  { id: "d5", reg: "cbuae-aml", date: "2026-10-31", jur: "uae", status: "upcoming",
    title: { en: "CBUAE KYC refresh remediation due", ar: "استحقاق معالجة تحديث اعرف عميلك (المصرف المركزي الإماراتي)" } },
];
