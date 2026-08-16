"use client";

import { useState } from "react";
import { Lock, ShieldCheck, Utensils, ArrowRight } from "lucide-react";

export function OwnerLoginForm() {
  const [email, setEmail] = useState("owner@tableqr.pro");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/staff-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = await res.json();

      if (payload.error) {
        setError(payload.error);
      } else {
        document.cookie = `supabase-session=${payload.data.session.access_token}; path=/; max-age=${payload.data.session.expires_in}; samesite=lax`;
        window.location.href = "/dashboard";
      }
    } catch (err: any) {
      setError("Failed to login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bento-card w-full max-w-md mx-auto p-8 shadow-[6px_6px_0px_#000] border-2 border-[#262B38] space-y-6">
      {/* Brand Icon Header */}
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-[#FF4F00] text-white flex items-center justify-center border-2 border-black shadow-[3px_3px_0px_#000] mx-auto">
          <Utensils className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-extrabold uppercase tracking-tight text-[#F5F6FA] font-display">
          TableQR Pro Dispatch
        </h1>
        <p className="text-xs font-mono text-[#8E96A8]">
          Owner & Kitchen Line Staff Authentication
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-[#FF3B30]/10 border border-[#FF3B30]/30 text-[#FF8080] text-xs font-mono text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-mono font-bold uppercase text-[#FFD700] mb-1.5" htmlFor="email">
            Staff Email Address
          </label>
          <input
            id="email"
            type="email"
            placeholder="owner@tableqr.pro"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full h-11 px-3.5 bg-[#0A0B0E] border-2 border-[#262B38] rounded-xl text-xs font-mono text-white placeholder-[#5A6275] focus:outline-none focus:border-[#FF4F00]"
          />
        </div>

        <div>
          <label className="block text-xs font-mono font-bold uppercase text-[#FFD700] mb-1.5" htmlFor="password">
            Access Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full h-11 px-3.5 bg-[#0A0B0E] border-2 border-[#262B38] rounded-xl text-xs font-mono text-white placeholder-[#5A6275] focus:outline-none focus:border-[#FF4F00]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-3d-ember w-full h-12 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2"
        >
          {loading ? (
            <span className="font-mono">Authorizing...</span>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>Sign In to Command Center</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Quick Demo Credentials Autofill */}
      <div className="pt-2 border-t border-[#262B38] flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setEmail("owner@tableqr.pro");
            setPassword("password123");
          }}
          className="btn-3d-surface px-2.5 py-1 rounded text-[10px] font-mono text-[#8E96A8] hover:text-[#FFD700]"
        >
          Owner Demo
        </button>
        <button
          type="button"
          onClick={() => {
            setEmail("staff@tableqr.pro");
            setPassword("password123");
          }}
          className="btn-3d-surface px-2.5 py-1 rounded text-[10px] font-mono text-[#8E96A8] hover:text-[#FFD700]"
        >
          Staff Demo
        </button>
      </div>
    </div>
  );
}
