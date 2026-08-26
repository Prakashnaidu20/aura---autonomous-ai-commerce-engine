import React from 'react';
import { AgentActivityStep } from '../types';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Cpu,
  Database,
  Award,
  ArrowUpRight,
  PlusCircle,
  Percent,
  TrendingUp,
  CreditCard,
} from 'lucide-react';

interface AgentActivityTimelineProps {
  steps: AgentActivityStep[];
  isProcessing: boolean;
}

const AGENT_ICONS: Record<string, any> = {
  'AURA Orchestrator': Cpu,
  'Intent Agent': Cpu,
  'Catalog Agent': Database,
  'Recommendation Agent': Award,
  'Upsell Agent': ArrowUpRight,
  'Cross-Sell Agent': PlusCircle,
  'Conversion Agent': TrendingUp,
  'Offer Agent': Percent,
  'Payment Agent': CreditCard,
};

export const AgentActivityTimeline: React.FC<AgentActivityTimelineProps> = ({
  steps,
  isProcessing,
}) => {
  if (steps.length === 0) return null;

  return (
    <div className="bg-[#111111] rounded-2xl p-5 border border-[#222222] shadow-xl">
      <div className="flex items-center justify-between pb-3 border-b border-[#222222] mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#3395FF] animate-ping" />
          <h3 className="font-semibold text-sm text-white tracking-wide flex items-center gap-2">
            Multi-Agent Reasoning Pipeline
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          {isProcessing ? '● EXECUTING WORKFLOW' : '✓ BOUNDED REASONING COMPLETE'}
        </span>
      </div>

      <div className="space-y-3">
        {steps.map((step, idx) => {
          const IconComponent = AGENT_ICONS[step.agent] || Cpu;
          const isCompleted = step.status === 'COMPLETED';
          const isRunning = step.status === 'RUNNING';

          return (
            <div
              key={step.id || idx}
              className={`p-3 rounded-xl border transition-all ${
                isRunning
                  ? 'bg-[#1a1a1a] border-[#3395FF]/60 shadow-lg shadow-[#3395FF]/10 animate-pulse'
                  : isCompleted
                  ? 'bg-[#161616] border-[#222222] hover:border-white/20'
                  : 'bg-[#141414] border-[#222222] opacity-50'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                      isRunning
                        ? 'bg-[#3395FF] text-white'
                        : isCompleted
                        ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                        : 'bg-[#222222] text-slate-400'
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-200">
                        {step.agent}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        ({step.name})
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {step.summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <div className="flex items-center gap-1">
                    {isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : isRunning ? (
                      <Clock className="w-3.5 h-3.5 text-[#3395FF] animate-spin" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
                    )}
                    <span
                      className={`text-[10px] font-mono font-semibold uppercase ${
                        isCompleted
                          ? 'text-emerald-400'
                          : isRunning
                          ? 'text-[#3395FF]'
                          : 'text-slate-500'
                      }`}
                    >
                      {step.status}
                    </span>
                  </div>

                  {step.latencyMs !== undefined && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#222222] text-slate-400">
                      {step.latencyMs}ms
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
