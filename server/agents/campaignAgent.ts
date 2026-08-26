import { Campaign } from '../../src/types';
import { SEED_CAMPAIGNS } from '../db/data';
import { aiProvider } from '../ai/providerFactory';
import { CommercePolicyEngine } from '../policies/commercePolicy';
import { auditService } from '../services/auditService';

export class CampaignAgent {
  private campaigns: Campaign[] = [...SEED_CAMPAIGNS];

  getCampaigns(): Campaign[] {
    return this.campaigns;
  }

  async generate(prompt: string): Promise<Campaign> {
    const rawCampaign = await aiProvider.generateCampaign(prompt, {
      activeCount: this.campaigns.length,
    });

    // Enforce safety policy bounds
    const validation = CommercePolicyEngine.validateCampaign(
      rawCampaign.budgetLimit,
      rawCampaign.maxIncentive
    );

    if (!validation.allowed && validation.boundedValue) {
      rawCampaign.budgetLimit = validation.boundedValue;
    }

    rawCampaign.status = 'DRAFT'; // Always starts in DRAFT until merchant explicitly approves
    this.campaigns.unshift(rawCampaign);

    auditService.record({
      actor: 'System',
      agent: 'Campaign Agent',
      action: 'CAMPAIGN_GENERATED',
      entityType: 'Campaign',
      entityId: rawCampaign.id,
      amount: rawCampaign.budgetLimit,
      currency: 'INR',
      authorizationRequired: true,
      authorized: false,
      status: 'PENDING',
      reason: `Generated draft campaign "${rawCampaign.name}" with budget ₹${rawCampaign.budgetLimit.toLocaleString('en-IN')}. Awaiting merchant approval.`,
      metadata: rawCampaign,
    });

    return rawCampaign;
  }

  approve(campaignId: string): Campaign {
    const campaign = this.campaigns.find((c) => c.id === campaignId);
    if (!campaign) {
      throw new Error(`Campaign ${campaignId} not found`);
    }

    campaign.status = 'ACTIVE';
    campaign.approvedAt = new Date().toISOString();

    auditService.record({
      actor: 'Merchant Admin',
      agent: 'Campaign Agent',
      action: 'CAMPAIGN_APPROVED',
      entityType: 'Campaign',
      entityId: campaign.id,
      amount: campaign.budgetLimit,
      currency: 'INR',
      authorizationRequired: true,
      authorized: true,
      status: 'SUCCESS',
      reason: `Merchant explicitly approved and activated campaign "${campaign.name}"`,
      metadata: campaign,
    });

    return campaign;
  }
}

export const campaignAgent = new CampaignAgent();
