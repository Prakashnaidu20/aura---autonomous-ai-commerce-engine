import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Sparkles,
  Bot,
  ShieldCheck,
  Zap,
  DollarSign,
  ShoppingCart,
  Percent,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpRight,
  Plus,
  Send,
  Layers,
  Filter,
  Search,
  Bell,
  TrendingDown,
  Mail,
  Check,
  XCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import {
  GrowthMetrics,
  GrowthInsight,
  Campaign,
  AuditEvent,
  MerchantNotification,
  PriceAlert,
} from '../types';

export const MerchantDashboard: React.FC = () => {
  const [subTab, setSubTab] = useState<'overview' | 'insights' | 'campaigns' | 'agents' | 'audit' | 'alerts'>('overview');
  const [metrics, setMetrics] = useState<GrowthMetrics | null>(null);
  const [insights, setInsights] = useState<GrowthInsight[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>([]);
  const [auditFilter, setAuditFilter] = useState('All');
  const [auditSearch, setAuditSearch] = useState('');

  // Price Alerts & Notifications state
  const [notifications, setNotifications] = useState<MerchantNotification[]>([]);
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [isSimulatingScan, setIsSimulatingScan] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);

  // Ask AURA state
  const [growthQuery, setGrowthQuery] = useState('');
  const [growthAnswer, setGrowthAnswer] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);

  // Campaign Generator state
  const [campaignPrompt, setCampaignPrompt] = useState('Increase laptop accessory attach rate');
  const [isGeneratingCampaign, setIsGeneratingCampaign] = useState(false);

  useEffect(() => {
    fetchMetrics();
    fetchInsights();
    fetchCampaigns();
    fetchAuditLogs(auditFilter);
    fetchNotifications();
    fetchPriceAlerts();
  }, []);

  const safeFetchJson = async (url: string, options?: RequestInit) => {
    try {
      const res = await fetch(url, options);
      const ct = res.headers.get('content-type');
      if (ct && ct.includes('application/json')) {
        return await res.json();
      }
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch {
        return null;
      }
    } catch {
      return null;
    }
  };

  const fetchMetrics = () => {
    safeFetchJson('/api/growth/overview')
      .then((data) => {
        if (data) setMetrics(data);
      })
      .catch((err) => console.warn(err));
  };

  const fetchInsights = () => {
    safeFetchJson('/api/growth/insights')
      .then((data) => {
        if (data?.insights) setInsights(data.insights);
      })
      .catch((err) => console.warn(err));
  };

  const fetchCampaigns = () => {
    safeFetchJson('/api/campaigns')
      .then((data) => {
        if (data?.campaigns) setCampaigns(data.campaigns);
      })
      .catch((err) => console.warn(err));
  };

  const fetchAuditLogs = (filter: string) => {
    safeFetchJson(`/api/audit?filter=${encodeURIComponent(filter)}&limit=100`)
      .then((data) => {
        if (data?.logs) setAuditLogs(data.logs);
      })
      .catch((err) => console.warn(err));
  };

  const fetchNotifications = () => {
    safeFetchJson('/api/merchant/notifications')
      .then((data) => {
        if (data?.notifications) {
          setNotifications(data.notifications);
          setUnreadNotifCount(data.unreadCount || 0);
        }
      })
      .catch((err) => console.warn(err));
  };

  const fetchPriceAlerts = () => {
    safeFetchJson('/api/price-alerts')
      .then((data) => {
        if (data?.alerts) {
          setPriceAlerts(data.alerts);
        }
      })
      .catch((err) => console.warn(err));
  };

  const handleUpdateNotificationStatus = async (
    id: string,
    status: 'UNREAD' | 'ACTIONED' | 'DISMISSED'
  ) => {
    try {
      const res = await fetch(`/api/merchant/notifications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.notification) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? data.notification : n))
        );
        setUnreadNotifCount((prev) =>
          status === 'UNREAD' ? prev + 1 : Math.max(0, prev - 1)
        );
        fetchAuditLogs(auditFilter);
      }
    } catch (err) {
      console.warn('Failed to update notification:', err);
    }
  };

  const handleSimulateMerchantScan = async (productId?: string) => {
    setIsSimulatingScan(true);
    setScanMessage(null);
    try {
      const targetProdId = productId || 'prod_laptop_01';
      const targetPrice = 67999;
      const res = await fetch('/api/price-alerts/evaluate-drop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: targetProdId,
          simulatedPrice: targetPrice,
        }),
      });
      const data = await res.json();
      if (data.success && data.notification) {
        setNotifications((prev) => [data.notification, ...prev]);
        setUnreadNotifCount((prev) => prev + 1);
        setScanMessage(
          `AI Market Scan completed! Price drop detected for ${data.notification.productName} at ₹${targetPrice.toLocaleString('en-IN')}. New notification created.`
        );
        fetchPriceAlerts();
        fetchAuditLogs(auditFilter);
      }
    } catch (err) {
      console.warn('Failed to run merchant scan:', err);
    } finally {
      setIsSimulatingScan(false);
    }
  };

  const handleAskAura = async (q?: string) => {
    const question = q || growthQuery;
    if (!question) return;
    setIsAsking(true);
    try {
      const data = await safeFetchJson('/api/growth/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      if (data?.answer) {
        setGrowthAnswer(data.answer);
      } else {
        setGrowthAnswer('AURA Growth Agent is analyzing performance metrics. Please try again.');
      }
      setIsAsking(false);
    } catch (err: any) {
      setGrowthAnswer('Unable to query Growth Agent: ' + (err?.message || 'Network error'));
      setIsAsking(false);
    }
  };

  const handleGenerateCampaign = async () => {
    if (!campaignPrompt) return;
    setIsGeneratingCampaign(true);
    try {
      const data = await safeFetchJson('/api/campaigns/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: campaignPrompt }),
      });
      if (data?.campaign) {
        setCampaigns([data.campaign, ...campaigns]);
      }
      setIsGeneratingCampaign(false);
    } catch (err: any) {
      console.warn(err);
      setIsGeneratingCampaign(false);
    }
  };

  const handleApproveCampaign = async (id: string) => {
    try {
      const res = await fetch(`/api/campaigns/${id}/approve`, {
        method: 'POST',
      });
      const data = await res.json();
      setCampaigns(campaigns.map((c) => (c.id === id ? data.campaign : c)));
      fetchMetrics();
      fetchAuditLogs(auditFilter);
    } catch (err: any) {
      console.error(err);
    }
  };

  const filteredLogs = auditLogs.filter((log) => {
    if (!auditSearch) return true;
    const s = auditSearch.toLowerCase();
    return (
      log.action.toLowerCase().includes(s) ||
      log.actor.toLowerCase().includes(s) ||
      (log.agent && log.agent.toLowerCase().includes(s)) ||
      (log.reason && log.reason.toLowerCase().includes(s)) ||
      log.status.toLowerCase().includes(s)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-[#111111] rounded-3xl p-6 sm:p-8 border border-[#222222] shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#161616] text-amber-400 border border-amber-500/40 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              Merchant Growth Console
            </span>
            <span className="text-xs text-emerald-400 font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Telemetry
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Autonomous Merchant Intelligence
          </h2>

          <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
            Real-time telemetry showing how AI buyers discover products, execute transactions, generate incremental cross-sells, and grow merchant gross merchandise value.
          </p>
        </div>

        {/* Sub Navigation */}
        <div className="bg-[#161616] p-1.5 rounded-2xl border border-[#222222] flex flex-wrap gap-1 shrink-0">
          <button
            onClick={() => setSubTab('overview')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'overview'
                ? 'bg-[#3395FF] text-white shadow-md shadow-[#3395FF]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setSubTab('insights')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'insights'
                ? 'bg-[#3395FF] text-white shadow-md shadow-[#3395FF]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Ask AURA
          </button>
          <button
            onClick={() => setSubTab('campaigns')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'campaigns'
                ? 'bg-[#3395FF] text-white shadow-md shadow-[#3395FF]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Campaigns
          </button>
          <button
            onClick={() => setSubTab('agents')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'agents'
                ? 'bg-[#3395FF] text-white shadow-md shadow-[#3395FF]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Agents
          </button>
          <button
            onClick={() => setSubTab('alerts')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              subTab === 'alerts'
                ? 'bg-[#3395FF] text-white shadow-md shadow-[#3395FF]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Price Alerts</span>
            {unreadNotifCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-amber-500 text-black">
                {unreadNotifCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setSubTab('audit')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              subTab === 'audit'
                ? 'bg-[#3395FF] text-white shadow-md shadow-[#3395FF]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Audit Trail
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: OVERVIEW ANALYTICS */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metric Blocks */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#111111] p-5 rounded-2xl border border-[#222222] space-y-1">
              <div className="text-[11px] uppercase font-semibold text-slate-400 tracking-wider">
                Total Revenue
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                ₹{((metrics?.totalRevenue || 2480000) / 100000).toFixed(1)}L
              </div>
              <div className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+18.4% this month</span>
              </div>
            </div>

            <div className="bg-[#111111] p-5 rounded-2xl border border-[#3395FF]/30 space-y-1 bg-gradient-to-b from-[#3395FF]/10 to-transparent">
              <div className="text-[11px] uppercase font-semibold text-[#3395FF] tracking-wider">
                AI-Assisted Revenue
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                ₹{((metrics?.aiAssistedRevenue || 840000) / 100000).toFixed(1)}L
              </div>
              <div className="text-xs text-[#3395FF] font-mono font-semibold">
                33.8% of Total GMV
              </div>
            </div>

            <div className="bg-[#111111] p-5 rounded-2xl border border-cyan-500/30 space-y-1 bg-gradient-to-b from-cyan-950/20 to-transparent">
              <div className="text-[11px] uppercase font-semibold text-cyan-300 tracking-wider">
                Cross-Sell Revenue
              </div>
              <div className="text-2xl font-extrabold text-cyan-200 font-mono">
                ₹{((metrics?.crossSellRevenue || 140000) / 100000).toFixed(1)}L
              </div>
              <div className="text-xs text-cyan-400 font-mono">
                {metrics?.attachRate || 14.6}% Attach Rate
              </div>
            </div>

            <div className="bg-[#111111] p-5 rounded-2xl border border-[#222222] space-y-1">
              <div className="text-[11px] uppercase font-semibold text-slate-400 tracking-wider">
                Average Order Value
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                ₹{(metrics?.averageOrderValue || 8942).toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-slate-400">
                Conv Rate: <strong className="text-white">{metrics?.conversionRate || 4.82}%</strong>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Revenue Trend Area Chart */}
            <div className="lg:col-span-2 bg-[#111111] p-6 rounded-3xl border border-[#222222] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base text-white">
                    30-Day Revenue Trajectory
                  </h3>
                  <p className="text-xs text-slate-400">
                    Comparing Baseline Revenue vs AI-Assisted GMV Growth
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <div className="flex items-center gap-1 text-slate-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                    <span>Total</span>
                  </div>
                  <div className="flex items-center gap-1 text-[#3395FF]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#3395FF]" />
                    <span>AI-Assisted</span>
                  </div>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics?.revenueByDay || []}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#475569" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#475569" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorAi" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3395FF" stopOpacity={0.6} />
                        <stop offset="95%" stopColor="#3395FF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222222" />
                    <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
                    <YAxis stroke="#64748B" fontSize={11} tickFormatter={(val) => `₹${val / 1000}k`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111111',
                        borderColor: '#222222',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#64748b"
                      fillOpacity={1}
                      fill="url(#colorTotal)"
                      name="Total GMV"
                    />
                    <Area
                      type="monotone"
                      dataKey="aiRevenue"
                      stroke="#3395FF"
                      fillOpacity={1}
                      fill="url(#colorAi)"
                      name="AI Assisted"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Distribution Chart */}
            <div className="bg-[#111111] p-6 rounded-3xl border border-[#222222] space-y-4">
              <div>
                <h3 className="font-bold text-base text-white">
                  Category Revenue Share
                </h3>
                <p className="text-xs text-slate-400">
                  Driven by autonomous agent recommendations
                </p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics?.categoryDistribution || []} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#222222" />
                    <XAxis type="number" stroke="#64748B" fontSize={10} tickFormatter={(v) => `₹${v / 100000}L`} />
                    <YAxis dataKey="name" type="category" stroke="#64748B" fontSize={10} width={100} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111111',
                        borderColor: '#222222',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                      formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Revenue']}
                    />
                    <Bar dataKey="revenue" fill="#3395FF" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: ASK AURA (GROWTH AGENT INTELLIGENCE) */}
      {subTab === 'insights' && (
        <div className="space-y-6">
          {/* Ask AURA Chat Card */}
          <div className="bg-[#111111] rounded-3xl p-6 sm:p-8 border border-[#3395FF]/30 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#3395FF]" />
              <h3 className="text-lg font-bold text-white">
                Ask AURA Growth Agent
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ask direct revenue optimization questions. AURA analyzes 500+ commerce events and 30 days of transactions to diagnose drop-offs and prescribe bounded growth actions.
            </p>

            {/* Prompt Suggestions */}
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                'How can I increase laptop revenue and AOV?',
                'Why did conversion decrease on high-tier SKUs?',
                'Which accessories have the highest attach potential?',
                'Which customers are most price sensitive?',
              ].map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setGrowthQuery(p);
                    handleAskAura(p);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#161616] hover:bg-[#222222] border border-[#222222] hover:border-[#3395FF]/40 text-xs text-slate-300 hover:text-white transition-all cursor-pointer"
                >
                  "{p}"
                </button>
              ))}
            </div>

            {/* Query Input */}
            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={growthQuery}
                onChange={(e) => setGrowthQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAskAura()}
                placeholder="Ask any merchant question (e.g. 'How to improve accessory attach rate?')..."
                className="flex-1 px-4 py-3 rounded-2xl bg-[#161616] border border-[#222222] focus:border-[#3395FF] focus:outline-none text-xs text-white placeholder-slate-500"
              />
              <button
                onClick={() => handleAskAura()}
                disabled={isAsking}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#3395FF] to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-[#3395FF]/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {isAsking ? (
                  <span>Analyzing Telemetry...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Ask AURA</span>
                  </>
                )}
              </button>
            </div>

            {/* Answer Display */}
            {growthAnswer && (
              <div className="mt-4 p-5 rounded-2xl bg-[#161616] border border-[#3395FF]/40 space-y-2 animate-in fade-in">
                <div className="text-xs font-mono font-bold text-[#3395FF] uppercase tracking-wider flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-cyan-400" />
                  Growth Intelligence Synthesis
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {growthAnswer}
                </p>
              </div>
            )}
          </div>

          {/* Active Growth Insights List */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
              Diagnostic Growth Opportunities
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {insights.map((ins) => (
                <div
                  key={ins.id}
                  className="bg-[#111111] rounded-2xl p-5 border border-[#222222] space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-[#161616] text-[#3395FF] text-[10px] font-mono font-bold border border-[#3395FF]/30">
                        {ins.category}
                      </span>
                      <span className="text-xs font-mono text-emerald-400 font-bold">
                        {ins.potentialRevenueMonthly}
                      </span>
                    </div>

                    <h5 className="text-sm font-bold text-white">{ins.title}</h5>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      {ins.observation}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#222222] space-y-1 text-xs">
                    <div className="text-[11px] text-[#3395FF] font-medium">
                      ✓ Action: {ins.recommendedAction}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Current: {ins.currentMetric} • Target: {ins.targetMetric}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CAMPAIGN ORCHESTRATOR */}
      {subTab === 'campaigns' && (
        <div className="space-y-6">
          {/* Campaign Generator */}
          <div className="bg-[#111111] rounded-3xl p-6 sm:p-8 border border-[#222222] space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#3395FF]" />
                  Autonomous Campaign Generator
                </h3>
                <p className="text-xs text-slate-300">
                  AI generates bounded marketing initiatives. Every campaign is bounded by maximum budget (capped at ₹50k) and requires explicit 1-click merchant Approval.
                </p>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={campaignPrompt}
                onChange={(e) => setCampaignPrompt(e.target.value)}
                placeholder="Enter merchant objective (e.g. 'Increase laptop revenue', 'Accelerate audio upsells')..."
                className="flex-1 px-4 py-3 rounded-2xl bg-[#161616] border border-[#222222] focus:border-[#3395FF] focus:outline-none text-xs text-white placeholder-slate-500"
              />
              <button
                onClick={handleGenerateCampaign}
                disabled={isGeneratingCampaign}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#3395FF] to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-[#3395FF]/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {isGeneratingCampaign ? (
                  <span>Generating Campaign...</span>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Generate Campaign</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Campaigns Table / Cards */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
              Active & Draft Campaigns ({campaigns.length})
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaigns.map((camp) => (
                <div
                  key={camp.id}
                  className={`bg-[#111111] rounded-2xl p-5 border space-y-4 ${
                    camp.status === 'ACTIVE'
                      ? 'border-emerald-500/40'
                      : 'border-amber-500/40 bg-[#141414]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                            camp.status === 'ACTIVE'
                              ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-800'
                              : 'bg-amber-950/70 text-amber-400 border border-amber-800'
                          }`}
                        >
                          {camp.status}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">{camp.id}</span>
                      </div>
                      <h5 className="text-base font-bold text-white mt-1">{camp.name}</h5>
                    </div>

                    <div className="text-right font-mono">
                      <div className="text-[10px] uppercase text-slate-400">Budget Limit</div>
                      <div className="text-sm font-bold text-white">
                        ₹{camp.budgetLimit.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-300">
                    <div>
                      <span className="text-slate-500 font-semibold">Objective: </span>
                      {camp.objective}
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold">Strategy: </span>
                      {camp.strategy}
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold">Outcome: </span>
                      <strong className="text-emerald-400">{camp.expectedOutcome}</strong>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#222222] flex items-center justify-between">
                    <div className="text-xs text-slate-400">
                      Max Incentive Cap:{' '}
                      <strong className="font-mono text-white">
                        ₹{camp.maxIncentive.toLocaleString('en-IN')}
                      </strong>
                    </div>

                    {camp.status === 'DRAFT' ? (
                      <button
                        onClick={() => handleApproveCampaign(camp.id)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>APPROVE CAMPAIGN</span>
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Active & Safeguarded
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: AGENT CONTROL CENTER */}
      {subTab === 'agents' && (
        <div className="bg-[#111111] rounded-3xl p-6 sm:p-8 border border-[#222222] space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#3395FF]" />
              Agent Control Center
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Live operational health, latency metrics, and success rates across all 11 autonomous agents.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-[#222222] font-mono">
                <tr>
                  <th className="pb-3 font-semibold">Agent Name</th>
                  <th className="pb-3 font-semibold">Operational Status</th>
                  <th className="pb-3 font-semibold">Total Runs</th>
                  <th className="pb-3 font-semibold">Success Rate</th>
                  <th className="pb-3 font-semibold">Avg Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222222] text-slate-200 font-mono">
                {metrics?.agentMetrics?.map((agent, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 font-sans font-bold text-white flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      {agent.agentName}
                    </td>
                    <td className="py-3.5">
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] font-bold border border-emerald-800">
                        {agent.status}
                      </span>
                    </td>
                    <td className="py-3.5 font-bold">{agent.runs.toLocaleString()}</td>
                    <td className="py-3.5 text-emerald-400 font-bold">{agent.successRate}%</td>
                    <td className="py-3.5 text-slate-400">{agent.avgLatencyMs} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: SEARCHABLE AUDIT TRAIL */}
      {subTab === 'audit' && (
        <div className="bg-[#111111] rounded-3xl p-6 sm:p-8 border border-[#222222] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                Immutable Audit Trail
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Every AI reasoning step, policy check, money authorization, and Razorpay signature is cryptographically audited.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-1 bg-[#161616] p-1 rounded-xl border border-[#222222]">
              {['All', 'AI Actions', 'Money Actions', 'Payments', 'Campaigns', 'Failures'].map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    setAuditFilter(f);
                    fetchAuditLogs(f);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    auditFilter === f
                      ? 'bg-[#3395FF] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder="Search audit records by actor, action, agent, or reason..."
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#161616] border border-[#222222] focus:border-[#3395FF] focus:outline-none text-xs text-white placeholder-slate-500"
            />
          </div>

          {/* Records List */}
          <div className="space-y-3">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-4 rounded-2xl bg-[#161616] border border-[#222222] hover:border-white/20 transition-all space-y-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#222222] text-[#3395FF] font-mono text-[10px] font-bold border border-[#3395FF]/30">
                      {log.agent || 'System'}
                    </span>
                    <strong className="text-white font-mono">{log.action}</strong>
                  </div>

                  <div className="flex items-center gap-3 font-mono text-xs">
                    {log.amount !== undefined && log.amount > 0 && (
                      <span className="font-bold text-[#3395FF]">
                        ₹{log.amount.toLocaleString('en-IN')}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        log.status === 'SUCCESS'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : log.status === 'FAILED'
                          ? 'bg-red-950 text-red-400 border border-red-800'
                          : 'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {log.reason}
                </p>

                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1 border-t border-[#222222]">
                  <span>Actor: {log.actor}</span>
                  <span>Entity: {log.entityType} ({log.entityId})</span>
                  <span>Auth Gated: {log.authorizationRequired ? 'YES' : 'NO'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 6: PRICE ALERTS & NOTIFICATIONS */}
      {subTab === 'alerts' && (
        <div className="space-y-6">
          {/* Top Banner Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#111111] p-5 rounded-2xl border border-[#222222] space-y-1">
              <div className="text-[11px] uppercase font-semibold text-slate-400 tracking-wider flex items-center justify-between">
                <span>Drop Signals</span>
                <TrendingDown className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                {notifications.length}
              </div>
              <div className="text-xs text-slate-400">
                <strong className="text-amber-400">{unreadNotifCount} unread</strong> alerts
              </div>
            </div>

            <div className="bg-[#111111] p-5 rounded-2xl border border-[#222222] space-y-1">
              <div className="text-[11px] uppercase font-semibold text-slate-400 tracking-wider flex items-center justify-between">
                <span>Active Radars</span>
                <Bell className="w-4 h-4 text-[#3395FF]" />
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                {priceAlerts.length}
              </div>
              <div className="text-xs text-emerald-400 font-medium">
                Customer threshold subscriptions
              </div>
            </div>

            <div className="bg-[#111111] p-5 rounded-2xl border border-[#222222] space-y-1">
              <div className="text-[11px] uppercase font-semibold text-slate-400 tracking-wider flex items-center justify-between">
                <span>Recapturable GMV</span>
                <DollarSign className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                ₹{(
                  priceAlerts.reduce((acc, a) => acc + (a.thresholdPrice || 0), 0) / 100000
                ).toFixed(2)}L
              </div>
              <div className="text-xs text-emerald-400 font-medium">
                High-intent conversion pool
              </div>
            </div>

            <div className="bg-[#111111] p-5 rounded-2xl border border-[#222222] space-y-1">
              <div className="text-[11px] uppercase font-semibold text-slate-400 tracking-wider flex items-center justify-between">
                <span>Autonomous Agent</span>
                <Bot className="w-4 h-4 text-[#3395FF]" />
              </div>
              <div className="text-sm font-bold text-emerald-400 font-mono flex items-center gap-1.5 pt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Price Radar Active
              </div>
              <div className="text-[11px] text-slate-400">
                Deterministic + Gemini 3.7
              </div>
            </div>
          </div>

          {/* Autonomous Market Scanner Box */}
          <div className="bg-[#111111] p-6 rounded-3xl border border-[#3395FF]/40 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#161616] text-[#3395FF] border border-[#3395FF]/30 text-xs font-mono font-bold">
                    AI AGENT DEMO & VERIFICATION
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">
                  Autonomous Price Drop Simulation & Merchant Alert Dispatcher
                </h3>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  Trigger an automated price scan on catalog inventory. When the AI detects a market drop below active buyer thresholds, it generates an intelligent notification with actionable recovery tactics.
                </p>
              </div>

              <button
                onClick={() => handleSimulateMerchantScan('prod_laptop_01')}
                disabled={isSimulatingScan}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#3395FF] to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#3395FF]/20 disabled:opacity-50 transition-all shrink-0 cursor-pointer"
              >
                {isSimulatingScan ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Agent Evaluating Drop...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Simulate AI Price Drop on Laptop</span>
                  </>
                )}
              </button>
            </div>

            {scanMessage && (
              <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{scanMessage}</span>
              </div>
            )}
          </div>

          {/* Notifications Feed */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  AI Price Drop Notifications for Merchant
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {notifications.length} Total Events
              </span>
            </div>

            {notifications.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#111111] border border-[#222222] text-center text-slate-400 text-xs">
                No price drop notifications triggered yet. Set a Price Alert on any product in the Ranked Catalog or click the simulation button above.
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-5 rounded-2xl border transition-all space-y-3 ${
                      notif.status === 'UNREAD'
                        ? 'bg-[#141414] border-amber-500/50 shadow-lg shadow-amber-500/5 ring-1 ring-amber-500/20'
                        : notif.status === 'ACTIONED'
                        ? 'bg-[#111111] border-emerald-800/40'
                        : 'bg-[#0e0e0e] border-[#222222] opacity-70'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <img
                          src={notif.productImageUrl}
                          alt={notif.productName}
                          className="w-12 h-12 object-cover rounded-xl border border-[#262626] shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-white">
                              {notif.productName}
                            </h4>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                                notif.status === 'UNREAD'
                                  ? 'bg-amber-950 text-amber-300 border border-amber-600/40'
                                  : notif.status === 'ACTIONED'
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-600/40'
                                  : 'bg-[#222222] text-slate-400'
                              }`}
                            >
                              {notif.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Target Buyer: <strong className="text-slate-200">{notif.userEmail}</strong>
                          </p>
                        </div>
                      </div>

                      {/* Pricing Comparison */}
                      <div className="flex items-center gap-4 bg-[#161616] px-3.5 py-2 rounded-xl border border-[#222222] self-start font-mono text-xs">
                        <div>
                          <span className="text-[10px] text-slate-500 block uppercase">Original</span>
                          <span className="text-slate-400 line-through">
                            ₹{notif.originalPrice.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="text-slate-600">→</div>
                        <div>
                          <span className="text-[10px] text-slate-500 block uppercase">Detected Drop</span>
                          <span className="text-emerald-400 font-extrabold">
                            ₹{notif.detectedPrice.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold text-[10px] border border-emerald-800">
                          -{notif.dropPercentage}%
                        </span>
                      </div>
                    </div>

                    {/* AI Insight Box */}
                    <div className="p-3 rounded-xl bg-[#161616] border border-[#262626] space-y-1.5 text-xs text-slate-300">
                      <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-[11px]">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI Market Intelligence Insight:</span>
                      </div>
                      <p className="leading-relaxed text-[11px] text-slate-200">
                        {notif.aiInsight}
                      </p>
                      <div className="pt-1 border-t border-[#222222] flex items-center gap-1.5 text-[11px]">
                        <span className="text-slate-400 font-medium">Recommended Merchant Action:</span>
                        <span className="text-emerald-300 font-semibold">{notif.recommendedAction}</span>
                      </div>
                    </div>

                    {/* Actions Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[10px] text-slate-500 font-mono">
                        Triggered {new Date(notif.createdAt).toLocaleTimeString()} · Customer Target: ₹{notif.thresholdPrice.toLocaleString('en-IN')}
                      </span>

                      <div className="flex items-center gap-2">
                        {notif.status !== 'ACTIONED' && (
                          <button
                            onClick={() => handleUpdateNotificationStatus(notif.id, 'ACTIONED')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Mark Actioned & Match</span>
                          </button>
                        )}
                        {notif.status !== 'DISMISSED' && (
                          <button
                            onClick={() => handleUpdateNotificationStatus(notif.id, 'DISMISSED')}
                            className="px-3 py-1.5 rounded-xl bg-[#1a1a1a] hover:bg-[#262626] text-slate-400 hover:text-white text-xs border border-[#2a2a2a] transition-all cursor-pointer"
                          >
                            Dismiss
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Registered Customer Price Alerts Table */}
          <div className="bg-[#111111] p-6 rounded-3xl border border-[#222222] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Customer Price Radar Registrations (High-Intent Demand Pipeline)
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                {priceAlerts.length} Registered Radars
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#222222] text-slate-400 uppercase text-[10px]">
                    <th className="pb-3 font-semibold">Product</th>
                    <th className="pb-3 font-semibold">Current Price</th>
                    <th className="pb-3 font-semibold">Buyer Target</th>
                    <th className="pb-3 font-semibold">Customer Channel</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold text-right">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e1e1e] text-slate-300">
                  {priceAlerts.map((alert) => (
                    <tr key={alert.id} className="hover:bg-[#161616] transition-colors">
                      <td className="py-3 font-sans font-medium text-white flex items-center gap-2">
                        <img
                          src={alert.productImageUrl}
                          alt={alert.productName}
                          className="w-7 h-7 object-cover rounded-lg border border-[#262626]"
                          referrerPolicy="no-referrer"
                        />
                        <span className="truncate max-w-xs">{alert.productName}</span>
                      </td>
                      <td className="py-3 text-slate-400">
                        ₹{alert.currentPrice.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 text-amber-400 font-bold">
                        ₹{alert.thresholdPrice.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 text-slate-400 font-sans">
                        {alert.userEmail}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            alert.status === 'TRIGGERED'
                              ? 'bg-amber-950 text-amber-400 border border-amber-800'
                              : 'bg-blue-950 text-blue-400 border border-blue-800'
                          }`}
                        >
                          {alert.status}
                        </span>
                      </td>
                      <td className="py-3 text-right text-slate-500">
                        {new Date(alert.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
