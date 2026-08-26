import React, { useState, useEffect, useRef } from 'react';
import {
  Navbar,
} from './components/Navbar';
import {
  HeroSection,
} from './components/HeroSection';
import {
  AgentActivityTimeline,
} from './components/AgentActivityTimeline';
import {
  ProductCard,
} from './components/ProductCard';
import {
  UpsellCard,
  CrossSellCard,
} from './components/UpsellCrossSellCard';
import {
  CheckoutModal,
} from './components/CheckoutModal';
import {
  PaymentResultModal,
} from './components/PaymentResultModal';
import {
  AgentCatalogViewer,
} from './components/AgentCatalogViewer';
import {
  MerchantDashboard,
} from './components/MerchantDashboard';
import {
  LiveDemoTourModal,
} from './components/LiveDemoTourModal';
import {
  VoiceWaveformVisualizer,
} from './components/VoiceWaveformVisualizer';
import {
  TTSFeedbackToast,
} from './components/TTSFeedbackToast';
import { ttsService } from './utils/tts';

import {
  Product,
  ScoredProduct,
  UpsellOpportunity,
  CrossSellOpportunity,
  ConversionSignals,
  OfferDecision,
  AgentActivityStep,
  CartItem,
} from './types';

import {
  Bot,
  Sparkles,
  Search,
  Mic,
  MicOff,
  ShoppingBag,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'shop' | 'catalog' | 'merchant'>('home');
  const [searchQuery, setSearchQuery] = useState('I need the best laptop for AI development under ₹80,000');
  const [isProcessing, setIsProcessing] = useState(false);
  // Voice & TTS State
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [ttsState, setTtsState] = useState<{
    isSpeaking: boolean;
    text: string | null;
    isEnabled: boolean;
  }>({
    isSpeaking: false,
    text: null,
    isEnabled: ttsService.getIsEnabled(),
  });
  const recognitionRef = useRef<any>(null);

  // Subscribe to TTS state changes
  useEffect(() => {
    const unsub = ttsService.subscribe((state) => {
      setTtsState(state);
    });
    return unsub;
  }, []);

  // Multi-Agent State
  const [steps, setSteps] = useState<AgentActivityStep[]>([]);
  const [rankedProducts, setRankedProducts] = useState<ScoredProduct[]>([]);
  const [upsell, setUpsell] = useState<UpsellOpportunity | null>(null);
  const [crossSells, setCrossSells] = useState<CrossSellOpportunity[]>([]);
  const [conversionSignals, setConversionSignals] = useState<ConversionSignals | null>(null);
  const [offerDecision, setOfferDecision] = useState<OfferDecision | null>(null);

  // Cart & Checkout State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isLiveDemoOpen, setIsLiveDemoOpen] = useState(false);

  // Payment result modal state
  const [paymentResult, setPaymentResult] = useState<{
    show: boolean;
    status: 'SUCCESS' | 'FAILED';
    data?: any;
  }>({ show: false, status: 'SUCCESS' });

  // Initial load: execute primary scenario to have rich state ready
  useEffect(() => {
    runOrchestrator('I need the best laptop for AI development under ₹80,000');
  }, []);

  const runOrchestrator = async (queryToRun: string) => {
    if (!queryToRun.trim()) return;
    setIsProcessing(true);
    setSearchQuery(queryToRun);

    try {
      const res = await fetch('/api/agents/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryToRun, actorId: 'Customer #8812' }),
      });

      let data: any = null;
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await res.json();
      } else {
        const text = await res.text();
        try {
          data = JSON.parse(text);
        } catch {
          // If HTML or non-JSON was returned (e.g. during server startup), log warning without throwing
          console.warn('Orchestrator returned non-JSON response during boot:', text.slice(0, 80));
        }
      }

      setIsProcessing(false);

      if (data && !data.error) {
        setSteps(data.steps || []);
        setRankedProducts(data.recommendations || []);
        setUpsell(data.upsell || null);
        setCrossSells(data.crossSells || []);
        setConversionSignals(data.signals || null);
        setOfferDecision(data.offer || null);
      }
    } catch (err) {
      console.warn('Failed to run orchestrator:', err);
      setIsProcessing(false);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      handleStopListening();
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    setIsListening(true);
    setInterimTranscript('');

    if (!SpeechRecognition) {
      // Simulate live voice recognition demo if browser SpeechRecognition is absent
      const demoSample = 'I need the best laptop for AI development under ₹80,000';
      let charIdx = 0;
      const interval = setInterval(() => {
        charIdx += 4;
        setInterimTranscript(demoSample.slice(0, charIdx));
        if (charIdx >= demoSample.length) {
          clearInterval(interval);
          setTimeout(() => {
            setIsListening(false);
            setSearchQuery(demoSample);
            runOrchestrator(demoSample);
            // TTS voice confirmation
            const confirmation = ttsService.generateSearchConfirmation(demoSample);
            ttsService.speak(confirmation);
          }, 800);
        }
      }, 120);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognitionRef.current = recognition;

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        if (currentTranscript.trim()) {
          setInterimTranscript(currentTranscript);
          setSearchQuery(currentTranscript);
        }
      };

      recognition.onerror = () => {
        // Keep listening state active so user can stop or fallback smoothly
      };

      recognition.onend = () => {
        // Recognition completed
      };

      recognition.start();
    } catch {
      // Fallback
    }
  };

  const handleStopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    setIsListening(false);
    const finalQuery = (interimTranscript || searchQuery || '').trim();
    if (finalQuery) {
      setSearchQuery(finalQuery);
      runOrchestrator(finalQuery);
      // Trigger TTS voice confirmation acknowledging what AURA is searching for
      const confirmation = ttsService.generateSearchConfirmation(finalQuery);
      ttsService.speak(confirmation);
    }
  };

  const handleCancelListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript('');
    ttsService.stop();
  };

  const handleAddToCart = (product: Product, isUpsell = false, isCrossSell = false) => {
    const existing = cart.find((item) => item.product.id === product.id);
    if (existing) {
      setCart(
        cart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { product, quantity: 1, isUpsell, isCrossSell }]);
    }
  };

  const handleUpgrade = (suggested: Product) => {
    // Replace current laptop with upgraded model in cart
    const filtered = cart.filter((item) => item.product.category !== 'laptops');
    setCart([...filtered, { product: suggested, quantity: 1, isUpsell: true }]);
    setIsCartOpen(true);
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  const handlePaymentSuccess = (data: any) => {
    setIsCheckoutOpen(false);
    setCart([]);
    setPaymentResult({
      show: true,
      status: 'SUCCESS',
      data,
    });
  };

  const handlePaymentFailure = (data: any) => {
    setIsCheckoutOpen(false);
    // Cart is safely preserved!
    setPaymentResult({
      show: true,
      status: 'FAILED',
      data,
    });
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-100 flex flex-col justify-between selection:bg-[#3395FF] selection:text-white">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cart={cart}
        setIsCartOpen={setIsCartOpen}
        onRunLiveDemo={() => setIsLiveDemoOpen(true)}
      />

      {/* Main App Content Viewport */}
      <main className="flex-1">
        {/* VIEW 1: HOME OVERVIEW */}
        {activeTab === 'home' && (
          <HeroSection
            onStartShopping={(prompt) => {
              setActiveTab('shop');
              if (prompt) runOrchestrator(prompt);
            }}
            onOpenMerchant={() => setActiveTab('merchant')}
            onRunLiveDemo={() => setIsLiveDemoOpen(true)}
            onStartVoiceShopping={() => {
              setActiveTab('shop');
              setTimeout(() => {
                handleVoiceInput();
              }, 120);
            }}
          />
        )}

        {/* VIEW 2: AI BUYER INTERFACE */}
        {activeTab === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            {/* Natural Language Buyer Search Box */}
            <div className="bg-[#111111] rounded-3xl p-6 sm:p-8 border border-[#222222] shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-[#3395FF]" />
                  <h2 className="text-lg font-bold text-white tracking-tight">
                    Natural Language AI Buyer
                  </h2>
                </div>
                <div className="text-xs text-slate-400 font-mono flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Autonomous Multi-Agent Engine</span>
                  </div>
                  <button
                    onClick={() => ttsService.toggleEnabled()}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-sans font-medium transition-all cursor-pointer ${
                      ttsState.isEnabled
                        ? 'bg-[#161616] text-[#3395FF] border-[#3395FF]/30 hover:bg-[#1c1c1c]'
                        : 'bg-red-950/40 text-red-400 border-red-900/40 hover:bg-red-900/40'
                    }`}
                    title={ttsState.isEnabled ? 'TTS Voice Feedback is ON (Click to mute)' : 'TTS Voice Feedback is OFF (Click to unmute)'}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${ttsState.isSpeaking ? 'bg-[#3395FF] animate-ping' : ttsState.isEnabled ? 'bg-[#3395FF]' : 'bg-red-400'}`} />
                    <span>TTS Feedback: {ttsState.isEnabled ? (ttsState.isSpeaking ? 'Speaking...' : 'ON') : 'Muted'}</span>
                  </button>
                </div>
              </div>

              {/* Real-time Voice Waveform Visualizer */}
              {isListening && (
                <VoiceWaveformVisualizer
                  isListening={isListening}
                  onStop={handleStopListening}
                  onCancel={handleCancelListening}
                  interimTranscript={interimTranscript}
                />
              )}

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-4 top-4" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && runOrchestrator(searchQuery)}
                    placeholder="Tell AURA what you need (e.g. 'I need the best laptop for AI development under ₹80,000')..."
                    className={`w-full pl-11 pr-14 py-3.5 rounded-2xl bg-[#161616] border transition-all text-xs sm:text-sm text-white placeholder-slate-500 ${
                      isListening
                        ? 'border-[#3395FF] ring-2 ring-[#3395FF]/20'
                        : 'border-[#222222] focus:border-[#3395FF] focus:outline-none'
                    }`}
                  />
                  <button
                    onClick={handleVoiceInput}
                    className={`absolute right-2.5 top-2.5 px-2.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                      isListening
                        ? 'bg-red-950/80 text-red-400 border border-red-800/80 animate-pulse shadow-md shadow-red-900/30'
                        : 'bg-[#222222] hover:bg-[#2c2c2c] text-slate-300 hover:text-white border border-[#2e2e2e]'
                    }`}
                    title={isListening ? 'Stop voice recording' : 'Speak to AURA (Speech-to-text)'}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-3.5 h-3.5 text-red-400" />
                        <span className="text-[11px] font-bold text-red-300 font-mono hidden sm:inline">
                          Listening...
                        </span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5 text-[#3395FF]" />
                        <span className="text-[11px] font-medium text-slate-300 hidden sm:inline">
                          Voice
                        </span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  onClick={() => runOrchestrator(searchQuery)}
                  disabled={isProcessing}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#3395FF] via-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-[#3395FF]/25 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isProcessing ? 'Reasoning...' : 'Search'}</span>
                </button>
              </div>

              {/* Preset Intent Prompts */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">
                  Sample Prompts:
                </span>
                {[
                  'I need the best laptop for AI development under ₹80,000',
                  'Find a phone under ₹40,000 for photography',
                  'Build me a gaming setup under ₹1 lakh',
                  'Best budget developer laptop',
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => runOrchestrator(prompt)}
                    className="px-3 py-1 rounded-xl bg-[#161616] hover:bg-[#222222] border border-[#222222] hover:border-[#3395FF]/40 text-xs text-slate-300 hover:text-white transition-all cursor-pointer"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>

            {/* Real-time Multi-Agent Activity Pipeline */}
            <AgentActivityTimeline steps={steps} isProcessing={isProcessing} />

            {/* Real-time Conversion & Offer Analysis Banner */}
            {conversionSignals && offerDecision && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Conversion Intelligence */}
                <div className="bg-[#111111] rounded-2xl p-5 border border-[#222222] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
                      Purchase Intent Analytics
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-800">
                      {conversionSignals.intentLevel} INTENT
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-[#161616] p-2.5 rounded-xl border border-[#222222]">
                      <div className="text-[10px] text-slate-400 uppercase">Purchase Intent</div>
                      <div className="text-lg font-bold text-white font-mono">
                        {conversionSignals.purchaseIntent}%
                      </div>
                    </div>
                    <div className="bg-[#161616] p-2.5 rounded-xl border border-[#222222]">
                      <div className="text-[10px] text-slate-400 uppercase">Price Sensitivity</div>
                      <div className="text-lg font-bold text-[#3395FF] font-mono">
                        {conversionSignals.priceSensitivity}%
                      </div>
                    </div>
                    <div className="bg-[#161616] p-2.5 rounded-xl border border-[#222222]">
                      <div className="text-[10px] text-slate-400 uppercase">Abandon Risk</div>
                      <div className="text-lg font-bold text-amber-300 font-mono">
                        {conversionSignals.abandonmentRisk}%
                      </div>
                    </div>
                  </div>
                </div>

                {/* Offer Agent Margin Protection */}
                <div className="bg-[#111111] rounded-2xl p-5 border border-[#3395FF]/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#3395FF] uppercase tracking-wider">
                      Offer & Margin Strategy
                    </span>
                    <span className="text-xs font-mono text-emerald-400 font-bold">
                      {offerDecision.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    <strong className="text-white">Reason: </strong>
                    {offerDecision.decisionReason}
                  </p>
                  <p className="text-[11px] text-[#3395FF]">
                    <strong className="text-blue-300">Merchant Growth Strategy: </strong>
                    {offerDecision.growthStrategy}
                  </p>
                </div>
              </div>
            )}

            {/* Bounded Upsell Opportunity (if applicable) */}
            {upsell && <UpsellCard upsell={upsell} onUpgrade={handleUpgrade} />}

            {/* Contextual Cross-Sell Opportunity (e.g. 1TB SSD for AI dev) */}
            {crossSells.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#3395FF]" />
                  <span>High-Utility Accessory Cross-Sell</span>
                </div>
                {crossSells.map((cs) => (
                  <CrossSellCard
                    key={cs.product.id}
                    crossSell={cs}
                    onAddAccessory={(p) => handleAddToCart(p, false, true)}
                    isInCart={cart.some((i) => i.product.id === cs.product.id)}
                  />
                ))}
              </div>
            )}

            {/* Ranked Products Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    Ranked Catalog Recommendations
                  </h3>
                  <p className="text-xs text-slate-400">
                    Filtered for stock and scored via 6-factor deterministic weighting
                  </p>
                </div>
                <span className="text-xs font-mono text-[#3395FF]">
                  {rankedProducts.length} Verified SKUs
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rankedProducts.map((sp, idx) => (
                  <ProductCard
                    key={sp.product.id}
                    scoredProduct={sp}
                    onAddToCart={(p) => handleAddToCart(p)}
                    isPrimary={idx === 0}
                    onOpenMerchantDashboard={() => setActiveTab('merchant')}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: AGENT-READABLE CATALOG VIEWER */}
        {activeTab === 'catalog' && <AgentCatalogViewer />}

        {/* VIEW 4: MERCHANT GROWTH & INTELLIGENCE DASHBOARD */}
        {activeTab === 'merchant' && <MerchantDashboard />}
      </main>

      {/* Cart Drawer / Slide-Over */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/80 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-[#0e0e0e] border-l border-[#222222] h-full p-6 flex flex-col justify-between shadow-2xl space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-[#222222]">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#3395FF]" />
                  <h3 className="text-base font-bold text-white">Your Basket</h3>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#161616] text-[#3395FF] border border-[#3395FF]/30">
                    {cart.reduce((s, i) => s + i.quantity, 0)} items
                  </span>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Items List */}
              {cart.length === 0 ? (
                <div className="py-12 text-center text-slate-500 space-y-2">
                  <ShoppingBag className="w-10 h-10 mx-auto opacity-30" />
                  <p className="text-sm">Your basket is currently empty.</p>
                </div>
              ) : (
                <div className="space-y-3 overflow-y-auto max-h-[50vh]">
                  {cart.map((item) => (
                    <div
                      key={item.product.id}
                      className="p-3.5 rounded-2xl bg-[#161616] border border-[#222222] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="w-12 h-12 rounded-xl object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <h5 className="text-xs font-bold text-white line-clamp-1">
                            {item.product.name}
                          </h5>
                          <div className="text-xs font-mono text-[#3395FF] font-bold mt-0.5">
                            ₹{item.product.price.toLocaleString('en-IN')}
                          </div>
                          {item.isCrossSell && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#1f1f1f] text-[#3395FF] border border-[#3395FF]/30">
                              AI Add-on
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveFromCart(item.product.id)}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div className="pt-4 border-t border-[#222222] space-y-4">
                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-[#222222]">
                    <span>Estimated Total</span>
                    <span className="font-mono text-[#3395FF]">
                      ₹{cartSubtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#3395FF] via-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-[#3395FF]/25 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Proceed to Bounded Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal with Razorpay Test Mode & Policy Checks */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        offer={offerDecision || undefined}
        onPaymentSuccess={handlePaymentSuccess}
        onPaymentFailure={handlePaymentFailure}
      />

      {/* Payment Result Modal (Success / Graceful Failure) */}
      {paymentResult.show && (
        <PaymentResultModal
          status={paymentResult.status}
          data={paymentResult.data}
          onClose={() => setPaymentResult({ ...paymentResult, show: false })}
          onRetry={() => {
            setPaymentResult({ ...paymentResult, show: false });
            setIsCheckoutOpen(true);
          }}
          onOpenAudit={() => {
            setPaymentResult({ ...paymentResult, show: false });
            setActiveTab('merchant');
          }}
          onOpenMerchant={() => {
            setPaymentResult({ ...paymentResult, show: false });
            setActiveTab('merchant');
          }}
        />
      )}

      {/* Live Judge Demo Walkthrough Tour Modal */}
      <LiveDemoTourModal
        isOpen={isLiveDemoOpen}
        onClose={() => setIsLiveDemoOpen(false)}
        onRunScenario={(prompt) => {
          setActiveTab('shop');
          runOrchestrator(prompt);
        }}
        onOpenMerchant={() => setActiveTab('merchant')}
        onOpenAudit={() => setActiveTab('merchant')}
      />

      {/* Text-to-Speech (TTS) Voice Confirmation Floating Toast */}
      <TTSFeedbackToast
        lastSpokenText={ttsState.text}
        isSpeaking={ttsState.isSpeaking}
        onDismiss={() => ttsService.stop()}
        onReplay={(text) => ttsService.speak(text)}
      />

      {/* Bottom Footer */}
      <footer className="mt-16 border-t border-[#222222] bg-[#0a0a0a] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">AURA</span>
            <span>• Autonomous Revenue & Agentic Commerce Engine</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px] text-slate-500">
            <span>Production Test Rail Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
