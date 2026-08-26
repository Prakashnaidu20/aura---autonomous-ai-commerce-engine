import React, { useState } from 'react';
import {
  Sparkles,
  Bot,
  TrendingUp,
  CreditCard,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  X,
  Play,
  Layers,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

interface LiveDemoTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRunScenario: (prompt: string) => void;
  onOpenMerchant: () => void;
  onOpenAudit: () => void;
}

const TOUR_STEPS = [
  {
    step: 1,
    title: '1. Machine-Readable Agent Discovery',
    badge: 'Agent Discovery Protocol',
    description:
      'AI Buyers query /api/catalog/agent (JSON) rather than scraping DOM. Experience structured parsing with semantic use-case graph indexing.',
    actionLabel: 'Run Step 1 Scenario',
    actionPrompt: 'I need the best laptop for AI development under ₹80,000',
  },
  {
    step: 2,
    title: '2. Multi-Agent Reasoning & Margin Protection',
    badge: 'Multi-Agent Pipeline',
    description:
      'Intent Agent parses budget constraints, Recommendation Agent computes 6-factor deterministic scores, while Offer Agent protects merchant margins without unnecessary discounting.',
    actionLabel: 'Trigger Agent Pipeline',
    actionPrompt: 'I need the best laptop for AI development under ₹80,000',
  },
  {
    step: 3,
    title: '3. Contextual Cross-Sell & Upsell Generation',
    badge: 'Revenue Acceleration',
    description:
      'Cross-Sell Agent generates a compatible 1TB NVMe SSD accessory (+₹5,999) with explicit technical rationale. Watch attach rate and AOV increase instantly.',
    actionLabel: 'Test Cross-Sell Scenario',
    actionPrompt: 'I need the best laptop for AI development under ₹80,000',
  },
  {
    step: 4,
    title: '4. Bounded Razorpay Checkout Gate',
    badge: 'Fintech Guardrails',
    description:
      'Server verifies totals, enforces max discount policy caps, and requires explicit user checkbox authorization before creating a test mode order.',
    actionLabel: 'Open Checkout Flow',
    isCheckout: true,
  },
  {
    step: 5,
    title: '5. Merchant Growth & Immutable Audit Trail',
    badge: 'Business Telemetry',
    description:
      'Real-time telemetry credits AI-driven revenue, generates autonomous marketing campaigns, and records cryptographic audit logs.',
    actionLabel: 'Explore Merchant Console',
    isMerchant: true,
  },
];

export const LiveDemoTourModal: React.FC<LiveDemoTourModalProps> = ({
  isOpen,
  onClose,
  onRunScenario,
  onOpenMerchant,
  onOpenAudit,
}) => {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  if (!isOpen) return null;

  const currentStep = TOUR_STEPS[currentStepIdx];

  const handleExecuteAction = () => {
    onClose();
    if (currentStep.actionPrompt) {
      onRunScenario(currentStep.actionPrompt);
    } else if (currentStep.isMerchant) {
      onOpenMerchant();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#111111] border border-[#222222] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#222222]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3395FF] to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-[#3395FF]/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">
                  Judge Demo Walkthrough
                </h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#161616] text-[#3395FF] border border-[#3395FF]/30">
                  Step {currentStepIdx + 1} of 5
                </span>
              </div>
              <p className="text-xs text-slate-400">
                A step-by-step guided tour of Track 01 deliverables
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

        {/* Step Progression Indicators */}
        <div className="flex gap-2">
          {TOUR_STEPS.map((s, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentStepIdx(idx)}
              className={`flex-1 h-2 rounded-full transition-all ${
                idx === currentStepIdx
                  ? 'bg-[#3395FF] shadow-sm shadow-[#3395FF]'
                  : idx < currentStepIdx
                  ? 'bg-emerald-500'
                  : 'bg-[#222222]'
              }`}
            />
          ))}
        </div>

        {/* Current Step Content */}
        <div className="p-6 rounded-2xl bg-[#161616] border border-[#3395FF]/30 space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-[#1c1c1c] text-[#3395FF] text-xs font-mono font-bold uppercase tracking-wider border border-[#3395FF]/30">
              {currentStep.badge}
            </span>
          </div>

          <h4 className="text-xl font-bold text-white">{currentStep.title}</h4>

          <p className="text-sm text-slate-300 leading-relaxed">
            {currentStep.description}
          </p>
        </div>

        {/* Navigation & Action Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentStepIdx(Math.max(0, currentStepIdx - 1))}
              disabled={currentStepIdx === 0}
              className="p-2.5 rounded-xl bg-[#161616] hover:bg-[#222222] border border-[#222222] text-slate-300 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentStepIdx(Math.min(TOUR_STEPS.length - 1, currentStepIdx + 1))}
              disabled={currentStepIdx === TOUR_STEPS.length - 1}
              className="p-2.5 rounded-xl bg-[#161616] hover:bg-[#222222] border border-[#222222] text-slate-300 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleExecuteAction}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#3395FF] via-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-[#3395FF]/25 hover:scale-102 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{currentStep.actionLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
