import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { listPhotos, sendPhotos, deliveryHistory } from "../services/api";
import { Send, Mail, MessageSquare, CheckCircle, XCircle, Clock } from "lucide-react";

const API_URL = process.env.REACT_APP_API_URL || "/api";

function StatusBadge({ status }) {
  const map = {
    sent:    { icon: CheckCircle, color: "text-green-400", bg: "bg-green-400/10" },
    failed:  { icon: XCircle,    color: "text-red-400",   bg: "bg-red-400/10" },
    pending: { icon: Clock,      color: "text-amber-400", bg: "bg-amber-400/10" },
  };
  const { icon: Icon, color, bg } = map[status] || map.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-md ${bg} ${color}`}>
      <Icon size={11} /> {status}
    </span>
  );
}

export default function DeliveryPage() {
  const [photos,    setPhotos]    = useState([]);
  const [history,   setHistory]   = useState([]);
  const [selected,  setSelected]  = useState([]);
  const [form,      setForm]      = useState({ recipient: "", channel: "email", message: "" });
  const [sending,   setSending]   = useState(false);

  useEffect(() => {
    listPhotos({ per_page: 50 }).then(r => setPhotos(r.data.photos)).catch(() => {});
    deliveryHistory().then(r => setHistory(r.data)).catch(() => {});
  }, []);

  const toggleSelect = id => setSelected(s => s.includes(id) ? s.filter(i => i !== id) : [...s, id]);

  const handleSend = async e => {
    e.preventDefault();
    if (!selected.length) { toast.error("Select at least one photo"); return; }
    if (!form.recipient)  { toast.error("Enter a recipient"); return; }
    setSending(true);
    try {
      const { data } = await sendPhotos({ photo_ids: selected, ...form });
      toast.success(data.success ? "Photos sent!" : `Delivery failed: ${data.detail}`);
      if (data.success) {
        setSelected([]);
        deliveryHistory().then(r => setHistory(r.data)).catch(() => {});
      }
    } catch (err) {
      toast.error(err?.response?.data?.error || "Send failed");
    } finally { setSending(false); }
  };

  return (
    <div className="animate-fade-in max-w-5xl">
      <div className="mb-8">
        <div className="text-sm font-mono text-brand-500 tracking-widest uppercase mb-2">Share</div>
        <h1 className="font-display text-3xl font-bold">Delivery</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Photo selector + form */}
        <div>
          <div className="card p-5 mb-4">
            <h2 className="text-sm font-mono text-white/40 tracking-widest uppercase mb-4">Select Photos ({selected.length} selected)</h2>
            <div className="grid grid-cols-4 gap-2 max-h-64 overflow-y-auto">
              {photos.map(p => (
                <button
                  key={p.id}
                  onClick={() => toggleSelect(p.id)}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all
                    ${selected.includes(p.id) ? "border-brand-500 scale-95" : "border-transparent hover:border-white/30"}`}
                >
                  <img
                    src={`${API_URL}/photos/file/${p.filename}`}
                    alt={p.original_name}
                    className="w-full h-full object-cover"
                    onError={e => { e.target.src = "https://via.placeholder.com/60/0e1420/6c63ff?text=📷"; }}
                  />
                  {selected.includes(p.id) && (
                    <div className="absolute inset-0 bg-brand-500/30 flex items-center justify-center">
                      <CheckCircle size={16} className="text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h2 className="text-sm font-mono text-white/40 tracking-widest uppercase mb-4">Send Options</h2>
            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="label">Channel</label>
                <div className="flex gap-2">
                  {["email", "whatsapp"].map(ch => (
                    <button key={ch} type="button"
                      onClick={() => setForm(f => ({ ...f, channel: ch }))}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm transition-all
                        ${form.channel === ch ? "bg-brand-500/15 border-brand-500/30 text-brand-400" : "bg-white/3 border-white/10 text-white/40 hover:text-white"}`}>
                      {ch === "email" ? <Mail size={14} /> : <MessageSquare size={14} />}
                      {ch.charAt(0).toUpperCase() + ch.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">{form.channel === "email" ? "Email Address" : "Phone Number"}</label>
                <input
                  value={form.recipient}
                  onChange={e => setForm(f => ({ ...f, recipient: e.target.value }))}
                  className="input"
                  placeholder={form.channel === "email" ? "recipient@example.com" : "+91XXXXXXXXXX"}
                  required
                />
              </div>
              <div>
                <label className="label">Message (optional)</label>
                <textarea
                  value={form.message}
                  onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  className="input resize-none"
                  rows={2}
                  placeholder="Add a personal message…"
                />
              </div>
              <button type="submit" disabled={sending || !selected.length} className="btn-primary w-full">
                {sending
                  ? <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><Send size={14} /> Send {selected.length} Photo{selected.length !== 1 ? "s" : ""}</>
                }
              </button>
            </form>
          </div>
        </div>

        {/* Right: Delivery history */}
        <div className="card p-5">
          <h2 className="text-sm font-mono text-white/40 tracking-widest uppercase mb-4">Delivery History</h2>
          {history.length === 0 ? (
            <div className="text-center py-12 text-white/30">
              <Send size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No deliveries yet</p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[500px]">
              {history.map(h => (
                <div key={h.id} className="bg-dark-700 border border-white/[0.07] rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {h.channel === "email" ? <Mail size={13} className="text-white/40" /> : <MessageSquare size={13} className="text-white/40" />}
                      <span className="text-sm truncate max-w-[180px]">{h.recipient}</span>
                    </div>
                    <StatusBadge status={h.status} />
                  </div>
                  <div className="text-xs text-white/30 font-mono">
                    {new Date(h.delivered_at).toLocaleString()} · {JSON.parse(h.photo_ids || "[]").length} photo(s)
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
