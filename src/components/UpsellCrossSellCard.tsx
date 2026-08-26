import React from 'react';
import { Product, UpsellOpportunity, CrossSellOpportunity } from '../types';
import {
  ArrowUpRight,
  Plus,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  HardDrive,
  Zap,
} from 'lucide-react';

interface UpsellCardProps {
  upsell: UpsellOpportunity;
  onUpgrade: (suggested: Product) => void;
}

export const UpsellCard: React.FC<UpsellCardProps> = ({ upsell, onUpgrade }) => {
  const { suggestedProduct, priceDifference, rationale, highlightSpecs } = upsell;

  return (
    <div className="rounded-2xl bg-[#141414] p-5 border border-[#3395FF]/40 shadow-xl relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-36 h-36 bg-[#3395FF]/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#1c1c1c] text-[#3395FF] text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 border border-[#3395FF]/30">
              <ArrowUpRight className="w-3 h-3 text-[#3395FF]" />
              Bounded Upsell Opportunity
            </span>
            <span className="text-xs text-slate-400 font-mono">
              +₹{priceDifference.toLocaleString('en-IN')} Upgrade
            </span>
          </div>

          <h4 className="text-base font-bold text-white flex items-center gap-2">
            Upgrade to {suggestedProduct.name}
          </h4>

          <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
            {rationale}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {highlightSpecs.map((spec, idx) => (
              <span
                key={idx}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#1c1c1c] text-slate-300 border border-[#222222]"
              >
                ✓ {spec}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0">
          <div className="text-right hidden sm:block">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">
              Upgraded Total
            </div>
            <div className="text-lg font-bold text-white font-mono">
              ₹{suggestedProduct.price.toLocaleString('en-IN')}
            </div>
          </div>

          <button
            onClick={() => onUpgrade(suggestedProduct)}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#3395FF] to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white text-xs font-bold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-[#3395FF]/20 transition-all cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Upgrade to Pro (+₹{priceDifference.toLocaleString('en-IN')})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface CrossSellCardProps {
  crossSell: CrossSellOpportunity;
  onAddAccessory: (product: Product) => void;
  isInCart?: boolean;
}

export const CrossSellCard: React.FC<CrossSellCardProps> = ({
  crossSell,
  onAddAccessory,
  isInCart = false,
}) => {
  const { product, rationale, benefit } = crossSell;

  return (
    <div className="rounded-2xl bg-[#111111] p-4 border border-[#222222] hover:border-[#3395FF]/40 transition-all shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3.5 flex-1">
        <div className="w-14 h-14 rounded-xl bg-[#161616] overflow-hidden shrink-0 border border-[#222222]">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#161616] text-[#3395FF] text-[10px] font-bold uppercase tracking-wider border border-[#3395FF]/30 flex items-center gap-1">
              <Zap className="w-2.5 h-2.5 text-[#3395FF]" />
              Recommended Add-On
            </span>
            <span className="text-xs text-slate-400 font-mono">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
          </div>

          <h5 className="text-sm font-bold text-white">{product.name}</h5>

          <p className="text-xs text-slate-300 leading-relaxed">
            <span className="font-semibold text-[#3395FF]">Why: </span>
            {rationale}
          </p>
        </div>
      </div>

      <div className="w-full sm:w-auto shrink-0 flex items-center justify-end">
        {isInCart ? (
          <div className="px-3 py-2 rounded-xl bg-emerald-950/70 text-emerald-300 text-xs font-bold flex items-center gap-1.5 border border-emerald-500/40">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Added to Basket</span>
          </div>
        ) : (
          <button
            onClick={() => onAddAccessory(product)}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-[#3395FF] to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-[#3395FF]/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Add-on (₹{product.price.toLocaleString('en-IN')})</span>
          </button>
        )}
      </div>
    </div>
  );
};
