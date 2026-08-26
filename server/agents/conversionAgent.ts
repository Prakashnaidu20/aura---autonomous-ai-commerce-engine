import { ConversionSignals, CommerceIntent, CartItem } from '../../src/types';

export class ConversionAgent {
  calculateSignals(
    intent?: CommerceIntent,
    cartItems?: CartItem[],
    viewCount = 1
  ): ConversionSignals {
    let purchaseIntent = 85;
    let priceSensitivity = 45;
    let abandonmentRisk = 20;

    // Specific intent signals
    if (intent?.priorities && intent.priorities.length >= 2) {
      purchaseIntent += 6;
    }
    if (intent?.useCases && intent.useCases.length > 0) {
      purchaseIntent += 5;
    }

    // High budget / technical computing items typically have lower price sensitivity
    if (intent?.budget && intent.budget >= 60000) {
      priceSensitivity -= 15;
    }

    // Cart items signal strong commercial commitment
    if (cartItems && cartItems.length > 0) {
      purchaseIntent += 8;
      abandonmentRisk -= 10;
    }

    // Repeated views increase intent but may indicate price hesitation if > 4
    if (viewCount > 3) {
      priceSensitivity += 12;
    }

    purchaseIntent = Math.min(99, Math.max(20, purchaseIntent));
    priceSensitivity = Math.min(95, Math.max(10, priceSensitivity));
    abandonmentRisk = Math.min(90, Math.max(5, abandonmentRisk));

    let intentLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'MEDIUM';
    if (purchaseIntent >= 80) intentLevel = 'HIGH';
    else if (purchaseIntent < 50) intentLevel = 'LOW';

    return {
      purchaseIntent,
      priceSensitivity,
      abandonmentRisk,
      intentLevel,
    };
  }
}

export const conversionAgent = new ConversionAgent();
