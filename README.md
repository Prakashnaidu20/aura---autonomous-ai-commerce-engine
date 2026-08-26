# AURA — Autonomous AI Commerce Engine

> **AURA (Autonomous Revenue & User Assistant)** is an AI-powered agentic commerce platform that transforms natural-language shopping requests into intelligent product discovery, personalized recommendations, upselling, cross-selling, conversion optimization, policy-governed offers, secure payments, price alerts, and merchant growth intelligence.

## 🚀 Project Overview

Traditional e-commerce usually follows:

```text
Search → Product → Cart → Checkout
```

AURA introduces an agentic commerce workflow:

```text
Natural-Language Request
        ↓
Intent Understanding
        ↓
Catalog Search
        ↓
AI Recommendation
        ↓
Upsell + Cross-Sell
        ↓
Conversion Intelligence
        ↓
Policy-Governed Offer
        ↓
Checkout
        ↓
Secure Payment Verification
        ↓
Merchant Growth Intelligence
```

The objective is to make the shopping journey more intelligent while keeping critical financial and business operations protected by server-side validation and deterministic policies.

---

## ✨ Key Features

### Customer Experience

- Natural-language product discovery
- AI-powered product recommendations
- Product match scoring
- Recommendation explanations
- Intelligent upselling
- Intelligent cross-selling
- Purchase-intent analysis
- Price-sensitivity analysis
- Policy-governed offers
- Shopping cart
- Checkout
- Razorpay payment integration
- Payment verification
- Price alerts
- Voice-oriented UI
- Text-to-speech feedback
- Agent activity timeline

### Merchant Experience

- Merchant growth dashboard
- Revenue intelligence
- Conversion insights
- AI-assisted order signals
- Cross-sell opportunities
- Upsell opportunities
- Campaign recommendations
- Price-drop opportunities
- Audit/event tracking

---

# 🤖 Multi-Agent Architecture

AURA uses specialized agents coordinated by an orchestrator rather than relying on a single AI prompt.

```text
                         ┌──────────────────────┐
                         │      Customer        │
                         │ Natural-language     │
                         │ shopping request     │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │   AURA Orchestrator  │
                         └──────────┬───────────┘
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          │                         │                         │
          ▼                         ▼                         ▼
    Intent Agent              Catalog Agent          Recommendation Agent
          │                         │                         │
          └─────────────────────────┼─────────────────────────┘
                                    ▼
                           ┌─────────────────┐
                           │ Product Match   │
                           └────────┬────────┘
                                    │
                    ┌───────────────┼────────────────┐
                    ▼               ▼                ▼
              Upsell Agent   Cross-Sell Agent  Conversion Agent
                    │               │                │
                    └───────────────┼────────────────┘
                                    ▼
                              Offer Agent
                                    │
                                    ▼
                              Checkout
                                    │
                                    ▼
                             Payment Agent
                                    │
                                    ▼
                              Growth Agent
                                    │
                                    ▼
                              Audit Agent
```

## Agent Responsibilities

| Agent | Responsibility |
|---|---|
| **Orchestrator Agent** | Coordinates the complete commerce workflow |
| **Intent Agent** | Converts natural language into structured shopping intent |
| **Catalog Agent** | Searches and filters available products |
| **Recommendation Agent** | Ranks products according to user requirements |
| **Upsell Agent** | Identifies suitable higher-value alternatives |
| **Cross-Sell Agent** | Finds complementary products |
| **Conversion Agent** | Evaluates purchase intent, price sensitivity and conversion signals |
| **Offer Agent** | Applies commerce policies to offer decisions |
| **Payment Agent** | Creates and verifies payment transactions |
| **Growth Agent** | Tracks revenue and growth opportunities |
| **Campaign Agent** | Generates merchant campaign opportunities |
| **Audit Agent** | Records important autonomous actions |

---

# 🛍️ Example Customer Journey

A customer can say:

> **"I need a laptop under ₹80,000 for AI development with good RAM and an NVIDIA GPU."**

