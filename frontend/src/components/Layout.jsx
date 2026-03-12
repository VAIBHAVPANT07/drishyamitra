import React, { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard, Image, MessageSquare,
  Users, Send, LogOut, Eye, Menu, X
} from "lucide-react";

const navItems = [
  { to: "/",         icon: LayoutDashboard, label: "Dashboard" },
  { to: "/gallery",  icon: Image,          label: "Gallery" },
  { to: "/chat",     icon: MessageSquare,   label: "AI Chat" },
  { to: "/people",   icon: Users,           label: "People" },
  { to: "/delivery", icon: Send,            label: "Delivery" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div className="min-h-screen flex bg-dark-900">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-dark-800 border-r border-white/[0.07]
        flex flex-col transform transition-transform duration-200
        ${open ? "translate-x-0" : "-translate-x-full"}
        lg:relative lg:translate-x-0
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-white/[0.07] flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-500 to-pink-500 flex items-center justify-center text-lg">
            <Eye size={18} className="text-white" />
          </div>
          <div>
            <div className="font-display font-bold text-lg leading-none">
              Drishya<span className="text-brand-500">mitra</span>
            </div>
            <div className="text-[10px] font-mono text-white/40 mt-0.5 tracking-widest uppercase">AI Photo Manager</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150
                 ${isActive
                   ? "bg-brand-500/15 text-brand-500 border border-brand-500/20"
                   : "text-white/50 hover:text-white hover:bg-white/5"
                 }`
              }
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-white/[0.07]">
          <div className="flex items-center gap-3 mb-3 px-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-pink-500 flex items-center justify-center text-sm font-bold">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{user?.username}</div>
              <div className="text-[11px] text-white/40 truncate">{user?.email}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white/40 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all">
            <LogOut size={15} /><span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (mobile) */}
        <div className="lg:hidden flex items-center gap-4 p-4 border-b border-white/[0.07] bg-dark-800">
          <button onClick={() => setOpen(true)} className="text-white/60 hover:text-white">
            <Menu size={20} />
          </button>
          <span className="font-display font-bold text-base">Drishya<span className="text-brand-500">mitra</span></span>
        </div>

        <main className="flex-1 overflow-auto p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
