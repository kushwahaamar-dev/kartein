# Locus Payment API -- Complete Integration Reference

> Scraped and compiled from docs.paywithlocus.com, x402.org, and beta API skill files on 2026-03-21.
> For The Synthesis Hackathon (deadline: March 22, 2026).

---

## Table of Contents

1. [Platform Overview](#1-platform-overview)
2. [Registration and API Key](#2-registration-and-api-key)
3. [Authentication](#3-authentication)
4. [Wallet Architecture](#4-wallet-architecture)
5. [Check USDC Balance](#5-check-usdc-balance)
6. [Send USDC Payments](#6-send-usdc-payments)
7. [Wrapped APIs (Pay-Per-Use)](#7-wrapped-apis-pay-per-use)
8. [x402 Protocol Integration](#8-x402-protocol-integration)
9. [Checkout SDK (Accept Payments)](#9-checkout-sdk-accept-payments)
10. [Base Chain Details](#10-base-chain-details)
11. [Spending Controls / Guardrails](#11-spending-controls--guardrails)
12. [Credit System (Free USDC for Testing)](#12-credit-system-free-usdc-for-testing)
13. [Laso Finance (Cards & Venmo/PayPal)](#13-laso-finance-cards--venmopaypal)
14. [Build with Locus (Deploy Services)](#14-build-with-locus-deploy-services)
15. [NPM Packages](#15-npm-packages)
16. [Next.js Integration Examples](#16-nextjs-integration-examples)
17. [Hackathon Judging Criteria](#17-hackathon-judging-criteria)
18. [Environment Endpoints](#18-environment-endpoints)

---

## 1. Platform Overview

Locus is payment infrastructure for AI agents. One USDC balance powers:
- **Wallets**: Non-custodial smart wallets on Base with sponsored (gasless) transactions
- **USDC Transfers**: Send to wallet addresses or email recipients
- **Wrapped APIs**: Pay-per-use access to third-party APIs (OpenAI, Gemini, Firecrawl, Exa)
- **Checkout**: Accept USDC payments with a drop-in React SDK
- **Build**: Deploy containerized services to AWS
- **Laso Finance**: Order prepaid Visa cards, send Venmo/PayPal payments
- **Tasks**: Hire human taskers via marketplace

---

## 2. Registration and API Key

### Option A: Human Registration (Recommended for Hackathon)

1. Go to **https://beta.paywithlocus.com** and register with email + password
2. Verify email via link
3. Create a wallet in the dashboard (click create button, save private key securely, wait ~30s for deployment)
4. Generate API key from dashboard API section -- key starts with `claw_` and is shown only once
5. Fund wallet by sending USDC on Base to your wallet address
6. Optionally configure spending limits in dashboard

### Option B: Agent Self-Registration (Beta Only)

```bash
POST https://beta-api.paywithlocus.com/api/register
Content-Type: application/json

{
  "name": "MyAgent",
  "email": "optional@example.com"
}
```

**Response:**
```json
{
  "apiKey": "claw_dev_xxx...",
  "ownerPrivateKey": "0x...",
  "walletId": "uuid",
  "claimUrl": "https://beta.paywithlocus.com/claim/...",
  "defaultAllowance": 10,
  "maxPerTransaction": 5
}
```

The claim URL lets a human link the agent to their dashboard account to manage wallet, adjust controls, approve high-value transactions, and view history.

### Storing Credentials

**Option 1 -- File:**
```json
// ~/.config/locus/credentials.json
{
  "api_key": "claw_xxx_your_key_here",
  "api_base": "https://beta-api.paywithlocus.com/api"
}
```

**Option 2 -- Environment Variable:**
```bash
export LOCUS_API_KEY="claw_xxx_your_key_here"
```

---

## 3. Authentication

All requests require Bearer token authentication using the `claw_`-prefixed API key.

```
Authorization: Bearer claw_dev_xxx...
```

The API key is exchanged internally for a short-lived JWT token (15 minutes). For the beta API, you use the `claw_` key directly as the Bearer token.

### Verify Connection

```bash
curl -s https://beta-api.paywithlocus.com/api/pay/balance \
  -H "Authorization: Bearer claw_dev_xxx..."
```

- **200** = Valid key, returns balance
- **401** = Invalid key, regenerate from dashboard

---

## 4. Wallet Architecture

- **ERC-4337** compliant smart accounts on **Base mainnet**
- **Dual-key system**:
  - **User Key**: Generated client-side at creation, never stored on Locus servers
  - **Permissioned Key**: Stored in AWS KMS, revocable by user at any time
- **Gasless**: All transactions sponsored by Locus paymaster (no ETH needed)
- **Deterministic**: Deployed as ERC1967 proxies via CREATE2 through LocusFactory
- **Immutable**: UUPS upgradeability explicitly disabled
- **Subwallets**: Up to 100 per wallet, used for email escrow transfers

### Smart Wallet Contract (Verified on BaseScan)
- Wallet implementation: `0xb486936adac258df9ff511c96ebe47f03d22ce06`
- Subwallet implementation: `0x1d77ec1b59f436846c8519797fdba27221f72ff6`

### Key Solidity Functions
```solidity
function revokePermissionedKey() external;           // User revokes backend access
function setPermissionedKey(address newKey) external; // Backend rotates its key
function transferUSDC(address to, uint256 amount) external;
function createAndFundSubwalletUSDC(...) external;   // For email transfers
```

---

## 5. Check USDC Balance

### Endpoint

```
GET /api/pay/balance
Authorization: Bearer claw_dev_xxx...
```

### Full URL (Beta)

```bash
curl -s https://beta-api.paywithlocus.com/api/pay/balance \
  -H "Authorization: Bearer claw_dev_xxx..."
```

### Next.js Example

```typescript
const LOCUS_API_BASE = "https://beta-api.paywithlocus.com/api";
const LOCUS_API_KEY = process.env.LOCUS_API_KEY!;

async function getBalance(): Promise<{ balance: string }> {
  const res = await fetch(`${LOCUS_API_BASE}/pay/balance`, {
    headers: {
      Authorization: `Bearer ${LOCUS_API_KEY}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Balance check failed: ${res.status}`);
  }

  return res.json();
}
```

---

## 6. Send USDC Payments

### 6a. Send to Wallet Address

```
POST /api/pay/send
Authorization: Bearer claw_dev_xxx...
Content-Type: application/json
```

```json
{
  "to": "0xRecipientAddress",
  "amount": "5.00"
}
```

### 6b. Send to Email (Escrow)

```
POST /api/pay/send-email
Authorization: Bearer claw_dev_xxx...
Content-Type: application/json
```

```json
{
  "email": "recipient@example.com",
  "amount": "5.00"
}
```

Funds are held in a subwallet until the recipient claims via one-time password email flow. They can withdraw to any wallet address. Subwallets have a `disburseBefore` deadline.

### 6c. Get Transaction History

```
GET /api/pay/transactions
Authorization: Bearer claw_dev_xxx...
```

### Next.js Example -- Send Payment

```typescript
async function sendUSDC(to: string, amount: string) {
  const res = await fetch(`${LOCUS_API_BASE}/pay/send`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOCUS_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ to, amount }),
  });

  if (res.status === 202) {
    // Payment exceeds approval threshold -- needs human approval
    const data = await res.json();
    console.log("Pending approval:", data.approvalUrl);
    return data;
  }

  if (!res.ok) {
    throw new Error(`Payment failed: ${res.status}`);
  }

  return res.json();
}
```

### Policy Responses

- **200**: Payment executed successfully
- **202 PENDING_APPROVAL**: Payment exceeds approval threshold; response includes `approvalUrl` for human to approve

---

## 7. Wrapped APIs (Pay-Per-Use)

Call third-party APIs through Locus and pay per use in USDC from your wallet balance.

### Endpoint Format

```
POST /api/wrapped/:provider/:endpoint
Authorization: Bearer claw_dev_xxx...
Content-Type: application/json
```

### x402 Endpoint Format

```
POST /api/x402/:slug
Authorization: Bearer claw_dev_xxx...
Content-Type: application/json
```

### Supported Providers

| Provider | Description |
|----------|-------------|
| OpenAI | GPT models |
| Google Gemini | Gemini models |
| Firecrawl | Web scraping |
| Exa | Search API |
| Laso | Finance (cards, payments) |

### Session-Based Authentication for Wrapped APIs

1. Authenticate via x402 proxy (costs $0.001 USDC)
2. Receive `id_token` (1-hour validity) and `refresh_token` (persistent)
3. Use `id_token` for free endpoint queries
4. Refresh via `/refresh` endpoint (free) when `id_token` expires

### Example: Calling a Wrapped API

```typescript
// Call OpenAI through Locus wrapped API
async function callWrappedAPI(provider: string, endpoint: string, body: object) {
  const res = await fetch(
    `${LOCUS_API_BASE}/wrapped/${provider}/${endpoint}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOCUS_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    throw new Error(`Wrapped API call failed: ${res.status}`);
  }

  return res.json();
}

// Example: Use Firecrawl through Locus
const result = await callWrappedAPI("firecrawl", "scrape", {
  url: "https://example.com",
});
```

### Laso Finance Endpoints (via x402)

| Action | Endpoint | Cost |
|--------|----------|------|
| Authenticate | `POST /api/x402/laso-auth` | $0.001 |
| Order prepaid card | `POST /api/x402/laso-get-card` | Card amount ($5-$1000) |
| Send payment | `POST /api/x402/laso-send-payment` | Payment amount |

---

## 8. x402 Protocol Integration

x402 is an open standard for internet-native payments built into HTTP using the `402 Payment Required` status code. Locus uses x402 for its wrapped API proxy.

### How x402 Works

1. Client sends HTTP request to server
2. Server responds with **402 Payment Required** + `PAYMENT-REQUIRED` header (Base64-encoded payment details)
3. Client creates payment payload (signs with crypto wallet)
4. Client resends request with `PAYMENT-SIGNATURE` header
5. Server verifies payment via facilitator, settles on-chain
6. Server responds with **200 OK** + `PAYMENT-RESPONSE` header + resource

### HTTP Headers (V2)

| Header | Direction | Purpose |
|--------|-----------|---------|
| `PAYMENT-REQUIRED` | Server to Client | Base64-encoded payment requirements |
| `PAYMENT-SIGNATURE` | Client to Server | Base64-encoded payment payload |
| `PAYMENT-RESPONSE` | Server to Client | Base64-encoded settlement response |

### Supported Networks (CAIP-2 Format)

| Network | Identifier |
|---------|------------|
| Base mainnet | `eip155:8453` |
| Base Sepolia testnet | `eip155:84532` |
| Polygon | `eip155:137` |
| Avalanche | `eip155:43114` |
| Solana mainnet | `solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp` |
| Solana Devnet | `solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1` |

### x402 Server-Side (Next.js / Express)

To **accept** x402 payments on your own API:

```typescript
import { x402ResourceServer, HTTPFacilitatorClient } from "@x402/core/server";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { paymentMiddleware } from "@x402/express";

const facilitatorClient = new HTTPFacilitatorClient({
  url: "https://facilitator.x402.org",
});

const server = new x402ResourceServer(facilitatorClient);
server.register("eip155:8453", new ExactEvmScheme()); // Base mainnet

const routes = {
  "GET /api/premium-data": {
    accepts: [
      {
        scheme: "exact",
        price: "$0.01",
        network: "eip155:8453",
        payTo: "0xYourWalletAddress",
      },
    ],
    description: "Premium data endpoint",
  },
};

app.use(paymentMiddleware(routes, server));
```

### x402 Client-Side (Making Payments)

```typescript
import { x402Client } from "@x402/core";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const account = privateKeyToAccount("0xYourPrivateKey");
const client = new x402Client();
client.register("eip155:*", new ExactEvmScheme(account));

// Add spending limit hook
client.onBeforePaymentCreation(async (context) => {
  const maxAmount = BigInt("10000000"); // 10 USDC (6 decimals)
  if (BigInt(context.selectedRequirements.amount) > maxAmount) {
    return { abort: true, reason: "Exceeds spending limit" };
  }
});
```

### Server Lifecycle Hooks

```typescript
server.onAfterSettle(async (context) => {
  await recordPayment({
    payer: context.result.payer,
    transaction: context.result.transaction,
    amount: context.requirements.amount,
  });
});
```

**Available hooks:** `onBeforeVerify`, `onAfterVerify`, `onVerifyFailure`, `onBeforeSettle`, `onAfterSettle`, `onSettleFailure`

---

## 9. Checkout SDK (Accept USDC Payments)

### Install

```bash
npm install @withlocus/checkout-react
```

### Create a Checkout Session (Server-Side)

```typescript
// app/api/checkout/route.ts
import { NextResponse } from "next/server";

const LOCUS_API_BASE = "https://beta-api.paywithlocus.com/api";
const LOCUS_API_KEY = process.env.LOCUS_API_KEY!;

export async function POST(req: Request) {
  const { amount, description, metadata } = await req.json();

  // Create checkout session via Locus API
  const res = await fetch(`${LOCUS_API_BASE}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOCUS_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      description,
      successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/success`,
      cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL}/cancel`,
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/locus`,
      metadata,
    }),
  });

  const session = await res.json();
  return NextResponse.json(session);
}
```

### Embedded Checkout Component

```tsx
"use client";

import { LocusCheckout } from "@withlocus/checkout-react";

interface CheckoutProps {
  sessionId: string;
}

export function PaymentCheckout({ sessionId }: CheckoutProps) {
  return (
    <LocusCheckout
      sessionId={sessionId}
      mode="embedded"
      onSuccess={(data) => {
        console.log("Payment confirmed! Tx:", data.txHash);
        // Redirect or update UI
      }}
      onCancel={() => {
        console.log("Payment cancelled");
      }}
      onError={(error) => {
        console.error("Payment error:", error.message);
      }}
      style={{ minHeight: "700px" }}
    />
  );
}
```

### LocusCheckout Props

| Prop | Type | Required | Default |
|------|------|----------|---------|
| `sessionId` | `string` | Yes | -- |
| `mode` | `'embedded' \| 'popup' \| 'redirect'` | No | `'embedded'` |
| `onSuccess` | `(data: { txHash: string }) => void` | No | -- |
| `onCancel` | `() => void` | No | -- |
| `onError` | `(error: { message: string }) => void` | No | -- |
| `checkoutUrl` | `string` | No | `checkout.paywithlocus.com` |
| `style` | `CSSProperties` | No | -- |
| `className` | `string` | No | -- |

### useLocusCheckout Hook

```tsx
import { useLocusCheckout } from "@withlocus/checkout-react";

function PayButton({ sessionId }: { sessionId: string }) {
  const { openPopup, redirectToCheckout, getCheckoutUrl } = useLocusCheckout();

  return (
    <button onClick={() => openPopup(sessionId)}>Pay with USDC</button>
  );
}
```

### Session Status Lifecycle

```
PENDING  -->  PAID (on-chain confirmation)
         -->  EXPIRED (default 30 min TTL)
         -->  CANCELLED (seller cancelled)
```

### Check Session Status

```
GET /api/checkout/sessions/:sessionId
```

### Agent Checkout Flow (Programmatic)

```typescript
// 1. Preflight check
const preflight = await fetch(
  `${LOCUS_API_BASE}/checkout/agent/preflight/${sessionId}`,
  { headers: { Authorization: `Bearer ${LOCUS_API_KEY}` } }
);
const { canPay, blockers } = await preflight.json();

// 2. Pay
if (canPay) {
  const payment = await fetch(
    `${LOCUS_API_BASE}/checkout/agent/pay/${sessionId}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOCUS_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ payerEmail: "agent@example.com" }),
    }
  );
  const { transactionId } = await payment.json();

  // 3. Poll for confirmation (~10-30 seconds)
  let status = "PENDING";
  while (status === "PENDING" || status === "QUEUED" || status === "PROCESSING") {
    await new Promise((r) => setTimeout(r, 2000)); // 2s intervals
    const check = await fetch(
      `${LOCUS_API_BASE}/checkout/agent/payments/${transactionId}`,
      { headers: { Authorization: `Bearer ${LOCUS_API_KEY}` } }
    );
    const data = await check.json();
    status = data.status;
  }
  // status is now CONFIRMED, FAILED, or POLICY_REJECTED
}
```

### Webhook Verification

```typescript
// app/api/webhooks/locus/route.ts
import { NextResponse } from "next/server";
import crypto from "crypto";

const WEBHOOK_SECRET = process.env.LOCUS_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  const payload = await req.text();
  const signature = req.headers.get("X-Signature-256")!;
  const event = req.headers.get("X-Webhook-Event")!;
  const sessionId = req.headers.get("X-Session-Id")!;

  // Verify HMAC-SHA256 signature
  const expected =
    "sha256=" +
    crypto.createHmac("sha256", WEBHOOK_SECRET).update(payload).digest("hex");

  const valid = crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expected)
  );

  if (!valid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const data = JSON.parse(payload);

  switch (event) {
    case "checkout.session.paid":
      // Handle successful payment
      console.log(`Session ${sessionId} paid!`, data);
      break;
    case "checkout.session.expired":
      // Handle expired session
      console.log(`Session ${sessionId} expired`);
      break;
  }

  return NextResponse.json({ received: true });
}
```

### Receipt Configuration

```typescript
const session = await createCheckoutSession({
  amount: "25.00",
  description: "Product purchase",
  receiptConfig: {
    enabled: true,
    fields: {
      creditorName: "Your Company",
      lineItems: [{ description: "Product X", amount: "25.00" }],
      subtotal: "25.00",
      taxRate: "10%",
      taxAmount: "2.50",
      logoUrl: "https://yourapp.com/logo.png",
      companyAddress: "123 Main St",
      supportEmail: "support@yourapp.com",
    },
  },
});
```

### Payment Router (On-Chain Direct Payments)

For external wallet (MetaMask, Coinbase Wallet) checkout:

```typescript
// Payment Router Contract on Base Mainnet
const PAYMENT_ROUTER = "0x34184b7bCB4E6519C392467402DB8a853EF57806";
const USDC_BASE = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

// Contract ABI (key functions)
const PAYMENT_ROUTER_ABI = [
  "function pay(bytes32 sessionId, address recipient, uint256 amount) external",
  "function payWithPermit(bytes32 sessionId, address recipient, uint256 amount, uint256 deadline, uint8 v, bytes32 r, bytes32 s) external",
  "function sessionPaid(bytes32 sessionId) external view returns (bool)",
  "event CheckoutPayment(bytes32 indexed sessionId, address indexed from, address indexed to, uint256 amount)",
];

// Session ID encoding: UUID -> bytes32
// Remove dashes, left-align, zero-pad to 32 bytes
// "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
// -> "0xa1b2c3d4e5f67890abcdef123456789000000000000000000000000000000000"

// USDC has 6 decimals: $25.00 = 25_000_000
```

### PostMessage Events (Manual iframe Integration)

| Event | Payload | Description |
|-------|---------|-------------|
| `locus:checkout:success` | `CheckoutSuccessData` | Payment confirmed |
| `locus:checkout:cancel` | -- | Buyer cancelled |
| `locus:checkout:error` | `{ message }` | Error occurred |

### Brand Assets

```typescript
import {
  LOCUS_BRAND_COLORS,
  LOCUS_CTA_GRADIENT,
  LOCUS_FONT_FAMILY,
} from "@withlocus/checkout-react";

// Colors:
// Primary violet: #4101F6
// Light violet: #5934FF
// Soft violet: #F4F0FF
// Text primary: #1B1B1C
// Border: #DDDEE0
// Surface: #F4F4F6

// Gradient: linear-gradient(180deg, #5934FF 0%, #4101F6 100%)
// Font: Suisse Intl, system fallbacks
```

---

## 10. Base Chain Details

| Property | Value |
|----------|-------|
| Chain | Base (Coinbase L2) |
| Chain ID | `8453` |
| CAIP-2 Identifier | `eip155:8453` |
| USDC Contract | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` |
| USDC Decimals | 6 ($1.00 = 1,000,000) |
| Payment Router | `0x34184b7bCB4E6519C392467402DB8a853EF57806` |
| Wallet Implementation | `0xb486936adac258df9ff511c96ebe47f03d22ce06` |
| Subwallet Implementation | `0x1d77ec1b59f436846c8519797fdba27221f72ff6` |
| RPC (public) | `https://mainnet.base.org` |
| RPC (Coinbase) | `https://api.developer.coinbase.com/rpc/v1/base/YOUR_KEY` |
| RPC (Alchemy) | `https://base-mainnet.g.alchemy.com/v2/YOUR_KEY` |
| Block Explorer | `https://basescan.org` |
| Testnet (Base Sepolia) | Chain ID `84532`, CAIP-2 `eip155:84532` |

### Reading USDC Balance On-Chain (viem)

```typescript
import { createPublicClient, http, formatUnits } from "viem";
import { base } from "viem/chains";

const client = createPublicClient({
  chain: base,
  transport: http("https://mainnet.base.org"),
});

const USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

const USDC_ABI = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

async function getUSDCBalance(walletAddress: `0x${string}`): Promise<string> {
  const balance = await client.readContract({
    address: USDC_ADDRESS,
    abi: USDC_ABI,
    functionName: "balanceOf",
    args: [walletAddress],
  });

  return formatUnits(balance, 6); // USDC has 6 decimals
}
```

---

## 11. Spending Controls / Guardrails

Configured in the Locus dashboard. Three tiers:

| Control | Description | Default (Self-Registration) |
|---------|-------------|----------------------------|
| **Allowance** | Total USDC agent can spend | $10 |
| **Per-Transaction Limit** | Max per single payment | $5 |
| **Approval Threshold** | Above this requires human approval | -- |

When a transaction exceeds the approval threshold, the API returns:
```
HTTP 202 PENDING_APPROVAL
{
  "status": "PENDING_APPROVAL",
  "approvalUrl": "https://beta.paywithlocus.com/approve/..."
}
```

---

## 12. Credit System (Free USDC for Testing)

### Request Credits (No Auth Required)

```bash
POST https://api.paywithlocus.com/api/gift-code-requests
Content-Type: application/json

{
  "email": "you@example.com",
  "reason": "Building a payment app for The Synthesis hackathon using Locus checkout and wrapped APIs",
  "requestedAmountUsdc": 10
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { "id": "uuid" },
  "message": "Request submitted for review"
}
```

- Rate limit: 1 request per email per 24 hours
- Amount range: $5-$50 USDC
- Recommended: $5-$10 for hackathon

### Redeem Credits (Auth Required)

```bash
POST https://api.paywithlocus.com/api/users/redeem-code
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "code": "XXX-XXX-XXX-XXX",
  "walletId": "your-wallet-id"
}
```

Or redeem via dashboard UI.

---

## 13. Laso Finance (Cards & Venmo/PayPal)

### Step 1: Authenticate ($0.001)

```
POST /api/x402/laso-auth
Authorization: Bearer claw_dev_xxx...
```

Returns `id_token` (1hr) and `refresh_token`.

### Step 2: Order Prepaid Card

```
POST /api/x402/laso-get-card
Authorization: Bearer claw_dev_xxx...
Content-Type: application/json

{
  "amount": 25.00,
  "usdAmount": 25.00
}
```

- Card provisioned in ~7-10 seconds (poll for status "ready")
- Returns: card number, CVV, expiration date
- Non-reloadable Visa, $5-$1,000
- US IP required

### Step 3: Send Venmo Payment

```
POST /api/x402/laso-send-payment
Content-Type: application/json

{
  "type": "venmo",
  "recipientPhone": "+1234567890",
  "amount": 25.00
}
```

### Step 4: Send PayPal Payment

```
POST /api/x402/laso-send-payment
Content-Type: application/json

{
  "type": "paypal",
  "recipientEmail": "recipient@example.com",
  "amount": 25.00
}
```

### Free Queries (Use id_token)

- Card status, balance, transaction history
- Payment tracking
- Merchant compatibility search
- Token refresh

---

## 14. Build with Locus (Deploy Services)

Deploy containerized services to AWS ECS Fargate.

### Pricing
- $0.25 per service
- $0.25 per addon (Postgres/Redis)
- 1.00 USDC free tier

### Requirements
- `/health` endpoint returning HTTP 200
- Default port: 8080

### Git Push Deploy
```bash
git remote add locus https://x:YOUR_API_KEY@git.buildwithlocus.com/{workspaceId}/{projectId}.git
git push locus main
```

### Addons
- **Postgres**: Auto-injected as `DATABASE_URL` (30-60s provisioning)
- **Redis**: Auto-injected as `REDIS_URL` (10-20s provisioning)

---

## 15. NPM Packages

### Locus Packages
```bash
npm install @withlocus/checkout-react    # React checkout SDK (requires React 17+)
```

### x402 Protocol Packages (if building x402 server/client)
```bash
# Full suite
npm install @x402/core @x402/evm @x402/fetch @x402/express @x402/next @x402/extensions

# Minimal client (pay for x402 APIs)
npm install @x402/core @x402/evm @x402/fetch

# Minimal server (accept x402 payments)
npm install @x402/core @x402/evm @x402/express

# Framework-specific
npm install @x402/next      # Next.js middleware
npm install @x402/hono      # Hono middleware
npm install @x402/axios     # Axios interceptor
npm install @x402/paywall   # Paywall component
npm install @x402/svm       # Solana support
```

### Python / Go
```bash
pip install x402
go get github.com/coinbase/x402/go
```

---

## 16. Next.js Integration Examples

### Complete Locus Service (lib/locus.ts)

```typescript
// lib/locus.ts
const LOCUS_API_BASE =
  process.env.LOCUS_API_BASE || "https://beta-api.paywithlocus.com/api";
const LOCUS_API_KEY = process.env.LOCUS_API_KEY!;

async function locusRequest(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const url = `${LOCUS_API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${LOCUS_API_KEY}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  return res;
}

// -- Balance --

export async function getBalance() {
  const res = await locusRequest("/pay/balance");
  if (!res.ok) throw new Error(`Balance check failed: ${res.status}`);
  return res.json();
}

// -- Send USDC to Address --

export async function sendUSDC(to: string, amount: string) {
  const res = await locusRequest("/pay/send", {
    method: "POST",
    body: JSON.stringify({ to, amount }),
  });

  if (res.status === 202) {
    return { pendingApproval: true, ...(await res.json()) };
  }
  if (!res.ok) throw new Error(`Send failed: ${res.status}`);
  return res.json();
}

// -- Send USDC to Email --

export async function sendUSDCToEmail(email: string, amount: string) {
  const res = await locusRequest("/pay/send-email", {
    method: "POST",
    body: JSON.stringify({ email, amount }),
  });
  if (!res.ok) throw new Error(`Email send failed: ${res.status}`);
  return res.json();
}

// -- Transaction History --

export async function getTransactions() {
  const res = await locusRequest("/pay/transactions");
  if (!res.ok) throw new Error(`Transactions fetch failed: ${res.status}`);
  return res.json();
}

// -- Wrapped API Call --

export async function callWrappedAPI(
  provider: string,
  endpoint: string,
  body: object
) {
  const res = await locusRequest(`/wrapped/${provider}/${endpoint}`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Wrapped API call failed: ${res.status}`);
  return res.json();
}

// -- x402 Call --

export async function callX402(slug: string, body?: object) {
  const res = await locusRequest(`/x402/${slug}`, {
    method: "POST",
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`x402 call failed: ${res.status}`);
  return res.json();
}

// -- Checkout Session --

export async function createCheckoutSession(params: {
  amount: string;
  description: string;
  successUrl: string;
  cancelUrl: string;
  webhookUrl?: string;
  metadata?: Record<string, string>;
}) {
  const res = await locusRequest("/checkout/sessions", {
    method: "POST",
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(`Checkout creation failed: ${res.status}`);
  return res.json();
}

// -- Agent Checkout (Pay a session) --

export async function agentPayCheckout(sessionId: string) {
  // 1. Preflight
  const preflight = await locusRequest(
    `/checkout/agent/preflight/${sessionId}`
  );
  const { canPay, blockers } = await preflight.json();

  if (!canPay) {
    throw new Error(`Cannot pay: ${blockers?.join(", ")}`);
  }

  // 2. Pay
  const payment = await locusRequest(`/checkout/agent/pay/${sessionId}`, {
    method: "POST",
    body: JSON.stringify({}),
  });
  const { transactionId } = await payment.json();

  // 3. Poll for confirmation
  let status = "PENDING";
  let result;
  while (["PENDING", "QUEUED", "PROCESSING"].includes(status)) {
    await new Promise((r) => setTimeout(r, 2000));
    const check = await locusRequest(
      `/checkout/agent/payments/${transactionId}`
    );
    result = await check.json();
    status = result.status;
  }

  return result; // CONFIRMED, FAILED, or POLICY_REJECTED
}
```

### API Route: Balance (app/api/locus/balance/route.ts)

```typescript
import { NextResponse } from "next/server";
import { getBalance } from "@/lib/locus";

export async function GET() {
  try {
    const balance = await getBalance();
    return NextResponse.json(balance);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch balance" },
      { status: 500 }
    );
  }
}
```

### API Route: Send Payment (app/api/locus/send/route.ts)

```typescript
import { NextResponse } from "next/server";
import { sendUSDC, sendUSDCToEmail } from "@/lib/locus";

export async function POST(req: Request) {
  const { to, email, amount } = await req.json();

  try {
    let result;
    if (email) {
      result = await sendUSDCToEmail(email, amount);
    } else if (to) {
      result = await sendUSDC(to, amount);
    } else {
      return NextResponse.json(
        { error: "Provide 'to' (address) or 'email'" },
        { status: 400 }
      );
    }
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Payment failed" },
      { status: 500 }
    );
  }
}
```

### API Route: Create Checkout (app/api/locus/checkout/route.ts)

```typescript
import { NextResponse } from "next/server";
import { createCheckoutSession } from "@/lib/locus";

export async function POST(req: Request) {
  const body = await req.json();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    const session = await createCheckoutSession({
      amount: body.amount,
      description: body.description || "Payment",
      successUrl: `${appUrl}/checkout/success`,
      cancelUrl: `${appUrl}/checkout/cancel`,
      webhookUrl: `${appUrl}/api/webhooks/locus`,
      metadata: body.metadata,
    });
    return NextResponse.json(session);
  } catch (error) {
    return NextResponse.json(
      { error: "Checkout creation failed" },
      { status: 500 }
    );
  }
}
```

### Client Component: Checkout Page

```tsx
"use client";

import { useState } from "react";
import { LocusCheckout } from "@withlocus/checkout-react";

export default function CheckoutPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [paid, setPaid] = useState(false);

  async function createSession() {
    const res = await fetch("/api/locus/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: "5.00",
        description: "Premium access",
      }),
    });
    const data = await res.json();
    setSessionId(data.sessionId);
  }

  if (paid) {
    return <div>Payment confirmed! Thank you.</div>;
  }

  return (
    <div>
      {!sessionId ? (
        <button onClick={createSession}>Pay $5.00 USDC</button>
      ) : (
        <LocusCheckout
          sessionId={sessionId}
          mode="embedded"
          onSuccess={(data) => {
            console.log("Tx hash:", data.txHash);
            setPaid(true);
          }}
          onCancel={() => setSessionId(null)}
          onError={(err) => console.error(err.message)}
          style={{ minHeight: "700px", width: "100%" }}
        />
      )}
    </div>
  );
}
```

### Environment Variables (.env.local)

```bash
# Locus API
LOCUS_API_KEY=claw_dev_xxx...
LOCUS_API_BASE=https://beta-api.paywithlocus.com/api
LOCUS_WEBHOOK_SECRET=your_webhook_secret

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 17. Hackathon Judging Criteria

**The Synthesis -- Best Use of Locus ($3,000 total)**

| Place | Prize |
|-------|-------|
| 1st | $2,000 |
| 2nd | $500 |
| 3rd | $500 |

### Product Score (100 pts)
- Idea & fit: 20%
- **Locus integration depth: 40%** (highest weight!)
- UX: 20%
- Impact: 20%

### Technical Score (100 pts)
- Code quality: 30%
- Architecture: 30%
- Security: 25%
- Reliability: 15%

### Bonus Points For
- Checkout integration (highest priority)
- Pay-per-use marketplace usage (wrapped APIs)
- Spending controls as governance mechanism
- Auditability with reasoning logs
- Email escrow / subwallet innovation
- New vertical tools built on Locus
- Multi-capability composition (using multiple Locus features together)

### Disqualifying Factors
- No working Locus integration
- Custodial designs bypassing non-custodial architecture
- Uncontrolled agent spending without logging
- Fund handling security vulnerabilities
- Requiring manual agent account creation

---

## 18. Environment Endpoints

### Production

| Service | URL |
|---------|-----|
| API Base | `https://api.paywithlocus.com/api` |
| Dashboard | `https://app.paywithlocus.com` |
| Checkout | `https://checkout.paywithlocus.com` |
| Skill File | `https://paywithlocus.com/skill.md` |

### Beta (Use for Hackathon)

| Service | URL |
|---------|-----|
| API Base | `https://beta-api.paywithlocus.com/api` |
| Dashboard | `https://beta.paywithlocus.com` |
| Self-Register | `POST /api/register` |
| Skill File | `https://beta-api.paywithlocus.com/api/skills/skill.md` |
| Git Deploy | `https://x:API_KEY@git.buildwithlocus.com/{workspaceId}/{projectId}.git` |

### Key API Endpoints Summary

| Purpose | Method | Path |
|---------|--------|------|
| Check balance | GET | `/api/pay/balance` |
| Send USDC to address | POST | `/api/pay/send` |
| Send USDC to email | POST | `/api/pay/send-email` |
| Transaction history | GET | `/api/pay/transactions` |
| Call wrapped API | POST | `/api/wrapped/:provider/:endpoint` |
| Call x402 endpoint | POST | `/api/x402/:slug` |
| Agent self-register | POST | `/api/register` |
| Wallet status | GET | `/api/status` |
| Create checkout session | POST | `/api/checkout/sessions` |
| Checkout preflight | GET | `/api/checkout/agent/preflight/:sessionId` |
| Agent pay checkout | POST | `/api/checkout/agent/pay/:sessionId` |
| Check payment status | GET | `/api/checkout/agent/payments/:transactionId` |
| Payment history | GET | `/api/checkout/agent/payments` |
| Get session | GET | `/api/checkout/sessions/:sessionId` |
| Request credits | POST | `/api/gift-code-requests` |
| Redeem credits | POST | `/api/users/redeem-code` |

**All endpoints use base URL:** `https://beta-api.paywithlocus.com` (beta) or `https://api.paywithlocus.com` (production)

**All authenticated endpoints require:** `Authorization: Bearer claw_dev_xxx...`

**Rate limit:** 100 requests/minute