AURA converts the request into structured intent:

```text
Category: Laptop
Budget: ₹80,000
Use Case: AI Development
Priority: RAM
Priority: NVIDIA GPU
Priority: Performance
```

The system then:

1. Understands the user's intent.
2. Searches the product catalog.
3. Scores suitable products.
4. Selects relevant recommendations.
5. Evaluates an upsell opportunity.
6. Finds complementary products.
7. Calculates conversion signals.
8. Evaluates applicable offers.
9. Adds products to the cart.
10. Creates a payment order.
11. Verifies the payment server-side.
12. Updates merchant growth intelligence.
13. Records relevant audit events.

---

# 💳 Razorpay Payment Integration

AURA contains server-side Razorpay payment functionality.

## Payment Flow

```text
Customer Cart
      ↓
Create Order
      ↓
Razorpay
      ↓
Customer Payment
      ↓
Payment Response
      ↓
Server-Side Signature Verification
      ↓
Payment Confirmed
      ↓
Growth Analytics
      ↓
Audit Event
```

### Security

Payment credentials must be supplied through environment variables.

```env
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

**Never commit a real `.env` file or real payment credentials to GitHub.**

For development, use Razorpay test credentials.

---

# 🧠 AI Integration

AURA supports Gemini-powered AI workflows and a deterministic demo/fallback mode.

## Gemini Mode

```env
GEMINI_API_KEY=your_gemini_api_key
AI_PROVIDER=gemini
DEMO_MODE=false
```

## Demo Mode

```env
AI_PROVIDER=demo
DEMO_MODE=true
```

Demo mode is useful for:

- Hackathons
- Presentations
- Local development
- UI testing
- Agent workflow demonstrations
- Testing without consuming AI API credits

---

# 🔊 Voice Assistant Experience

AURA contains voice-oriented components such as:

- Voice waveform visualization
- Text-to-speech feedback
- Voice-friendly interaction UI

The architecture can be extended to support a wake-word experience:

```text
"Hey AURA"
     ↓
Wake-Word Detection
     ↓
Speech-to-Text
     ↓
Intent Detection
     ↓
AURA Orchestrator
     ↓
Commerce Action
     ↓
Text-to-Speech
```

A production implementation can integrate dedicated wake-word and speech services.

---

# 🔔 Price Alerts

AURA supports price-alert workflows.

Example:

```text
Current Price: ₹80,000
Target Price: ₹75,000
           ↓
Price reaches target
           ↓
AURA detects opportunity
           ↓
Conversion / notification action
```

This can be extended into personalized price-drop campaigns and merchant conversion strategies.

---

# 📊 Merchant Growth Intelligence

The merchant dashboard is designed to answer not only:

> **"What happened?"**

but also:

> **"What should I do next?"**

Potential insights include:

- Revenue performance
- Conversion opportunities
- AI-assisted order signals
- Upsell opportunities
- Cross-sell opportunities
- Customer purchase intent
- Price sensitivity
- Campaign opportunities
- Revenue opportunities
- Product performance

---

# 🎯 Campaign Intelligence

The Campaign Agent can generate structured campaign opportunities including:

```text
Campaign Name
Objective
Target Audience
Trigger
Strategy
Budget
Incentive Limit
Expected Outcome
Status
```

This creates a path from analytics toward AI-assisted revenue action.

---

# 🛡️ Bounded Autonomy

AURA follows a **bounded autonomy** model.

AI recommendations should not automatically bypass critical business controls.

```text
AI Recommendation
       ↓
Business Policy
       ↓
Validation
       ↓
Allowed Action
       ↓
