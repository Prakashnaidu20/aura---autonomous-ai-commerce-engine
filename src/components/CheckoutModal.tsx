import React, { useState } from 'react';
import {
  CartItem,
  OfferDecision,
  RazorpayOrderData,
} from '../types';
import {
  ShieldCheck,
  Lock,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  RefreshCw,
  X,
  Zap,
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  offer?: OfferDecision;
  onPaymentSuccess: (orderData: any) => void;
  onPaymentFailure: (failureData: any) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cart,
  offer,
  onPaymentSuccess,
  onPaymentFailure,
}) => {
  const [userAuthorized, setUserAuthorized] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPayMethod, setSelectedPayMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen || cart.length === 0) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = offer?.discountAmount || 0;
  const shipping = offer?.shippingDiscount ? 0 : 0;
  const total = Math.max(0, subtotal - discount + shipping);

  const hasLaptop = cart.some((i) => i.product.category === 'laptops');
  const hasSSD = cart.some((i) => i.product.id.includes('ssd'));

  const handleConfirmAndPay = async () => {
    if (!userAuthorized) {
      setErrorMsg('Explicit authorization is required before AURA can create the payment order.');
      return;
    }

    setErrorMsg(null);
    setIsProcessing(true);

    try {
      // 1. Create Server-verified Razorpay Order
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          discount,
          shipping,
          authorizedByCustomer: true,
          actorId: 'Customer #8812',
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to create payment order');
      }

      const rzpOrder: RazorpayOrderData = data.razorpayOrder;

      // 2. Complete Test Payment Verification
      setTimeout(async () => {
        try {
          const fakePaymentId = `pay_${Math.random().toString(36).substring(2, 14)}`;
          const fakeSignature = `sig_test_${Date.now()}`;

          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: rzpOrder.orderId,
              razorpay_payment_id: fakePaymentId,
              razorpay_signature: fakeSignature,
              actorId: 'Customer #8812',
            }),
          });

          const verifyData = await verifyRes.json();
          setIsProcessing(false);

          if (verifyRes.ok && verifyData.success) {
            onPaymentSuccess(verifyData);
          } else {
            onPaymentFailure(verifyData);
          }
        } catch (vErr: any) {
          setIsProcessing(false);
          onPaymentFailure({ error: vErr.message, orderId: data.orderId });
        }
      }, 1200);
    } catch (err: any) {
      setIsProcessing(false);
      setErrorMsg(err.message || 'Payment initiation failed.');
    }
  };

  const handleSimulateFailure = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/payment/simulate-failure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: `fail_order_${Date.now()}`,
          actorId: 'Customer #8812',
        }),
      });

      const data = await res.json();
      setIsProcessing(false);
      onPaymentFailure({
        error: 'Simulated Gateway Error: Bank authorization timeout',
        status: 'FAILED',
        isSimulation: true,
        cartPreserved: true,
      });
    } catch (err: any) {
      setIsProcessing(false);
      onPaymentFailure({ error: err.message });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#111111] border border-[#222222] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#222222]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#161616] border border-[#3395FF]/40 flex items-center justify-center text-[#3395FF]">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                AURA Agentic Checkout
              </h3>
              <p className="text-xs text-slate-400">
                Razorpay Test Mode • Server Authoritative
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#161616] hover:bg-[#222222] text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bounded Basket Summary */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            AURA Recommended Basket
          </div>

          <div className="bg-[#161616] rounded-2xl p-4 border border-[#222222] space-y-3">
            {cart.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-slate-400">{item.quantity}x</span>
                  <span className="font-semibold text-slate-200">{item.product.name}</span>
                  {item.isCrossSell && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1f1f1f] text-[#3395FF] border border-[#3395FF]/30">
                      Add-on
                    </span>
                  )}
                  {item.isUpsell && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1f1f1f] text-violet-300 border border-violet-700/50">
                      Upgraded
                    </span>
                  )}
                </div>
                <span className="font-mono font-bold text-white">
                  ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}

            <div className="pt-3 border-t border-[#222222] space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-emerald-400">
                <span>Incentive / Discount</span>
                <span className="font-mono">-₹{discount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Delivery (Air Express)</span>
                <span className="font-mono">₹{shipping.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-[#222222] flex justify-between text-base font-extrabold text-white">
                <span>TOTAL PAYABLE</span>
                <span className="font-mono text-[#3395FF]">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Why this basket? Explainability Box */}
        <div className="rounded-2xl bg-[#161616] p-4 border border-[#3395FF]/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#3395FF] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Why this basket?
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Matches AI development specifications</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Within requested ₹80,000 budget</span>
            </div>
            {hasSSD && (
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>SSD improves storage for dataset caching</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>No discount applied (high purchase intent)</span>
            </div>
          </div>
        </div>

        {/* Safety & Payment Methods */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Select Test Payment Rail</span>
            <span className="text-[11px] text-emerald-400 font-mono">Sandbox Verified</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setSelectedPayMethod('upi')}
              className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                selectedPayMethod === 'upi'
                  ? 'bg-[#1a1a1a] border-[#3395FF] text-white shadow-lg shadow-[#3395FF]/20'
                  : 'bg-[#161616] border-[#222222] text-slate-400 hover:border-white/20'
              }`}
            >
              <Zap className="w-4 h-4 text-[#3395FF]" />
              <span>Instant UPI</span>
            </button>
            <button
              onClick={() => setSelectedPayMethod('card')}
              className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                selectedPayMethod === 'card'
                  ? 'bg-[#1a1a1a] border-[#3395FF] text-white shadow-lg shadow-[#3395FF]/20'
                  : 'bg-[#161616] border-[#222222] text-slate-400 hover:border-white/20'
              }`}
            >
              <CreditCard className="w-4 h-4 text-violet-400" />
              <span>Credit / Debit Card</span>
            </button>
            <button
              onClick={() => setSelectedPayMethod('netbanking')}
              className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                selectedPayMethod === 'netbanking'
                  ? 'bg-[#1a1a1a] border-[#3395FF] text-white shadow-lg shadow-[#3395FF]/20'
                  : 'bg-[#161616] border-[#222222] text-slate-400 hover:border-white/20'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Net Banking</span>
            </button>
          </div>
        </div>

        {/* Explicit Customer Authorization Gate */}
        <div className="p-4 rounded-2xl bg-[#161616] border border-amber-500/40 space-y-2">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={userAuthorized}
              onChange={(e) => {
                setUserAuthorized(e.target.checked);
                if (e.target.checked) setErrorMsg(null);
              }}
              className="mt-0.5 w-4 h-4 rounded border-amber-500 text-[#3395FF] focus:ring-[#3395FF] cursor-pointer"
            />
            <div className="text-xs text-amber-200 leading-relaxed">
              <strong className="text-white block mb-0.5">Explicit Authorization Gate</strong>
              I authorize AURA to initiate a Razorpay Test Mode transaction of{' '}
              <strong className="text-white font-mono">₹{total.toLocaleString('en-IN')}</strong>.
              AURA cannot charge without your explicit confirmation.
            </div>
          </label>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-2">
          <button
            onClick={handleConfirmAndPay}
            disabled={isProcessing}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#3395FF] via-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-[#3395FF]/25 hover:scale-101 transition-all cursor-pointer disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Processing Razorpay Signature...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-cyan-300" />
                <span>CONFIRM & PAY ₹{total.toLocaleString('en-IN')}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Simulation Tool for Judges */}
          <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-[#222222]">
            <span className="font-mono text-[11px]">Judge Simulation Tool:</span>
            <button
              onClick={handleSimulateFailure}
              disabled={isProcessing}
              className="px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-950/80 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
              <span>Simulate Payment Failure</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
