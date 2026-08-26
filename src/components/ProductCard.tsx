import React, { useState } from 'react';
import { Product, ScoredProduct, PriceAlert } from '../types';
import {
  Star,
  Check,
  ShoppingBag,
  Sparkles,
  Zap,
  Info,
  ShieldCheck,
  Bell,
  TrendingDown,
} from 'lucide-react';
import { PriceAlertModal } from './PriceAlertModal';

interface ProductCardProps {
  scoredProduct: ScoredProduct;
  onAddToCart: (product: Product) => void;
  onSelectProduct?: (product: Product) => void;
  isPrimary?: boolean;
  priceAlert?: PriceAlert;
  onAlertSaved?: (alert: PriceAlert) => void;
  onOpenMerchantDashboard?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  scoredProduct,
  onAddToCart,
  onSelectProduct,
  isPrimary = false,
  priceAlert,
  onAlertSaved,
  onOpenMerchantDashboard,
}) => {
  const { product, matchScore, badge, rationale, scoreBreakdown } = scoredProduct;
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [showPriceAlertModal, setShowPriceAlertModal] = useState(false);
  const [currentAlert, setCurrentAlert] = useState<PriceAlert | undefined>(priceAlert);

  const handleSaved = (alert: PriceAlert) => {
    setCurrentAlert(alert);
    if (onAlertSaved) onAlertSaved(alert);
  };

  return (
    <div
      className={`relative rounded-2xl overflow-hidden transition-all duration-300 border flex flex-col justify-between ${
        isPrimary
          ? 'bg-[#141414] border-[#3395FF]/50 shadow-2xl shadow-[#3395FF]/10 ring-1 ring-[#3395FF]/30'
          : 'bg-[#111111] border-[#222222] hover:border-white/20'
      }`}
    >
      {/* Badge Top Banner */}
      {badge && (
        <div className="absolute top-3 left-3 z-10">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-lg ${
              badge === 'Best Overall'
                ? 'bg-gradient-to-r from-[#3395FF] to-indigo-600 text-white'
                : badge === 'Best Performance'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {badge}
          </span>
        </div>
      )}

      {/* Match Score Gauge */}
      <div className="absolute top-3 right-3 z-10">
        <button
          onClick={() => setShowScoreModal(!showScoreModal)}
          className="px-2.5 py-1 rounded-xl bg-black/70 backdrop-blur-md border border-[#222222] text-xs font-mono font-bold text-[#3395FF] flex items-center gap-1 hover:border-[#3395FF] cursor-pointer"
          title="Click to view deterministic score breakdown"
        >
          <Zap className="w-3.5 h-3.5 text-[#3395FF] fill-[#3395FF]" />
          <span>{matchScore}% Match</span>
          <Info className="w-3 h-3 text-slate-400 ml-0.5" />
        </button>
      </div>

      {/* Product Image */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#161616]">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-transparent opacity-90" />
      </div>

      {/* Product Details */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="uppercase tracking-wider font-semibold text-[#3395FF]">
              {product.category}
            </span>
            <div className="flex items-center gap-1 text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span className="font-semibold">{product.rating}</span>
              <span className="text-slate-500">({product.reviewCount})</span>
            </div>
          </div>

          <h4 className="text-base font-bold text-white tracking-tight leading-snug">
            {product.name}
          </h4>

          {/* AI Rationale / Explanation */}
          {rationale && (
            <div className="mt-2.5 p-2.5 rounded-xl bg-[#161616] border border-[#222222] text-xs text-slate-300 leading-relaxed">
              <span className="font-semibold text-[#3395FF]">Why recommended: </span>
              {rationale}
            </div>
          )}

          {/* Specification Pills */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 text-[11px] text-slate-300">
            {product.specifications?.ram && (
              <div className="px-2 py-1 rounded-md bg-[#161616] border border-[#222222] truncate font-mono">
                RAM: {product.specifications.ram}
              </div>
            )}
            {product.specifications?.gpu && (
              <div className="px-2 py-1 rounded-md bg-[#161616] border border-[#222222] truncate font-mono">
                GPU: {product.specifications.gpu}
              </div>
            )}
            {product.specifications?.storage && (
              <div className="px-2 py-1 rounded-md bg-[#161616] border border-[#222222] truncate font-mono">
                SSD: {product.specifications.storage}
              </div>
            )}
            {product.specifications?.processor && (
              <div className="px-2 py-1 rounded-md bg-[#161616] border border-[#222222] truncate font-mono">
                CPU: {product.specifications.processor.split('(')[0]}
              </div>
            )}
          </div>

          {/* Price Alert Status Banner or Trigger */}
          <div className="pt-2">
            {currentAlert ? (
              <button
                onClick={() => setShowPriceAlertModal(true)}
                className="w-full py-1.5 px-3 rounded-xl bg-amber-950/40 border border-amber-500/40 hover:border-amber-400 text-amber-300 text-[11px] font-semibold flex items-center justify-between transition-all cursor-pointer"
                title="Manage price alert threshold"
              >
                <div className="flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                  <span>
                    Alert Set: <strong className="font-mono text-white">₹{currentAlert.thresholdPrice.toLocaleString('en-IN')}</strong>
                  </span>
                </div>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-amber-900/60 text-amber-200">
                  {currentAlert.status === 'TRIGGERED' ? 'TRIGGERED ⚡' : 'ACTIVE'}
                </span>
              </button>
            ) : (
              <button
                onClick={() => setShowPriceAlertModal(true)}
                className="w-full py-1.5 px-3 rounded-xl bg-[#161616] hover:bg-[#1f1f1f] border border-[#262626] hover:border-[#3395FF]/50 text-slate-300 hover:text-white text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                title="Set price threshold alert"
              >
                <Bell className="w-3.5 h-3.5 text-[#3395FF]" />
                <span>Set Price Drop Alert</span>
              </button>
            )}
          </div>
        </div>

        {/* Pricing & CTA */}
        <div className="pt-3 border-t border-[#222222] flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase text-slate-400 font-semibold tracking-wider">
              Verified Price
            </div>
            <div className="text-xl font-extrabold text-white font-mono">
              ₹{product.price.toLocaleString('en-IN')}
            </div>
          </div>

          <button
            onClick={() => onAddToCart(product)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#3395FF] to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white text-xs font-bold tracking-wide flex items-center gap-1.5 shadow-lg shadow-[#3395FF]/20 hover:scale-102 transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Add to Basket</span>
          </button>
        </div>
      </div>

      {/* Price Alert Modal */}
      {showPriceAlertModal && (
        <PriceAlertModal
          product={product}
          isOpen={showPriceAlertModal}
          onClose={() => setShowPriceAlertModal(false)}
          existingAlert={currentAlert}
          onAlertSaved={handleSaved}
          onOpenMerchantDashboard={onOpenMerchantDashboard}
        />
      )}

      {/* Score Breakdown Popover */}
      {showScoreModal && (
        <div className="absolute inset-0 bg-[#0a0a0a]/95 backdrop-blur-md p-5 rounded-2xl z-20 flex flex-col justify-between border border-[#3395FF]/40 animate-in fade-in">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-[#222222]">
              <h5 className="text-xs font-bold text-[#3395FF] uppercase tracking-wider">
                Deterministic Score Breakdown
              </h5>
              <button
                onClick={() => setShowScoreModal(false)}
                className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-[#161616] border border-[#222222]"
              >
                Close
              </button>
            </div>

            <div className="space-y-2.5 mt-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Intent Match (35%):</span>
                <span className="font-mono font-bold text-[#3395FF]">
                  {scoreBreakdown.intentMatch} / 100
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Budget Match (20%):</span>
                <span className="font-mono font-bold text-[#3395FF]">
                  {scoreBreakdown.budgetMatch} / 100
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Hardware Specs (20%):</span>
                <span className="font-mono font-bold text-[#3395FF]">
                  {scoreBreakdown.specification} / 100
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Verified Rating (10%):</span>
                <span className="font-mono font-bold text-[#3395FF]">
                  {scoreBreakdown.rating} / 100
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Inventory Stock (5%):</span>
                <span className="font-mono font-bold text-emerald-400">
                  {scoreBreakdown.inventory} / 100
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Price-to-Value (10%):</span>
                <span className="font-mono font-bold text-[#3395FF]">
                  {scoreBreakdown.value} / 100
                </span>
              </div>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#161616] border border-[#3395FF]/30 text-[11px] text-slate-300">
            Total Composite Score: <strong className="text-[#3395FF] font-mono">{matchScore}%</strong>. Complies with bounded catalog ranking rules.
          </div>
        </div>
      )}
    </div>
  );
};
