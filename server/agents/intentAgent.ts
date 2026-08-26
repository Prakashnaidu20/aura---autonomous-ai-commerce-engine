import { CommerceIntent } from '../../src/types';
import { aiProvider } from '../ai/providerFactory';
import { auditService } from '../services/auditService';

export class IntentAgent {
  async run(query: string, actorId = 'Customer'): Promise<CommerceIntent> {
    const intent = await aiProvider.extractIntent(query);

    auditService.record({
      actor: actorId,
      agent: 'Intent Agent',
      action: 'INTENT_DETECTED',
      entityType: 'CommerceIntent',
      entityId: `intent_${Date.now()}`,
      authorizationRequired: false,
      authorized: true,
      status: 'SUCCESS',
      reason: `Identified category: ${intent.category}, budget: ₹${intent.budget?.toLocaleString('en-IN') || 'None'}, use cases: ${intent.useCases.join(', ')}`,
      metadata: intent,
    });

    return intent;
  }
}

export const intentAgent = new IntentAgent();
