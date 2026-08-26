import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  XCircle,
  TrendingUp,
  ShieldCheck,
  RefreshCw,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  Zap,
} from 'lucide-react';

interface PaymentResultModalProps {
  status: 'SUCCESS' | 'FAILED';
  data: any;
  onClose: () => void;
  onRetry: () => void;
  onOpenAudit: () => void;
  onOpenMerchant: () => void;
}

export const PaymentResultModal: React.FC<PaymentResultModalProps> = ({
  status,
  data,
  onClose,
  onRetry,
  onOpenAudit,
  onOpenMerchant,
}) => {
  const isSuccess = status === 'SUCCESS';

  useEffect(() => {
    if (isSuccess) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#3395FF', '#00DC82', '#A855F7'],
        });
      } catch (err) {
        // Safe fallback
      }
    }
  }, [isSuccess]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#111111] border border-[#222222] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 animate-in zoom-in-95">
        {/* Header Icon */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div
            className={`w-16 h-16 rounded-3xl flex items-center justify-center shadow-2xl ${
              isSuccess
                ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 shadow-emerald-950/50'
                : 'bg-red-950/80 text-red-400 border border-red-500/40 shadow-red-950/50'
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="w-9 h-9" />
            ) : (
              <XCircle className="w-9 h-9" />
            )}
          </div>

          <div>
            <h3 className="text-2xl font-extrabold text-white tracking-tight">
              {isSuccess ? 'PAYMENT SUCCESSFUL' : 'PAYMENT FAILED'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {isSuccess
                ? 'Cryptographic signature verified by Razorpay Gateway'
                : 'Graceful failure handled. Zero financial loss.'}
            </p>
          </div>
        </div>

        {isSuccess ? (
          /* SUCCESS STATE */
          <div className="space-y-4">
            <div className="bg-[#161616] rounded-2xl p-4 border border-[#222222] space-y-3 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-[#222222]">
                <span className="text-slate-400">Order Number</span>
                <span className="font-mono font-bold text-white">
                  {data?.orderNumber || 'AURA-891241'}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400">Razorpay Payment ID</span>
                <span className="font-mono text-[#3395FF]">
                  {data?.razorpayPaymentId || 'pay_test_981274'}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400">Total Settled</span>
                <span className="font-mono font-bold text-base text-white">
                  ₹{Number(data?.total || 79998).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-[#222222]">
                <span className="text-[#3395FF] font-semibold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI-assisted Attribution
                </span>
                <span className="font-mono text-emerald-400 font-bold">YES (100%)</span>
              </div>

              {data?.incrementalCrossSell > 0 && (
                <div className="flex justify-between items-center text-[#3395FF]">
                  <span className="flex items-center gap-1 font-semibold">
                    <Zap className="w-3.5 h-3.5" />
                    Incremental Cross-Sell Revenue
                  </span>
                  <span className="font-mono font-bold">
                    +₹{Number(data.incrementalCrossSell).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-200 text-xs">
              <strong>Merchant Growth Updated:</strong> This AI-driven transaction has been credited to merchant revenue analytics and audited in real-time.
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={onOpenMerchant}
                className="px-4 py-3 rounded-xl bg-[#3395FF] hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-[#3395FF]/20 transition-colors cursor-pointer"
              >
                <TrendingUp className="w-4 h-4" />
                <span>Merchant Growth</span>
              </button>

              <button
                onClick={onOpenAudit}
                className="px-4 py-3 rounded-xl bg-[#161616] hover:bg-[#222222] text-slate-200 border border-[#222222] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#3395FF]" />
                <span>View Audit Trail</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          /* FAILED STATE */
          <div className="space-y-4">
            <div className="bg-[#161616] rounded-2xl p-4 border border-red-500/30 space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center gap-2 text-red-300 font-semibold">
                <span className="w-2 h-2 rounded-full bg-red-400" />
                Order has NOT been marked as paid
              </div>
              <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Your shopping cart has been preserved
              </div>
              <div className="flex items-center gap-2 text-[#3395FF] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#3395FF]" />
                No duplicate payments were created
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#161616] border border-[#222222] text-xs text-slate-400 space-y-1">
              <span className="font-mono text-[11px] uppercase text-slate-500 block">
                Audit Record
              </span>
              <p>
                Status: <strong className="text-red-400">FAILED</strong> • Recovery: <strong className="text-emerald-400">RETRY AVAILABLE</strong>
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={onRetry}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#3395FF] to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#3395FF]/20 transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>RETRY PAYMENT</span>
              </button>

              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-[#161616] hover:bg-[#222222] text-slate-300 border border-[#222222] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Return to Basket</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
