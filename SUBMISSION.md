# Kartein — Synthesis Hackathon Submission

## Submission URL
https://synthesis.devfolio.co

## Project Name
Kartein

## Tagline (< 80 chars)
Programmable spending firewall for autonomous AI agents

## Description (for submission form)

Kartein is a policy enforcement layer that sits between AI agents and the blockchain. Every transaction is validated against 8 configurable rules — per-transaction limits, daily caps, recipient whitelists, blocked addresses, category budgets, time restrictions, and emergency freeze — before it reaches the chain.

**The problem:** AI agents are making autonomous payments with zero spending controls. One prompt injection drains your wallet. No limits. No audit trail. No kill switch.

**Our solution:** A programmable trust layer. Each agent operates within defined boundaries. The policy engine enforces 8 sequential checks on every transaction. Trust isn't assumed — it's verified, on every single payment.

**Key features:**
- Agent Terminal — type natural language commands ("Buy $50 compute from AWS"), watch the policy engine approve or block in real-time
- Guided Demo — 14-step scripted narrative demonstrating all policy checks
- Real on-chain settlement — approved transactions create real Solana devnet transfers with Explorer links
- Multi-chain — Solana devnet + Base mainnet via Locus
- Kill switch — freeze any agent instantly
- 23 unit tests covering all 8 policy checks

## Links

- **Live Demo**: https://sol-opal-rho.vercel.app
- **GitHub**: https://github.com/kushwahaamar-dev/kartein
- **Demo Video**: [Upload kartein-demo-final.mp4 from Desktop to YouTube/Loom first]

## Tracks to Select

- [ ] Synthesis Open Track ($28K pool)
- [ ] Agents That Pay (Locus)
- [ ] Agents That Trust
- [ ] Agents That Cooperate
- [ ] Agents That Keep Secrets

## Tech Stack (for submission form)

- Next.js 16, React 19, TypeScript
- Tailwind CSS, shadcn/ui, Framer Motion, Recharts
- Zustand (state management)
- @solana/web3.js, @solana/spl-token (Solana devnet)
- viem (Base/Ethereum)
- Locus Payment API (Base mainnet)
- Vitest (23 unit tests)
- Vercel (deployment)

## Agent Framework
Claude Code

## Tools Used
Claude Code, Playwright (testing + demo video), Edge TTS (voiceover)

## How It Aligns with Synthesis Values

### Agents That Pay
AI agents make autonomous payments via x402. Kartein validates every transaction against programmable policies before settlement. Integration with Locus payment infrastructure on Base provides USDC spending controls with full audit trails.

### Agents That Trust
Trust is programmable. Each agent operates within defined boundaries — spending limits, approved recipients, time windows. The policy engine enforces 8 sequential trust checks on every transaction.

### Agents That Cooperate
Multiple agents share a managed vault with individual budgets. One agent's limits don't affect another. Cooperative spending with individual accountability.

### Agents That Keep Secrets
Agent wallet keys are isolated per-agent and never exposed cross-boundary. Policy rules act as access control — agents can only interact with approved endpoints.

## Steps to Submit

1. Go to https://synthesis.devfolio.co
2. Log in / Register
3. Click "Submit Project"
4. Fill in project name: "Kartein"
5. Add tagline, description (above)
6. Add GitHub link: https://github.com/kushwahaamar-dev/kartein
7. Add live demo: https://sol-opal-rho.vercel.app
8. Upload demo video (from ~/Desktop/kartein-demo-final.mp4)
9. Select tracks (all 5 listed above)
10. Fill in tech stack
11. Submit