Audit Log
```

This is especially important for:

- Payments
- Discounts
- Refunds
- Pricing
- Campaign spending
- Customer communication

The AI provides intelligence, while deterministic backend rules protect sensitive operations.

---

# 🏗️ Technology Stack

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Motion
- Recharts

## Backend

- Node.js
- Express
- TypeScript
- esbuild

## AI

- Google Gemini API
- Google GenAI SDK
- Deterministic demo provider

## Payments

- Razorpay

---

# 📁 Project Structure

```text
aura-autonomous-ai-commerce-engine/
│
├── assets/
│
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── types.ts
│   │
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── HeroSection.tsx
│   │   ├── ProductCard.tsx
│   │   ├── UpsellCrossSellCard.tsx
│   │   ├── CheckoutModal.tsx
│   │   ├── PaymentResultModal.tsx
│   │   ├── AgentActivityTimeline.tsx
│   │   ├── AgentCatalogViewer.tsx
│   │   ├── MerchantDashboard.tsx
│   │   ├── LiveDemoTourModal.tsx
│   │   ├── VoiceWaveformVisualizer.tsx
│   │   ├── TTSFeedbackToast.tsx
│   │   └── PriceAlertModal.tsx
│   │
│   └── utils/
│       └── tts.ts
│
├── server/
│   ├── agents/
│   │   ├── orchestrator.ts
│   │   ├── intentAgent.ts
│   │   ├── catalogAgent.ts
│   │   ├── recommendationAgent.ts
│   │   ├── upsellAgent.ts
│   │   ├── crossSellAgent.ts
│   │   ├── conversionAgent.ts
│   │   ├── offerAgent.ts
│   │   ├── paymentAgent.ts
│   │   ├── growthAgent.ts
│   │   ├── campaignAgent.ts
│   │   └── auditAgent.ts
│   │
│   ├── ai/
│   │   ├── providerFactory.ts
│   │   └── types.ts
│   │
│   ├── db/
│   │   └── data.ts
│   │
│   ├── policies/
│   │   └── commercePolicy.ts
│   │
│   ├── services/
│   │   ├── auditService.ts
│   │   └── priceAlertService.ts
│   │
│   └── routes/
│       ├── aiRoutes.ts
│       ├── catalogRoutes.ts
│       ├── cartRoutes.ts
│       ├── paymentRoutes.ts
│       ├── growthRoutes.ts
│       ├── auditRoutes.ts
│       └── priceAlertRoutes.ts
│
├── server.ts
├── package.json
├── vite.config.ts
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

---

# ⚙️ Installation

## 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd YOUR_REPOSITORY
```

## 2. Install Dependencies

```bash
npm install
```

## 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
GEMINI_API_KEY=your_gemini_api_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
AI_PROVIDER=gemini
DEMO_MODE=false
APP_URL=http://localhost:3000
```

### Important

Do not upload `.env` to GitHub.

Keep `.env.example` with placeholders only.

---

# ▶️ Run the Project

Start the development server:

```bash
npm run dev
```

Then open the local URL shown in the terminal.

---

# 🧪 Demo Without API Keys

For a local demonstration, configure:

```env
AI_PROVIDER=demo
DEMO_MODE=true
```

This allows the agent workflow to be demonstrated without depending on a live AI API.

---

# 🛠️ Useful Commands

```bash
# Install dependencies
npm install

# Start development
npm run dev

# Run checks
npm run lint

# Build production version
npm run build

# Start production server
npm start

# Clean generated files
npm run clean
```

---

# 🔐 GitHub Security

Before publishing the repository, verify that no secrets are committed.

### Safe to commit

```text
README.md
.env.example
.gitignore
src/
server/
package.json
```

### Never commit

```text
.env
Real API keys
Gemini API keys
Razorpay secrets
Passwords
Database credentials
Private tokens
```

Recommended `.gitignore`:

```gitignore
node_modules/
build/
dist/
coverage/
.DS_Store
*.log

.env*
!.env.example
```

---

# 🧪 Testing Strategy

A production version should test the following.

## Unit Tests

- Intent extraction
- Catalog filtering
- Recommendation scoring
- Upsell logic
- Cross-sell logic
- Conversion scoring
- Offer policies
- Payment verification
- Price alerts
- Growth calculations

## Integration Tests

```text
Frontend → API → Agent → Catalog
```

