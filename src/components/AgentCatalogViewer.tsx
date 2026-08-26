import React, { useState, useEffect } from 'react';
import {
  FileCode,
  Copy,
  Check,
  Download,
  ExternalLink,
  Bot,
  Layers,
  Sparkles,
  Search,
} from 'lucide-react';

export const AgentCatalogViewer: React.FC = () => {
  const [catalogJson, setCatalogJson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'formatted' | 'raw'>('formatted');

  useEffect(() => {
    fetch('/api/catalog/agent')
      .then(async (res) => {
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
      })
      .then((data) => {
        if (data) setCatalogJson(data);
        setLoading(false);
      })
      .catch((err) => {
        console.warn('Failed to load agent catalog:', err);
        setLoading(false);
      });
  }, []);

  const handleCopy = () => {
    if (catalogJson) {
      navigator.clipboard.writeText(JSON.stringify(catalogJson, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const filteredProducts = catalogJson?.products?.filter((p: any) => {
    if (!searchTerm) return true;
    const s = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(s) ||
      p.categories?.some((c: string) => c.toLowerCase().includes(s)) ||
      p.useCases?.some((u: string) => u.toLowerCase().includes(s))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="bg-[#111111] rounded-3xl p-6 sm:p-8 border border-[#222222] shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#161616] text-emerald-400 border border-emerald-500/40 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5" />
              Machine-Readable Endpoint
            </span>
            <span className="text-xs text-slate-400 font-mono">
              GET /api/catalog/agent
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Agent-Readable Merchant Catalog
          </h2>

          <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
            Autonomous AI buyers do not scrape HTML. They query this standardized JSON endpoint to understand inventory, pricing, use cases, hardware specifications, and relational upsell/cross-sell graph edges.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="bg-[#161616] p-1 rounded-xl border border-[#222222] flex items-center">
            <button
              onClick={() => setViewMode('formatted')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'formatted'
                  ? 'bg-[#3395FF] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Schema Explorer
            </button>
            <button
              onClick={() => setViewMode('raw')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'raw'
                  ? 'bg-[#3395FF] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Raw JSON
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-xl bg-[#161616] hover:bg-[#222222] border border-[#222222] text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy JSON'}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading machine-readable catalog...</div>
      ) : viewMode === 'raw' ? (
        /* RAW JSON VIEW */
        <div className="bg-[#0a0a0a] rounded-3xl p-6 border border-[#222222] overflow-x-auto shadow-2xl">
          <pre className="text-xs font-mono text-[#3395FF] leading-relaxed">
            {JSON.stringify(catalogJson, null, 2)}
          </pre>
        </div>
      ) : (
        /* FORMATTED SCHEMA EXPLORER */
        <div className="space-y-6">
          {/* Top Merchant Metadata Card */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-[#111111] p-4 rounded-2xl border border-[#222222]">
              <div className="text-[10px] uppercase font-semibold text-slate-400">
                Merchant Identity
              </div>
              <div className="text-sm font-bold text-white mt-1">
                {catalogJson?.merchant?.name}
              </div>
              <div className="text-xs font-mono text-[#3395FF]">
                ID: {catalogJson?.merchant?.id}
              </div>
            </div>

            <div className="bg-[#111111] p-4 rounded-2xl border border-[#222222]">
              <div className="text-[10px] uppercase font-semibold text-slate-400">
                Currency & Settlement
              </div>
              <div className="text-sm font-bold text-white mt-1">
                INR (Indian Rupee - ₹)
              </div>
              <div className="text-xs text-slate-400">
                Razorpay Test Mode
              </div>
            </div>

            <div className="bg-[#111111] p-4 rounded-2xl border border-[#222222]">
              <div className="text-[10px] uppercase font-semibold text-slate-400">
                Autonomous Products
              </div>
              <div className="text-xl font-extrabold text-[#3395FF] mt-0.5 font-mono">
                {catalogJson?.totalProducts || 50} SKUs
              </div>
              <div className="text-xs text-emerald-400">100% In-Stock & Verified</div>
            </div>

            <div className="bg-[#111111] p-4 rounded-2xl border border-[#222222]">
              <div className="text-[10px] uppercase font-semibold text-slate-400">
                Agentic Capabilities
              </div>
              <div className="text-xs font-mono text-slate-300 mt-1 space-y-0.5">
                <div>✓ Autonomous Discovery</div>
                <div>✓ Deterministic Scoring</div>
                <div>✓ Policy Engine Gated</div>
              </div>
            </div>
          </div>

          {/* Search Filter */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder="Search agent catalog by name, category, or use case (e.g. 'AI development', 'laptop')..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#111111] border border-[#222222] focus:border-[#3395FF] focus:outline-none text-xs text-white placeholder-slate-500"
            />
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProducts?.map((p: any) => (
              <div
                key={p.id}
                className="bg-[#111111] rounded-2xl p-5 border border-[#222222] hover:border-white/20 transition-all space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono text-[#3395FF] font-bold uppercase tracking-wider">
                      {p.id}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-0.5">{p.name}</h4>
                  </div>
                  <div className="text-right shrink-0 font-mono font-extrabold text-sm text-[#3395FF]">
                    ₹{p.price.toLocaleString('en-IN')}
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2">{p.description}</p>

                {/* Agent Knowledge: Use Cases */}
                <div className="space-y-1">
                  <div className="text-[10px] uppercase font-semibold text-slate-400">
                    AI Semantic Use Cases:
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {p.useCases?.map((uc: string, idx: number) => (
                      <span
                        key={idx}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#161616] text-slate-300 border border-[#222222]"
                      >
                        {uc}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Relational Graph Links */}
                <div className="pt-2 border-t border-[#222222] flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    Upsell Target:{' '}
                    <strong className="text-violet-300 font-mono">
                      {p.relationships?.upsell?.[0] || 'None'}
                    </strong>
                  </span>
                  <span>
                    Cross-sell:{' '}
                    <strong className="text-[#3395FF] font-mono">
                      {p.relationships?.crossSell?.[0] || 'None'}
                    </strong>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
