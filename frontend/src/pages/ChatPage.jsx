import React, { useState, useRef, useEffect } from "react";
import { sendChatQuery } from "../services/api";
import { Send, Bot, User, Loader, Image } from "lucide-react";

const SUGGESTIONS = [
  "Show me photos of Grandma from Diwali 2022",
  "Find all photos with Mom and Dad",
  "Send family photos to friend@example.com",
  "Show photos from last year",
];

const API_URL = process.env.REACT_APP_API_URL || "/api";

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""} mb-5`}>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
        ${isUser ? "bg-brand-500/20 text-brand-400" : "bg-gradient-to-br from-brand-500 to-pink-500 text-white"}`}>
        {isUser ? <User size={14} /> : <Bot size={14} />}
      </div>
      <div className={`flex-1 max-w-xl ${isUser ? "items-end flex flex-col" : ""}`}>
        <div className={`rounded-xl px-4 py-3 text-sm leading-relaxed
          ${isUser
            ? "bg-brand-500/15 border border-brand-500/20 text-white"
            : "bg-dark-700 border border-white/[0.07] text-white/80"
          }`}>
          {msg.content}
        </div>
        {msg.photos?.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2 max-w-sm">
            {msg.photos.slice(0, 6).map(p => (
              <img
                key={p.id}
                src={`${API_URL}/photos/file/${p.filename}`}
                alt={p.original_name}
                className="aspect-square rounded-lg object-cover border border-white/10"
                onError={e => { e.target.src = "https://via.placeholder.com/80/0e1420/6c63ff?text=📷"; }}
              />
            ))}
            {msg.photos.length > 6 && (
              <div className="aspect-square rounded-lg bg-dark-700 border border-white/10 flex items-center justify-center text-xs text-white/40 font-mono">
                +{msg.photos.length - 6}
              </div>
            )}
          </div>
        )}
        {msg.action && (
          <div className={`mt-2 text-xs font-mono px-3 py-1.5 rounded-md inline-block
            ${msg.action.success ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
            {msg.action.success ? "✓" : "✗"} {msg.action.detail}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I'm your Drishyamitra AI assistant. Ask me to find photos, search by person or event, or send photos via email or WhatsApp. Try one of the suggestions below! 👋",
    },
  ]);
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async (text) => {
    const q = (text || input).trim();
    if (!q) return;
    setInput("");
    setMessages(m => [...m, { role: "user", content: q }]);
    setLoading(true);
    try {
      const { data } = await sendChatQuery(q);
      setMessages(m => [...m, {
        role: "assistant",
        content: data.reply,
        photos: data.photos,
        action: data.action,
      }]);
    } catch (err) {
      setMessages(m => [...m, { role: "assistant", content: "Sorry, something went wrong. Please try again." }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="animate-fade-in max-w-3xl flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-6">
        <div className="text-sm font-mono text-brand-500 tracking-widest uppercase mb-2">Natural Language</div>
        <h1 className="font-display text-3xl font-bold">AI Assistant</h1>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto card p-5 mb-4">
        {messages.map((m, i) => <Message key={i} msg={m} />)}
        {loading && (
          <div className="flex gap-3 mb-5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-pink-500 flex items-center justify-center">
              <Bot size={14} className="text-white" />
            </div>
            <div className="bg-dark-700 border border-white/[0.07] rounded-xl px-4 py-3 flex items-center gap-2">
              <Loader size={13} className="text-brand-400 animate-spin" />
              <span className="text-sm text-white/40">Thinking…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 2 && (
        <div className="flex gap-2 flex-wrap mb-3">
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => send(s)}
              className="text-xs px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white hover:bg-white/8 transition-all">
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-2">
        <input
          value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
          className="input flex-1"
          placeholder='Ask anything — "Show me photos of Priya from last month"'
          disabled={loading}
        />
        <button onClick={() => send()} disabled={loading || !input.trim()} className="btn-primary px-4">
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}
