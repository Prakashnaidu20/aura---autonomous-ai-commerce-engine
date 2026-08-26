import React from 'react';
import {
  Sparkles,
  ShoppingBag,
  TrendingUp,
  FileCode,
  ShieldCheck,
  PlayCircle,
  Menu,
  X,
  CreditCard,
  Cpu,
} from 'lucide-react';
import { CartItem } from '../types';

interface NavbarProps {
  activeTab: 'home' | 'shop' | 'catalog' | 'merchant';
  setActiveTab: (tab: 'home' | 'shop' | 'catalog' | 'merchant') => void;
  cart: CartItem[];
  setIsCartOpen: (open: boolean) => void;
  onRunLiveDemo: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  cart,
  setIsCartOpen,
  onRunLiveDemo,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-[#222222]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3395FF] via-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-[#3395FF]/20">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-wider text-white">AURA</span>
              <p className="text-[11px] text-slate-400 font-medium -mt-0.5 hidden sm:block">
                Autonomous AI Commerce Engine
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-[#111111] p-1 rounded-xl border border-[#222222]">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'home'
                  ? 'bg-[#3395FF] text-white shadow-md shadow-[#3395FF]/30 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('shop')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'shop'
                  ? 'bg-[#3395FF] text-white shadow-md shadow-[#3395FF]/30 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Cpu className={`w-3.5 h-3.5 ${activeTab === 'shop' ? 'text-white' : 'text-[#3395FF]'}`} />
              AI Buyer
            </button>
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'catalog'
                  ? 'bg-[#3395FF] text-white shadow-md shadow-[#3395FF]/30 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <FileCode className={`w-3.5 h-3.5 ${activeTab === 'catalog' ? 'text-white' : 'text-emerald-400'}`} />
              Agent Catalog
            </button>
            <button
              onClick={() => setActiveTab('merchant')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'merchant'
                  ? 'bg-[#3395FF] text-white shadow-md shadow-[#3395FF]/30 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <TrendingUp className={`w-3.5 h-3.5 ${activeTab === 'merchant' ? 'text-white' : 'text-amber-400'}`} />
              Merchant Growth
            </button>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2.5">
            {/* Live Judge Demo CTA */}
            <button
              onClick={onRunLiveDemo}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#161616] text-[#3395FF] border border-[#3395FF]/40 hover:border-[#3395FF] hover:bg-[#1a1a1a] transition-all cursor-pointer"
            >
              <PlayCircle className="w-3.5 h-3.5 text-[#3395FF]" />
              <span className="hidden sm:inline">Run Live Demo</span>
              <span className="sm:hidden">Demo</span>
            </button>

            {/* Razorpay Test Mode Badge */}
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#111111] border border-emerald-500/30 text-emerald-400 text-[11px] font-medium">
              <CreditCard className="w-3 h-3 text-emerald-400" />
              <span>Razorpay Test Mode</span>
            </div>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-xl bg-[#111111] border border-[#222222] hover:border-[#3395FF]/50 transition-colors text-slate-200 hover:text-white cursor-pointer"
              aria-label="View Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalCartItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#3395FF] text-[11px] font-bold text-white flex items-center justify-center shadow-lg shadow-[#3395FF]/40 animate-bounce">
                  {totalCartItems}
                </span>
              )}
            </button>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-[#111111] border border-[#222222] text-slate-300"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#111111] border-b border-[#222222] px-4 py-3 space-y-2">
          <button
            onClick={() => {
              setActiveTab('home');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
              activeTab === 'home' ? 'bg-[#3395FF] text-white font-semibold' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => {
              setActiveTab('shop');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${
              activeTab === 'shop' ? 'bg-[#3395FF] text-white font-semibold' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <Cpu className="w-4 h-4 text-[#3395FF]" />
            AI Buyer
          </button>
          <button
            onClick={() => {
              setActiveTab('catalog');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${
              activeTab === 'catalog' ? 'bg-[#3395FF] text-white font-semibold' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <FileCode className="w-4 h-4 text-emerald-400" />
            Agent Catalog (JSON)
          </button>
          <button
            onClick={() => {
              setActiveTab('merchant');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${
              activeTab === 'merchant' ? 'bg-[#3395FF] text-white font-semibold' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-amber-400" />
            Merchant Growth
          </button>
        </div>
      )}
    </header>
  );
};
