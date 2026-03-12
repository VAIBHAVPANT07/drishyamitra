import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { listPhotos, listPeople, deliveryHistory } from "../services/api";
import { Image, Users, Send, MessageSquare, Upload, ArrowRight } from "lucide-react";

function StatCard({ icon: Icon, label, value, color, to }) {
  return (
    <Link to={to} className="card p-6 hover:border-white/15 transition-all hover:-translate-y-1 group">
      <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center mb-4`}>
        <Icon size={18} className="text-white" />
      </div>
      <div className="text-3xl font-display font-bold mb-1">{value}</div>
      <div className="text-sm text-white/40 flex items-center gap-1">
        {label}
        <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity ml-1" />
      </div>
    </Link>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ photos: 0, people: 0, deliveries: 0 });

  useEffect(() => {
    Promise.all([listPhotos(), listPeople(), deliveryHistory()])
      .then(([ph, pe, dh]) => setStats({
        photos: ph.data.total || 0,
        people: pe.data.length || 0,
        deliveries: dh.data.length || 0,
      }))
      .catch(() => {});
  }, []);

  return (
    <div className="animate-fade-in max-w-5xl">
      {/* Header */}
      <div className="mb-10">
        <div className="text-sm font-mono text-brand-500 tracking-widest uppercase mb-3">Welcome back</div>
        <h1 className="font-display text-4xl font-bold mb-2">
          Hello, <span className="text-brand-500">{user?.username}</span> 👋
        </h1>
        <p className="text-white/40 text-lg">Your AI-powered photo library is ready.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard icon={Image}       label="Total Photos"   value={stats.photos}     color="bg-brand-500"     to="/gallery" />
        <StatCard icon={Users}        label="People Tagged"  value={stats.people}     color="bg-teal-500"      to="/people" />
        <StatCard icon={Send}         label="Deliveries"     value={stats.deliveries} color="bg-pink-500"      to="/delivery" />
        <StatCard icon={MessageSquare}label="AI Chat"        value="Ready"            color="bg-amber-500"     to="/chat" />
      </div>

      {/* Quick actions */}
      <div className="card p-6 mb-6">
        <h2 className="text-lg font-semibold mb-5">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link to="/gallery" className="flex items-center gap-3 p-4 bg-white/3 border border-white/[0.07] rounded-lg hover:bg-white/6 hover:border-white/15 transition-all group">
            <div className="w-9 h-9 rounded-lg bg-brand-500/15 flex items-center justify-center">
              <Upload size={16} className="text-brand-500" />
            </div>
            <div>
              <div className="text-sm font-medium">Upload Photos</div>
              <div className="text-xs text-white/40">Add to your library</div>
            </div>
          </Link>
          <Link to="/chat" className="flex items-center gap-3 p-4 bg-white/3 border border-white/[0.07] rounded-lg hover:bg-white/6 hover:border-white/15 transition-all">
            <div className="w-9 h-9 rounded-lg bg-teal-500/15 flex items-center justify-center">
              <MessageSquare size={16} className="text-teal-400" />
            </div>
            <div>
              <div className="text-sm font-medium">Ask AI Assistant</div>
              <div className="text-xs text-white/40">Search with natural language</div>
            </div>
          </Link>
          <Link to="/people" className="flex items-center gap-3 p-4 bg-white/3 border border-white/[0.07] rounded-lg hover:bg-white/6 hover:border-white/15 transition-all">
            <div className="w-9 h-9 rounded-lg bg-pink-500/15 flex items-center justify-center">
              <Users size={16} className="text-pink-400" />
            </div>
            <div>
              <div className="text-sm font-medium">Label Faces</div>
              <div className="text-xs text-white/40">Identify people in photos</div>
            </div>
          </Link>
        </div>
      </div>

      {/* About */}
      <div className="card p-6 border-l-2 border-l-brand-500">
        <h3 className="font-semibold mb-2 text-white/80">About Drishyamitra</h3>
        <p className="text-sm text-white/40 leading-relaxed">
          An AI-powered photo management system using DeepFace (Facenet512 + RetinaFace) for facial recognition
          and Groq-powered natural language understanding for intuitive photo search and delivery.
          Upload photos, let AI recognize familiar faces, and interact with your memories via natural chat.
        </p>
      </div>
    </div>
  );
}
