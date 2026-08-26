import { GoogleGenAI } from '@google/genai';
import { AIProvider } from './types';
import { CommerceIntent, Campaign } from '../../src/types';

class DemoProvider implements AIProvider {
  async extractIntent(query: string): Promise<CommerceIntent> {
    const lower = query.toLowerCase();
    let category = 'laptops';
    if (lower.includes('phone') || lower.includes('mobile')) category = 'smartphones';
    else if (lower.includes('headphone') || lower.includes('earbud') || lower.includes('audio')) category = 'audio';
    else if (lower.includes('camera') || lower.includes('vlog')) category = 'cameras';
    else if (lower.includes('ssd') || lower.includes('mouse') || lower.includes('keyboard') || lower.includes('accessory')) category = 'accessories';
    else if (lower.includes('game') || lower.includes('gaming') || lower.includes('console')) category = 'gaming';

    let budget = 80000;
    const numMatch = lower.match(/(?:under|below|budget|max|upto|up to|₹|rs\.?)\s*([0-9]+(?:,[0-9]+)*(?:\s*(?:k|lakh|lakhs))?)/i);
    if (numMatch) {
      let rawVal = numMatch[1].replace(/,/g, '').toLowerCase();
      if (rawVal.includes('lakh')) {
        budget = parseFloat(rawVal) * 100000;
      } else if (rawVal.includes('k')) {
        budget = parseFloat(rawVal) * 1000;
      } else {
        budget = parseInt(rawVal, 10);
      }
    }

    const useCases: string[] = [];
    if (lower.includes('ai') || lower.includes('ml') || lower.includes('machine learning') || lower.includes('deep learning')) useCases.push('AI development', 'machine learning');
    if (lower.includes('code') || lower.includes('coding') || lower.includes('software') || lower.includes('developer')) useCases.push('software development', 'coding');
    if (lower.includes('game') || lower.includes('gaming')) useCases.push('gaming');
    if (lower.includes('photo') || lower.includes('video') || lower.includes('creator')) useCases.push('content creation', 'photography');
    if (useCases.length === 0) useCases.push('general productivity');

    const priorities: string[] = [];
    if (lower.includes('ram') || lower.includes('32gb') || lower.includes('64gb')) priorities.push('High RAM');
    if (lower.includes('gpu') || lower.includes('nvidia') || lower.includes('rtx')) priorities.push('Dedicated GPU');
    if (lower.includes('battery') || lower.includes('portable')) priorities.push('Battery Life');
    if (priorities.length === 0) priorities.push('RAM', 'CPU', 'GPU');

    return {
      category,
      budget: budget || 80000,
      currency: 'INR',
      useCases,
      priorities,
      constraints: budget ? [`Under ₹${budget.toLocaleString('en-IN')}`] : [],
      rawQuery: query,
    };
  }

  async generateExplanation(query: string, product: any): Promise<string> {
    if (product.product.id === 'prod_laptop_01') {
      return 'Recommended because it provides the strongest 32GB DDR5 RAM and NVIDIA RTX 4050 GPU combination within your ₹80,000 budget, optimal for running local PyTorch models and fast inference.';
    }
    return `Matches your priority for ${product.product.name} with verified stock and deterministic rating of ${product.product.rating}/5.`;
  }

  async evaluateUpsell(current: any, candidate: any): Promise<string> {
    return `Upgrades you to ${candidate.specifications?.ram || 'higher RAM'} and ${candidate.specifications?.gpu || 'enhanced GPU'} for only ₹${(candidate.price - current.price).toLocaleString('en-IN')} more, maximizing model training throughput.`;
  }

  async evaluateCrossSell(parent: any, accessory: any): Promise<string> {
    if (accessory.id === 'prod_ssd_01') {
      return 'Essential high-speed NVMe external storage for offline AI dataset caches, model weights, and container backups without exhausting laptop internal SSD.';
    }
    return `High-efficiency complementary accessory frequently paired with ${parent.name}.`;
  }

  async evaluateGrowthInsight(query: string, context: any): Promise<string> {
    const lower = query.toLowerCase();
    if (lower.includes('laptop') || lower.includes('increase') || lower.includes('revenue') || lower.includes('aov')) {
      return 'Data indicates 72% of AI laptop buyers do not attach external storage at checkout despite requiring large dataset caching. AURA recommends a contextual TurboDrive 1TB SSD cross-sell immediately following laptop selection. Current attach rate is 8.4% with a target of 15%, representing an incremental monthly revenue opportunity of ₹1.8L.';
    }
    if (lower.includes('drop') || lower.includes('decrease') || lower.includes('loss')) {
      return 'Recent conversion telemetry shows a 3.2% checkout drop on high-tier items caused by checkout hesitation. Introducing bounded free express shipping recovery preserves margin while recapturing an estimated ₹94,000 in monthly GMV.';
    }
    return 'AURA merchant telemetry shows healthy 4.82% overall conversion with AI-assisted basket size averaging +28% higher than standard checkout flows. Maintaining active accessory campaigns is recommended.';
  }

