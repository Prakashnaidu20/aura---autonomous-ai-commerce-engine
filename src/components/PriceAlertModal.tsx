import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Sparkles,
  TrendingDown,
  X,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Mail,
} from 'lucide-react';
import { Product, PriceAlert } from '../types';

interface PriceAlertModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  existingAlert?: PriceAlert;
  onAlertSaved: (alert: PriceAlert) => void;
  onSimulatePriceDrop?: (alertId: string, simulatedPrice: number) => Promise<void>;
  onOpenMerchantDashboard?: () => void;
}

export const PriceAlertModal: React.FC<PriceAlertModalProps> = ({
  product,
  isOpen,
  onClose,
  existingAlert,
  onAlertSaved,
  onSimulatePriceDrop,
  onOpenMerchantDashboard,
}) => {
  const [selectedPercentage, setSelectedPercentage] = useState<number>(10);
  const [customPrice, setCustomPrice] = useState<number>(
    Math.round(product.price * 0.9)
  );
  const [email, setEmail] = useState<string>('customer@aura.ai');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [activeAlert, setActiveAlert] = useState<PriceAlert | undefined>(existingAlert);
  const [simulatedResult, setSimulatedResult] = useState<any | null>(null);

  if (!isOpen) return null;

  const calculatedThreshold = Math.round(product.price * (1 - selectedPercentage / 100));

  const handlePercentageChange = (pct: number) => {
    setSelectedPercentage(pct);
    setCustomPrice(Math.round(product.price * (1 - pct / 100)));
  };

  const handleCustomPriceChange = (val: number) => {
    setCustomPrice(val);
    const calculatedPct = Math.round(((product.price - val) / product.price) * 100);
    setSelectedPercentage(calculatedPct);
  };

  const handleSaveAlert = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/price-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          thresholdPrice: customPrice,
          userEmail: email,
        }),
      });
      const data = await res.json();
      if (data.alert) {
        setActiveAlert(data.alert);
        onAlertSaved(data.alert);
        setSavedSuccess(true);
      }
    } catch (err) {
      console.warn('Failed to save price alert:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTriggerSimulatedDrop = async () => {
    setIsSimulating(true);
    setSimulatedResult(null);
    try {
      const alertId = activeAlert?.id;
      const dropTarget = Math.round((activeAlert?.thresholdPrice || customPrice) * 0.96);

      const res = await fetch('/api/price-alerts/evaluate-drop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alertId,
          productId: product.id,
          simulatedPrice: dropTarget,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSimulatedResult(data);
        if (data.alert) {
          setActiveAlert(data.alert);
          onAlertSaved(data.alert);
        }
      }
    } catch (err) {
      console.warn('Failed to simulate price drop:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div
      id="price-alert-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in"
    >
      <div
        id="price-alert-modal"
        className="relative w-full max-w-lg bg-[#111111] border border-[#3395FF]/40 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-[#3395FF]/10 text-white space-y-6 overflow-hidden max-h-[90vh] overflow-y-auto"
      >
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#3395FF]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#161616] border border-[#3395FF]/40 flex items-center justify-center text-[#3395FF] shadow-inner">
              <Bell className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-[#161616] text-[#3395FF] text-[10px] font-mono font-bold border border-[#3395FF]/30">
                  AI PRICE RADAR
                </span>
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight">
                Set Price Drop Alert
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#161616] hover:bg-[#222222] text-slate-400 hover:text-white border border-[#222222] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Product Snapshot */}
        <div className="p-3.5 rounded-2xl bg-[#161616] border border-[#222222] flex items-center gap-3.5 relative z-10">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-14 h-14 object-cover rounded-xl border border-[#2a2a2a] shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-white truncate">{product.name}</h4>
            <p className="text-[11px] text-slate-400 truncate mt-0.5">
              Category: <span className="text-slate-200 capitalize">{product.category}</span>
            </p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[11px] text-slate-400 font-medium">Current Price:</span>
              <span className="text-sm font-extrabold text-[#3395FF] font-mono">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Alert Configuration / Threshold Selector */}
        {!savedSuccess && (
          <div className="space-y-4 relative z-10">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Target Discount Threshold
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[5, 10, 15, 20].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => handlePercentageChange(pct)}
                    className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      selectedPercentage === pct
                        ? 'bg-[#3395FF] text-white border-[#3395FF] shadow-md shadow-[#3395FF]/30'
                        : 'bg-[#161616] text-slate-300 hover:text-white border-[#222222] hover:border-slate-600'
                    }`}
                  >
                    -{pct}%
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs font-semibold text-slate-300 mb-1.5">
                <span>Notify me when price drops below:</span>
                <span className="text-emerald-400 font-mono font-bold">
                  Save ₹{(product.price - customPrice).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-sm font-bold text-slate-400 font-mono">
                  ₹
                </span>
                <input
                  type="number"
                  value={customPrice}
                  onChange={(e) => handleCustomPriceChange(Number(e.target.value))}
                  min={1000}
                  max={product.price - 100}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-[#161616] border border-[#222222] focus:border-[#3395FF] focus:outline-none text-sm font-mono font-bold text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Notification Channel / Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#161616] border border-[#222222] focus:border-[#3395FF] focus:outline-none text-xs text-white"
                />
              </div>
            </div>

            {/* AI Radar Note */}
            <div className="p-3 rounded-xl bg-[#161616]/80 border border-[#262626] flex items-start gap-2.5 text-xs text-slate-300">
              <Sparkles className="w-4 h-4 text-[#3395FF] shrink-0 mt-0.5" />
              <p className="leading-relaxed text-[11px]">
                AURA AI Agent constantly monitors merchant pricing, competitor indexes, and flash promotions. If the price drops below <strong className="text-white font-mono">₹{customPrice.toLocaleString('en-IN')}</strong>, you will receive an instant notification and a direct notification will sync to the Merchant Console.
              </p>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSaveAlert}
              disabled={isSubmitting || customPrice >= product.price}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#3395FF] to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#3395FF]/25 disabled:opacity-50 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <span>Activating Price Radar...</span>
              ) : (
                <>
                  <Bell className="w-4 h-4" />
                  <span>Activate Price Alert (Threshold: ₹{customPrice.toLocaleString('en-IN')})</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Success View with Interactive AI Simulation Trigger */}
        {savedSuccess && (
          <div className="space-y-4 relative z-10 animate-in fade-in">
            <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-white">
                Price Alert Successfully Active!
              </h4>
              <p className="text-xs text-slate-300">
                AURA will monitor for drops below{' '}
                <strong className="text-emerald-400 font-mono">
                  ₹{customPrice.toLocaleString('en-IN')}
                </strong>
                .
              </p>
            </div>

            {/* Simulation Trigger Box for Hackathon Reviewers */}
            <div className="p-4 rounded-2xl bg-[#161616] border border-[#3395FF]/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#3395FF]">
                  <Zap className="w-4 h-4" />
                  <span>Interactive Test & Verification</span>
                </div>
                <span className="text-[10px] font-mono uppercase bg-[#1f1f1f] text-slate-400 px-2 py-0.5 rounded border border-[#2e2e2e]">
                  Live Demo Engine
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Test the autonomous price drop pipeline now. Simulate an AI-detected price drop to{' '}
                <strong className="text-white font-mono">
                  ₹{Math.round(customPrice * 0.96).toLocaleString('en-IN')}
                </strong>{' '}
                to dispatch an immediate signal to the Merchant Dashboard.
              </p>

              <button
                onClick={handleTriggerSimulatedDrop}
                disabled={isSimulating}
                className="w-full py-2.5 rounded-xl bg-[#1f1f1f] hover:bg-[#282828] text-white border border-[#3395FF]/50 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {isSimulating ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-[#3395FF]" />
                    <span>AI Analyzing Market & Dispatching Signal...</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-4 h-4 text-emerald-400" />
                    <span>Simulate Future AI Price Drop Now</span>
                  </>
                )}
              </button>
            </div>

            {/* Simulated Notification Result */}
            {simulatedResult && (
              <div className="p-4 rounded-2xl bg-blue-950/40 border border-[#3395FF]/40 space-y-2.5 animate-in slide-in-from-bottom-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#3395FF]">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Price Drop Detected & Merchant Alerted!
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                    STATUS: TRIGGERED
                  </span>
                </div>
                <div className="text-xs text-slate-200 leading-relaxed bg-[#111111]/80 p-3 rounded-xl border border-[#222222]">
                  <p className="text-[11px] text-slate-400 mb-1">AI Market Insight:</p>
                  <p className="italic">{simulatedResult.notification?.aiInsight}</p>
                  <p className="text-[11px] text-slate-400 mt-2 mb-1">Recommended Merchant Action:</p>
                  <p className="font-semibold text-emerald-300">
                    {simulatedResult.notification?.recommendedAction}
                  </p>
                </div>

                {onOpenMerchantDashboard && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenMerchantDashboard();
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-black text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
                  >
                    <span>View in Merchant Dashboard Notifications</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setSavedSuccess(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#161616] hover:bg-[#202020] text-slate-300 text-xs font-semibold border border-[#262626] transition-colors cursor-pointer"
              >
                Modify Threshold
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-[#3395FF] hover:bg-blue-600 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
