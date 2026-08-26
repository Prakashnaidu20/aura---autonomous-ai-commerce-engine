import React from 'react';
import {
  Sparkles,
  Bot,
  TrendingUp,
  CreditCard,
  ShieldCheck,
  Zap,
  ArrowRight,
  PlayCircle,
  FileCode,
  Search,
  CheckCircle2,
  Lock,
  Mic,
} from 'lucide-react';

interface HeroSectionProps {
  onStartShopping: (initialQuery?: string) => void;
  onOpenMerchant: () => void;
  onRunLiveDemo: () => void;
  onStartVoiceShopping?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartShopping,
  onOpenMerchant,
  onRunLiveDemo,
  onStartVoiceShopping,
}) => {
  return (
    <div className="space-y-16 py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Top Hero Header */}
      <div className="text-center space-y-6 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#161616] border border-[#222222] text-[#3395FF] text-xs font-semibold tracking-wide shadow-lg">
          <Sparkles className="w-3.5 h-3.5 text-[#3395FF] animate-spin" />
          <span>Autonomous AI Multi-Agent Commerce Engine</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight sm:leading-none">
          Commerce is becoming <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3395FF] via-indigo-300 to-cyan-400">agentic.</span>
        </h1>

        <p className="text-lg sm:text-xl text-slate-300 font-normal leading-relaxed max-w-3xl mx-auto">
          <strong className="text-white font-semibold">AURA</strong> turns customer natural language intent into merchant revenue — enabling AI buyers to discover machine-readable catalogs, execute bounded decisions, and settle orders with Razorpay.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
          <button
            onClick={() => onStartShopping('I need the best laptop for AI development under ₹80,000')}
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#3395FF] via-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm flex items-center gap-2 shadow-xl shadow-[#3395FF]/25 hover:scale-102 transition-all cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            <span>Try AI Buyer (Demo Scenario)</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onRunLiveDemo}
            className="px-5 py-3.5 rounded-2xl bg-[#111111] hover:bg-[#181818] text-[#3395FF] border border-[#3395FF]/40 font-bold text-sm flex items-center gap-2 transition-all cursor-pointer"
          >
            <PlayCircle className="w-4 h-4 text-[#3395FF]" />
            <span>Run Judge Walkthrough</span>
          </button>

          <button
            onClick={onOpenMerchant}
            className="px-5 py-3.5 rounded-2xl bg-[#111111] hover:bg-[#181818] text-slate-200 border border-[#222222] font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer"
          >
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <span>Merchant Console</span>
          </button>

          {onStartVoiceShopping && (
            <button
              onClick={onStartVoiceShopping}
              className="px-5 py-3.5 rounded-2xl bg-[#161616] hover:bg-[#202020] text-[#3395FF] border border-[#3395FF]/40 font-semibold text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer"
            >
              <Mic className="w-4 h-4 text-[#3395FF] animate-pulse" />
              <span>Voice AI Intent (Waveform)</span>
            </button>
          )}
        </div>

        {/* Quick Scenario Pills */}
        <div className="pt-4 space-y-2">
          <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 font-mono">
            Or test instant customer intent queries:
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              'I need the best laptop for AI development under ₹80,000',
              'Find a phone under ₹40,000 for photography',
              'Build me a gaming setup under ₹1 lakh',
              'Find the best value developer laptop',
            ].map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => onStartShopping(prompt)}
                className="px-3.5 py-1.5 rounded-xl bg-[#111111] hover:bg-[#181818] border border-[#222222] hover:border-[#3395FF]/50 text-xs text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                "{prompt}"
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 7-Stage Architectural Flow Diagram */}
      <div className="bg-[#111111] rounded-3xl p-6 sm:p-10 border border-[#222222] shadow-2xl space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold font-mono text-[#3395FF] uppercase tracking-widest">
            End-To-End Execution Architecture
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
            From Intent to Settled Revenue
          </h3>
          <p className="text-xs text-slate-400">
            How AURA transforms conversational intent into bounded transactions and measurable growth.
          </p>
        </div>

        {/* Flow Diagram Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-[#161616] border border-[#222222] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#1f1f1f] text-[#3395FF] flex items-center justify-center font-bold text-sm border border-[#3395FF]/30">
              01
            </div>
            <h4 className="font-bold text-sm text-white">Intent & Catalog</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Customer gives natural language intent. Intent Agent parses constraints while Catalog Agent queries <code className="text-[#3395FF] text-[11px]">/api/catalog/agent</code>.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#161616] border border-[#222222] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#1f1f1f] text-cyan-400 flex items-center justify-center font-bold text-sm border border-cyan-800/40">
              02
            </div>
            <h4 className="font-bold text-sm text-white">Deterministic Scoring</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Recommendation Agent ranks products with a 6-factor deterministic model (Intent 35%, Budget 20%, Specs 20%, Rating 10%, Inventory 5%, Value 10%).
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#161616] border border-[#222222] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#1f1f1f] text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-800/40">
              03
            </div>
            <h4 className="font-bold text-sm text-white">Upsell & Margin Protection</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upsell and Cross-Sell agents find verified accessories (e.g. 1TB SSD) while Offer Agent evaluates margin protection instead of needless discounts.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#161616] border border-[#222222] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#1f1f1f] text-amber-400 flex items-center justify-center font-bold text-sm border border-amber-800/40">
              04
            </div>
            <h4 className="font-bold text-sm text-white">Razorpay Settlement</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Gated by explicit user confirmation. Server calculates totals, initiates Razorpay Test order, verifies HMAC SHA256 signature, and updates merchant analytics.
            </p>
          </div>
        </div>

        {/* Safety Principles */}
        <div className="p-4 rounded-2xl bg-[#161616] border border-[#3395FF]/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <strong className="text-white block">Fintech Guardrails: Explainable • Bounded • Gated</strong>
              <span className="text-slate-300">
                Max 10% discount cap • Max ₹50k campaign limit • Zero silent charges.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-emerald-400 shrink-0">
            <Lock className="w-3.5 h-3.5" />
            <span>Razorpay Cryptographic Signature Guarded</span>
          </div>
        </div>
      </div>

      {/* Track 01 Differentiation Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#111111] rounded-3xl p-6 sm:p-8 border border-[#222222] space-y-4 opacity-75">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
            Traditional AI Shopping
          </div>
          <h4 className="text-lg font-bold text-slate-300">
            Shallow Chatbot Recommendations
          </h4>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li className="flex items-center gap-2">
              <span className="text-red-400">✕</span>
              <span>Hallucinates non-existent products and prices</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-red-400">✕</span>
              <span>Cannot connect directly to merchant inventory</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-red-400">✕</span>
              <span>Cannot execute or verify payment gateway transactions</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-red-400">✕</span>
              <span>Provides zero revenue analytics or growth insights to merchant</span>
            </li>
          </ul>
        </div>

        <div className="bg-[#111111] rounded-3xl p-6 sm:p-8 border border-[#3395FF]/40 shadow-2xl space-y-4 ring-1 ring-[#3395FF]/20">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#3395FF] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            AURA Agentic Commerce Engine
          </div>
          <h4 className="text-lg font-bold text-white">
            Autonomous Discovery, Decision & Settlement
          </h4>
          <ul className="space-y-2.5 text-xs text-slate-200">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Standardized Machine-Readable Catalog (<code className="text-[#3395FF]">/api/catalog/agent</code>)</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Multi-agent reasoning with deterministic scoring & margin protection</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Razorpay Test Mode integration with server signature verification</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Full merchant growth intelligence, Ask AURA, and immutable audit trail</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
