# Kartein

**The spending firewall for autonomous AI agents on Solana.**

Kartein is a programmable spending control layer that sits between AI agents and the Solana blockchain. Every transaction is validated against configurable policies — per-transaction limits, daily caps, recipient whitelists, time restrictions, and category budgets — before it reaches the chain.

Built at [Sol Hack3rs 2026](https://www.solhack3rs.com/).

## The Problem

AI agents are being deployed with autonomous spending capabilities, but there are zero on-chain controls:
- No per-transaction limits
- No daily spending caps
- No recipient whitelists
- No audit trail of *why* money was spent
- No kill switch when an agent goes rogue

## How Kartein Works

```
Agent → x402 Payment Request → Kartein Policy Engine → Approve/Block → Solana
```

### Five-Layer Architecture

| Layer | Function |
|-------|----------|
| **Vault** | Secure USDC deposit pool with per-agent budget isolation |
| **Policy Engine** | 8 programmable checks: frozen status, per-tx limit, daily cap, total budget, whitelist, blocklist, category limits, time restrictions |
| **x402 Proxy** | Intercepts HTTP 402 payment requests before settlement |
| **AI Monitor** | Anomaly detection on spending patterns |
| **Dashboard** | Real-time monitoring with kill switch and full audit trail |

### Policy Checks (8 sequential validations)

1. Agent frozen status
2. Per-transaction amount limit
3. Daily spending cap
4. Total budget remaining
5. Recipient whitelist validation
6. Blocked recipient check
7. Category spending limits
8. Time window restrictions

## Tech Stack

- **Blockchain**: Solana (devnet)
- **Protocol**: x402 (HTTP 402 payment standard)
- **Frontend**: Next.js 16, React 19, TypeScript
- **UI**: Tailwind CSS, shadcn/ui, Framer Motion, Recharts
- **State**: Zustand
- **Solana**: @solana/web3.js, @solana/spl-token
- **Deployment**: Vercel

## Features

- **Real-time transaction feed** — Watch approved and blocked transactions as they happen
- **Policy engine** — 8 configurable checks per transaction
- **Kill switch** — Freeze any agent or all agents instantly
- **Devnet wallet** — Built-in Solana devnet wallet with SOL airdrop
- **On-chain settlement** — Approved transactions create real Solana devnet transfers
- **Spending analytics** — Cumulative spending charts with approved/blocked breakdown
- **Agent management** — Per-agent budgets, policies, and status controls

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
git clone https://github.com/kushwahaamar-dev/kartein.git
cd kartein
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

## Live Demo

**[kartein.vercel.app](https://sol-opal-rho.vercel.app)**

1. Click "Launch Dashboard"
2. Click "Start" on the demo controller
3. Watch the policy engine approve and block transactions in real-time
4. Try freezing an agent — all its transactions will be blocked
5. Request a SOL airdrop to enable on-chain settlement

## API

### Policy Check

```bash
POST /api/policy
Content-Type: application/json

{
  "agent": { ... },
  "amount": 10.00,
  "recipient": "7xKX...gAsU",
  "category": "compute"
}
```

Returns:
```json
{
  "approved": false,
  "violation": "max_per_transaction",
  "message": "Transaction of $10.00 exceeds per-transaction limit of $5.00",
  "details": { ... }
}
```

### Health Check

```bash
GET /api/health
```

## Architecture

```
┌─────────────────────────────────────────────────┐
│                    KARTEIN                        │
│                                                  │
│  ┌──────────────────────────────────────────┐    │
│  │  Policy Engine (8 sequential checks)      │    │
│  │  ├── Agent status (frozen?)               │    │
│  │  ├── Per-transaction limit                │    │
│  │  ├── Daily spending cap                   │    │
│  │  ├── Total budget check                   │    │
│  │  ├── Recipient whitelist                  │    │
│  │  ├── Blocked recipient check              │    │
│  │  ├── Category limits                      │    │
│  │  └── Time window restrictions             │    │
│  └──────────────────────────────────────────┘    │
│                                                  │
│  ┌──────────────┐  ┌───────────────────────┐    │
│  │  Dashboard    │  │  Solana Devnet        │    │
│  │  ├── Feed     │  │  ├── SOL Airdrop      │    │
│  │  ├── Charts   │  │  ├── Real Transfers   │    │
│  │  ├── Agents   │  │  └── Explorer Links   │    │
│  │  └── Kill SW  │  └───────────────────────┘    │
│  └──────────────┘                                │
└─────────────────────────────────────────────────┘
```

## License

MIT

---

Built with conviction at Sol Hack3rs Global Hackathon 2026.
