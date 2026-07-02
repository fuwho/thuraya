import { createContext, useContext, useEffect, useState } from "react";
import { translations } from "./translations";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("en");
  const isRTL = lang === "ar";

  // Flipping dir on <html> lets the browser mirror the entire layout natively;
  // all spacing uses logical utilities (ms-*, me-*, text-start) so no overrides needed.
  useEffect(() => {
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang, isRTL]);

  // UI strings: t("nav.overview") — nested path lookup into the active dictionary.
  const t = (path) =>
    path.split(".").reduce((node, key) => (node == null ? node : node[key]), translations[lang]) ??
    path;

  // Domain content: pick({ en, ar }) — bilingual fields on mock data records.
  const pick = (field) =>
    field != null && typeof field === "object" ? (field[lang] ?? field.en) : field;

  return (
    <LanguageContext.Provider value={{ lang, setLang, isRTL, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => useContext(LanguageContext);