  async generateCampaign(prompt: string, context: any): Promise<Campaign> {
    const id = `camp_${Date.now()}`;
    return {
      id,
      name: `AURA Accelerated: ${prompt.slice(0, 30)}`,
      objective: 'Maximize Average Order Value through Contextual AI Cross-sells',
      targetAudience: 'High-intent tech and developer buyers',
      trigger: 'Adding qualifying core computing hardware to cart',
      strategy: 'Surface verified compatible accessory add-ons with zero discount to maintain full margins',
      maxIncentive: 2000,
      budgetLimit: 25000,
      currentSpend: 0,
      status: 'DRAFT',
      expectedOutcome: 'Increase accessory attach rate by +6.5% and generate +₹1.2L incremental GMV',
      createdAt: new Date().toISOString(),
    };
  }

  async evaluatePriceDrop(
    product: any,
    thresholdPrice: number,
    simulatedPrice: number
  ): Promise<{ insight: string; recommendedAction: string }> {
    const diff = product.price - simulatedPrice;
    const pct = Math.round((diff / product.price) * 100);
    return {
      insight: `AI Price Engine detected an external market pricing shift for ${product.name}. Current catalog listing is ₹${product.price.toLocaleString('en-IN')}, and projected deal price is ₹${simulatedPrice.toLocaleString('en-IN')} (-${pct}%), breaching customer alert target of ₹${thresholdPrice.toLocaleString('en-IN')}.`,
      recommendedAction: `Execute targeted conversion alert campaign to waiting buyers. Option to auto-match price to ₹${simulatedPrice.toLocaleString('en-IN')} or bundle complimentary accessories to protect unit margins.`,
    };
  }
}

class GeminiAIProvider implements AIProvider {
  private ai: GoogleGenAI | null = null;
  private demoFallback = new DemoProvider();
  private primaryModel = 'gemini-3.7-flash';

