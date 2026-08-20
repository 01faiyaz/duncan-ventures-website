import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send } from "lucide-react";
import { chatbot } from "@/config/site";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const sessionId = `sess-${Math.random().toString(36).slice(2)}-${Date.now()}`;

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", content: chatbot.greeting }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const send = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: trimmed }, { role: "assistant", content: "" }]);
    setLoading(true);

    try {
      const res = await fetch(`${BACKEND_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, message: trimmed }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: "assistant", content: acc };
          return copy;
        });
      }

      if (!acc) {
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: "assistant", content: "I'm here to help. Feel free to ask about our services, or reach out to our team directly at info@duncanven.com." };
          return copy;
        });
      }
    } catch (e) {
      console.error("Chat error:", e);
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = {
          role: "assistant",
          content: "I'm having trouble connecting right now. Please reach out to us directly at info@duncanven.com or call 888-672-8891.",
        };
        return copy;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        data-testid="chatbot-toggle"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-[120] w-14 h-14 rounded-full bg-[--accent] text-white flex items-center justify-center shadow-lg transition-transform duration-300 hover:scale-105 active:scale-95"
        style={{ boxShadow: "0 4px 20px -4px rgba(192, 92, 53, 0.35)" }}
        aria-label="Open chat"
      >
        {open ? <X size={22} /> : <MessageSquare size={22} />}
      </button>

      <div
        data-testid="chatbot-panel"
        className={`fixed bottom-24 right-6 z-[120] w-[calc(100vw-3rem)] sm:w-[400px] h-[520px] max-h-[75vh] bg-white border border-black/8 rounded-2xl flex flex-col overflow-hidden transition-all duration-300 ease-out origin-bottom-right ${
          open
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 translate-y-4 pointer-events-none"
        }`}
        style={{ boxShadow: open ? "0 20px 60px -15px rgba(0,0,0,0.15)" : "none" }}
      >
        <div className="p-5 border-b border-black/5 flex items-center gap-3 shrink-0">
          <div className="relative shrink-0">
            <img src="/images/logo-icon.png" alt="" className="w-10 h-10 object-contain" />
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[--accent] border-2 border-white"
              style={{ animation: "pulse 2s ease infinite" }}
            />
          </div>
          <div>
            <p className="font-display text-lg leading-none text-[--primary]">{chatbot.title}</p>
            <p className="text-xs text-[--muted] mt-1">{chatbot.subtitle}</p>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-3 min-h-0">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-[--accent] text-white rounded-2xl rounded-br-sm"
                  : "bg-[#F3F2F0] text-[--primary] rounded-2xl rounded-bl-sm"
              }`}>
                {m.content || (
                  <span className="inline-flex gap-1 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[--muted] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[--muted] animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[--muted] animate-bounce" style={{ animationDelay: "300ms" }} />
                  </span>
                )}
              </div>
            </div>
          ))}
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {chatbot.quickReplies.map((q) => (
                <button key={q} onClick={() => send(q)}
                  className="text-xs border border-black/10 rounded-full px-3 py-1.5 text-[--muted] hover:border-[--accent] hover:text-[--primary] transition-colors">
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-black/5 flex items-center gap-3 shrink-0">
          <input
            data-testid="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            placeholder="Type a message..."
            className="flex-1 bg-transparent text-sm outline-none text-[--primary] placeholder:text-[#bbb]"
          />
          <button
            data-testid="chat-send"
            onClick={() => send(input)}
            disabled={loading || !input.trim()}
            className="w-9 h-9 rounded-full bg-[--primary] text-white flex items-center justify-center disabled:opacity-30 transition-opacity"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </>
  );
};

export default Chatbot;
