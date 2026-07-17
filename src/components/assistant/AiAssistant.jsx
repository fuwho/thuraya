import { useEffect, useRef, useState } from "react";
import { Eraser, Send, Sparkles } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { sendChat } from "../../lib/api";
import { clearChat, getChat, saveChat } from "../../lib/store";
import PageHead from "../ui/PageHead";

export default function AiAssistant({ setAnalyzing }) {
  const { t } = useLang();
  const [messages, setMessages] = useState(() => getChat());
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const scroll = useRef(null);
  const suggestions = t("assistant.suggestions");

  useEffect(() => {
    saveChat(messages);
    scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const ask = async (text) => {
    const val = (text ?? input).trim();
    if (!val || loading) return;
    const next = [...messages, { role: "user", content: val }];
    setMessages(next);
    setInput("");
    setError("");
    setLoading(true);
    setAnalyzing?.(true);
    try {
      const { reply } = await sendChat({ messages: next });
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch (e) {
      setError(e?.message || "Request failed");
    } finally {
      setLoading(false);
      setAnalyzing?.(false);
    }
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ask();
    }
  };

  return (
    <div className="space-y-6">
      <PageHead title={t("assistant.title")} subtitle={t("assistant.subtitle")}>
        {messages.length > 0 && (
          <button onClick={() => { clearChat(); setMessages([]); }} className="btn-ghost">
            <Eraser size={13} /> {t("assistant.clear")}
          </button>
        )}
      </PageHead>

      <div className="panel flex h-[64vh] flex-col p-0">
        <div ref={scroll} className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10">
                <Sparkles size={24} className="text-gold" />
              </span>
              <p className="max-w-md text-sm text-silver-400">{t("assistant.empty")}</p>
              <div className="grid w-full max-w-lg gap-2 sm:grid-cols-2">
                {(Array.isArray(suggestions) ? suggestions : []).map((s) => (
                  <button key={s} onClick={() => ask(s)} className="rounded-lg border border-silver/12 bg-silver/[0.03] p-3 text-start text-xs text-silver transition-colors hover:border-azure/40">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-gold text-midnight-950" : "border border-silver/12 bg-silver/[0.04] text-silver"}`}>
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl border border-silver/12 bg-silver/[0.04] px-4 py-3">
                <span className="h-2 w-2 animate-bounce rounded-full bg-gold [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-gold [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-gold" />
              </div>
            </div>
          )}
          {error && <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">{error}</div>}
        </div>

        <div className="border-t border-silver/10 p-3">
          <div className="flex items-end gap-2">
            <textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} placeholder={t("assistant.placeholder")} className="field max-h-32 flex-1 resize-none" />
            <button onClick={() => ask()} disabled={!input.trim() || loading} className="btn-gold h-11 w-11 !px-0">
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