  constructor() {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY') {
      try {
        this.ai = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
      } catch {
        // Fallback silently to DemoProvider
      }
    }
  }

  private async generateWithResilience(contents: string, responseJson = false): Promise<string | null> {
    if (!this.ai) return null;

    try {
      const response = await this.ai.models.generateContent({
        model: this.primaryModel,
        contents,
        config: responseJson ? { responseMimeType: 'application/json' } : undefined,
      });
      if (response.text) return response.text;
    } catch {
      // In case of high demand (503/429) or transient outage, gracefully fallback
    }
    return null;
  }

  async extractIntent(query: string): Promise<CommerceIntent> {
    if (!this.ai) return this.demoFallback.extractIntent(query);
    try {
      const prompt = `You are an AI Commerce Intent Agent for an Indian Electronics & Compute Store.
Parse this user shopping request: "${query}".
Return ONLY a valid JSON object matching:
{
  "category": "laptops" | "smartphones" | "audio" | "cameras" | "accessories" | "gaming",
  "budget": number in INR (e.g. 80000),
  "currency": "INR",
  "useCases": ["string"],
  "priorities": ["string"],
  "constraints": ["string"]
}`;

      const text = await this.generateWithResilience(prompt, true);
      if (text) {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return {
            category: parsed.category || 'laptops',
            budget: Number(parsed.budget) || 80000,
            currency: 'INR',
            useCases: Array.isArray(parsed.useCases) ? parsed.useCases : ['computing'],
            priorities: Array.isArray(parsed.priorities) ? parsed.priorities : ['RAM', 'Performance'],
            constraints: Array.isArray(parsed.constraints) ? parsed.constraints : [],
            rawQuery: query,
          };
        }
      }
    } catch {
      // Fall through to deterministic demo fallback
    }
    return this.demoFallback.extractIntent(query);
  }

  async generateExplanation(query: string, product: any): Promise<string> {
    if (!this.ai) return this.demoFallback.generateExplanation(query, product);
    try {
      const prompt = `In 1-2 concise sentences, explain why ${product.product.name} (Price ₹${product.product.price}, Specs: ${JSON.stringify(product.product.specifications)}) is the best match for the customer query: "${query}". Keep it professional and factual without fluff.`;
      const text = await this.generateWithResilience(prompt);
      if (text?.trim()) return text.trim();
    } catch {
      // Fall through
    }
    return this.demoFallback.generateExplanation(query, product);
  }

  async evaluateUpsell(current: any, candidate: any): Promise<string> {
    if (!this.ai) return this.demoFallback.evaluateUpsell(current, candidate);
    try {
      const prompt = `Explain in one sentence why upgrading from ${current.name} (₹${current.price}) to ${candidate.name} (₹${candidate.price}) is high value for tech buyers. Difference: ₹${candidate.price - current.price}.`;
      const text = await this.generateWithResilience(prompt);
      if (text?.trim()) return text.trim();
    } catch {
      // Fall through
    }
    return this.demoFallback.evaluateUpsell(current, candidate);
  }

  async evaluateCrossSell(parent: any, accessory: any): Promise<string> {
    if (!this.ai) return this.demoFallback.evaluateCrossSell(parent, accessory);
    try {
      const prompt = `Explain in one sentence why ${accessory.name} is a complementary cross-sell attachment for someone buying ${parent.name}.`;
      const text = await this.generateWithResilience(prompt);
      if (text?.trim()) return text.trim();
    } catch {
      // Fall through
    }
    return this.demoFallback.evaluateCrossSell(parent, accessory);
  }

  async evaluateGrowthInsight(query: string, context: any): Promise<string> {
    if (!this.ai) return this.demoFallback.evaluateGrowthInsight(query, context);
    try {
      const prompt = `You are AURA Growth Intelligence for a merchant.
Merchant question: "${query}".
Context: ${JSON.stringify(context)}.
Provide a concise, highly analytical response identifying Observation, Revenue Opportunity, Metrics, and Recommended Action. Maximum 3 sentences.`;
      const text = await this.generateWithResilience(prompt);
      if (text?.trim()) return text.trim();
    } catch {
      // Fall through
    }
    return this.demoFallback.evaluateGrowthInsight(query, context);
  }

  async generateCampaign(prompt: string, context: any): Promise<Campaign> {
    if (!this.ai) return this.demoFallback.generateCampaign(prompt, context);
    try {
      const fullPrompt = `You are AURA Autonomous Campaign Agent. Generate a high-yield growth campaign in JSON format based on prompt: "${prompt}".
Context: ${JSON.stringify(context)}.
Return ONLY valid JSON matching:
{
  "name": "string",
  "objective": "string",
  "targetAudience": "string",
  "trigger": "string",
  "strategy": "string",
  "maxIncentive": number (e.g. 1500),
  "budgetLimit": number (e.g. 25000),
  "expectedOutcome": "string"
}`;
      const text = await this.generateWithResilience(fullPrompt, true);
      if (text) {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return {
            id: `camp_${Date.now()}`,
            name: parsed.name || `AURA: ${prompt.slice(0, 30)}`,
            objective: parsed.objective || 'Maximize Average Order Value',
            targetAudience: parsed.targetAudience || 'High-intent tech buyers',
            trigger: parsed.trigger || 'Core computing item added to cart',
            strategy: parsed.strategy || 'Surface verified compatible cross-sells',
            maxIncentive: Number(parsed.maxIncentive) || 1500,
            budgetLimit: Number(parsed.budgetLimit) || 25000,
            currentSpend: 0,
            status: 'DRAFT',
            expectedOutcome: parsed.expectedOutcome || 'Increase attach rate by +5%',
            createdAt: new Date().toISOString(),
          };
        }
      }
    } catch {
      // Fall through
    }
    return this.demoFallback.generateCampaign(prompt, context);
  }

  async evaluatePriceDrop(
    product: any,
    thresholdPrice: number,
    simulatedPrice: number
  ): Promise<{ insight: string; recommendedAction: string }> {
    if (!this.ai) return this.demoFallback.evaluatePriceDrop(product, thresholdPrice, simulatedPrice);
    try {
      const prompt = `You are AURA Price Intelligence Agent.
A price drop was detected for ${product.name} (Original Listing: ₹${product.price}, Drop Price: ₹${simulatedPrice}, Buyer Alert Threshold: ₹${thresholdPrice}).
Provide a professional merchant analysis in JSON format:
{
  "insight": "1-2 sentence market analysis of why price dropped and why threshold breached",
  "recommendedAction": "1 concise sentence recommending merchant action (e.g. flash alert, accessory bundling, dynamic price match)"
}`;
      const text = await this.generateWithResilience(prompt, true);
      if (text) {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return {
            insight: parsed.insight || `AI detected price adjustment to ₹${simulatedPrice.toLocaleString('en-IN')}, breaching customer threshold of ₹${thresholdPrice.toLocaleString('en-IN')}.`,
            recommendedAction: parsed.recommendedAction || 'Send instant buyer notification and activate complementary bundle.',
          };
        }
      }
    } catch {
      // Fall through
    }
    return this.demoFallback.evaluatePriceDrop(product, thresholdPrice, simulatedPrice);
  }
}

export const aiProvider: AIProvider = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
  ? new GeminiAIProvider()
  : new DemoProvider();