```text
Cart → Payment → Verification → Growth
```

## End-to-End Test

```text
User Request
     ↓
Recommendation
     ↓
Upsell
     ↓
Cross-Sell
     ↓
Cart
     ↓
Checkout
     ↓
Payment
     ↓
Verification
     ↓
Merchant Dashboard
```

---

# 🏭 Production Roadmap

Before using AURA with real customers, consider adding:

### Backend

- Authentication
- Authorization
- Production database
- Input validation
- Rate limiting
- Structured logging
- Monitoring
- Health checks

### Payments

- Razorpay webhooks
- Webhook signature verification
- Idempotency
- Refund workflows
- Payment reconciliation
- Persistent order/payment records

### AI

- Structured AI-output validation
- Request timeouts
- Usage limits
- Prompt versioning
- Model monitoring
- Cost monitoring
- AI fallback strategies

### Security

- Secure HTTP headers
- Production CORS
- Secret management
- Input sanitization
- Audit logging

---

# 🌍 Multilingual Roadmap

AURA can be expanded into a multilingual voice-commerce assistant.

```text
User Voice
    ↓
Language Detection
    ↓
Speech-to-Text
    ↓
Structured Intent
    ↓
Multi-Agent Orchestrator
    ↓
Commerce Action
    ↓
Response Generation
    ↓
Text-to-Speech
```

Potential language support:

- English
- Tamil
- Hindi
- Telugu
- Malayalam
- Kannada
- Bengali

The underlying commerce logic can remain language-independent by using structured intent objects.

---

# 🎤 Hackathon Demo Flow

For a project presentation, demonstrate:

### 1. Customer Request

> "I need a laptop under ₹80,000 for AI development."

### 2. Agent Collaboration

```text
Intent Agent
     ↓
Catalog Agent
     ↓
Recommendation Agent
     ↓
Upsell Agent
     ↓
Cross-Sell Agent
     ↓
Conversion Agent
     ↓
Offer Agent
```

### 3. Recommendation

Explain the match using:

- Budget
- Use case
- RAM
- GPU
- Performance

### 4. Autonomous Commerce

Demonstrate:

- Upsell
- Cross-sell
- Conversion signals
- Offer decision

### 5. Checkout

Add the product to the cart and proceed to checkout.

### 6. Payment

Use Razorpay test mode.

### 7. Merchant Dashboard

Show:

- Revenue
- AI-assisted order
- Cross-sell opportunity
- Growth insight

---

# 💡 What Makes AURA Different?

AURA is not simply a chatbot placed on top of an e-commerce website.

It is designed as an **AI orchestration layer across the commerce lifecycle**.

Traditional model:

```text
User → Search → Product → Checkout
```

AURA model:

```text
User Goal
   ↓
AI Understanding
   ↓
Multi-Agent Collaboration
   ↓
Recommendation
   ↓
Revenue Optimization
   ↓
Secure Transaction
   ↓
Merchant Intelligence
   ↓
Next Opportunity
```

This creates a foundation for **goal-driven, intelligent and increasingly autonomous commerce**.

---

# 🛡️ Responsible AI

AURA follows a bounded-autonomy principle:

```text
AI proposes
    ↓
Policy validates
    ↓
System executes allowed action
    ↓
Audit records action
```

Critical financial operations should always remain protected by deterministic backend validation.

---

# 📜 License

Choose and add an appropriate license before publishing the repository.

Possible choices:

- MIT
- Apache-2.0
- Proprietary / All Rights Reserved

Do not claim a license that has not been added to the repository.

---

# ⭐ AURA

**Autonomous AI Commerce Engine**

### Core Technology

**AI Agents + Natural Language + Commerce Intelligence + Revenue Optimization + Secure Payments**

### Vision

> **Tell AURA what you want. Let intelligent agents coordinate the journey.**

Built with **React, TypeScript, Node.js, AI agents, Gemini, and Razorpay**.
# aura---autonomous-ai-commerce-engine
