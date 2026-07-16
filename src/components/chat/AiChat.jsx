import { useEffect, useRef, useState } from "react";
import { Building2, Eraser, Send, Sparkles } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { sendChat } from "../../lib/api";
import { memoryText } from "../../lib/memory";
import { clearChat, getChat, getProfile, saveChat } from "../../lib/store";
import SectionHeader from "../shared/SectionHeader";

export default function AiChat({ onTab }) {
  const { t } = useLang();
  const [messages, setMessages] = useState(() => getChat());
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const profile = getProfile();
  const scrollRef = useRef(null);

  useEffect(() => {
    saveChat(messages);
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const { reply } = await sendChat({ messages: next, profile, memory: memoryText() });
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch (e) {
      setError(e?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const reset = () => {
    clearChat();
    setMessages([]);
    setError("");
  };

  const profileName = profile?.name?.trim();

  return (
    <div className="space-y-6">
      <SectionHeader title={t("chat.title")} subtitle={t("chat.subtitle")} />

      <div className="panel flex h-[65vh] flex-col p-0">
        {/* Header strip */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-star-400/30 bg-amber-50">
              <Sparkles size={15} className="text-amber-600" />
            </span>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-slate-900">
                {profileName ? t("chat.agentFor").replace("{name}", profileName) : t("chat.agentGeneric")}
              </div>
              <div className="text-[11px] text-slate-500">{t("chat.grounding")}</div>
            </div>
          </div>
          {messages.length > 0 && (
            <button
              onClick={reset}
              className="chip border-slate-200 bg-slate-100 text-slate-600 hover:text-amber-600"
            >
              <Eraser size={13} />
              {t("chat.clear")}
            </button>
          )}
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-star-400/30 bg-amber-50">
                <Sparkles size={24} className="text-amber-600" />
              </span>
              <p className="max-w-md text-sm leading-relaxed text-slate-500">{t("chat.empty")}</p>
              {!profileName && (
                <button
                  onClick={() => onTab?.("profile")}
                  className="chip border-star-400/40 bg-amber-50 text-amber-700 hover:bg-amber-100"
                >
                  <Building2 size={13} />
                  {t("chat.setupHint")}
                </button>
              )}
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-star-400 text-night-950"
                    : "border border-slate-200 bg-slate-50 text-slate-700"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <span className="h-2 w-2 animate-bounce rounded-full bg-amber-500 [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-amber-500 [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-amber-500" />
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-slate-200 p-3">
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              placeholder={t("chat.placeholder")}
              className="max-h-32 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-star-400 focus:bg-white"
            />
            <button
              onClick={send}
              disabled={!input.trim() || loading}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-star-400 text-night-950 transition-colors hover:bg-star-300 disabled:opacity-40"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
