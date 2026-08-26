import { Router } from 'express';
import { catalogAgent } from '../agents/catalogAgent';
import { MERCHANT_INFO, SEED_PRODUCTS } from '../db/data';

const router = Router();

/**
 * AGENT-READABLE MERCHANT CATALOG
 * Specifically formatted for AI Agent Buyers to discover and transact
 */
router.get('/catalog/agent', (req, res) => {
  const agentCatalog = {
    $schema: 'https://aura.razorpay.build/schemas/agent-catalog-v1.json',
    merchant: {
      id: MERCHANT_INFO.id,
      name: MERCHANT_INFO.name,
      currency: MERCHANT_INFO.currency,
      country: MERCHANT_INFO.country,
      supportedPaymentRails: ['RAZORPAY_TEST_MODE', 'UPI', 'CARDS', 'NETBANKING'],
      agentCapabilities: {
        autonomousDiscovery: true,
        deterministicScoring: true,
        boundedCheckout: true,
        paymentVerification: true,
      },
    },
    totalProducts: SEED_PRODUCTS.length,
    products: SEED_PRODUCTS.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      currency: p.currency,
      availability: p.availability,
      stock: p.stock,
      categories: [p.category, ...(p.tags || [])],
      useCases: p.useCases,
      specifications: p.specifications,
      relationships: {
        upsell: p.relationships.upsell,
        crossSell: p.relationships.crossSell,
        accessories: p.relationships.accessories || [],
      },
      rating: p.rating,
      reviewCount: p.reviewCount,
    })),
  };

  res.json(agentCatalog);
});

router.get('/products', (req, res) => {
  const { category, search, minPrice, maxPrice } = req.query;
  let products = catalogAgent.getAllProducts();

  if (category && category !== 'all') {
    products = products.filter((p) => p.category === category);
  }

  if (search) {
    const s = String(search).toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(s) ||
        p.description.toLowerCase().includes(s) ||
        p.tags.some((t) => t.toLowerCase().includes(s))
    );
  }

  if (minPrice) {
    products = products.filter((p) => p.price >= Number(minPrice));
  }
  if (maxPrice) {
    products = products.filter((p) => p.price <= Number(maxPrice));
  }

  res.json({ products, count: products.length });
});

router.get('/products/:id', (req, res) => {
  const product = catalogAgent.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  // Also include populated related products for fast client rendering
  const upsellProducts = (product.relationships.upsell || [])
    .map((id) => catalogAgent.getProductById(id))
    .filter(Boolean);

  const crossSellProducts = (product.relationships.crossSell || [])
    .map((id) => catalogAgent.getProductById(id))
    .filter(Boolean);

  res.json({
    product,
    relationships: {
      upsellProducts,
      crossSellProducts,
    },
  });
});

export default router;
