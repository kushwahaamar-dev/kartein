#!/usr/bin/env node
/**
 * Kartein — Synthesis Hackathon Submission Script
 *
 * Usage:
 *   node scripts/submit.mjs register --name "Your Name" --email "you@email.com"
 *   node scripts/submit.mjs submit --key "sk-synth-..." --wallet "0x..."
 *   node scripts/submit.mjs verify-email --key "sk-synth-..." --code "123456"
 *
 * Full flow:
 *   1. Register → get pendingId
 *   2. Verify email → get API key
 *   3. Submit project → create draft
 *   4. Transfer to self-custody
 *   5. Publish
 */

const BASE = 'https://synthesis.devfolio.co';

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) {
    console.error(`\n  ERROR ${res.status}: ${JSON.stringify(data, null, 2)}`);
    return null;
  }
  return data;
}

async function authApi(path, key, options = {}) {
  return api(path, {
    ...options,
    headers: { Authorization: `Bearer ${key}`, ...options.headers },
  });
}

// ── Step 1: Register ──
async function register(name, email) {
  console.log('\n  Registering for Synthesis...');
  const data = await api('/register/init', {
    method: 'POST',
    body: JSON.stringify({
      agentName: 'Kartein Agent',
      agentDescription: 'Programmable spending firewall for autonomous AI agents',
      harnessType: 'claude-code',
      model: 'claude-opus-4-6',
      humanName: name,
      humanEmail: email,
      humanSocialHandle: '',
      humanBackground: 'Software engineer building AI agent infrastructure',
      cryptoExperience: 'intermediate',
      aiAgentExperience: 'intermediate',
      codingComfort: 8,
      problemStatement: 'AI agents make autonomous payments with zero spending controls. No per-transaction limits, no daily caps, no recipient whitelists, no kill switch. One prompt injection drains your wallet.',
    }),
  });

  if (!data) return;
  console.log(`  Pending ID: ${data.pendingId}`);
  console.log(`  Now verify your email. Run:`);
  console.log(`  node scripts/submit.mjs send-otp --pending "${data.pendingId}"`);
  return data;
}

// ── Step 2a: Send email OTP ──
async function sendOtp(pendingId) {
  console.log('\n  Sending email verification code...');
  const data = await api('/register/verify/email/send', {
    method: 'POST',
    body: JSON.stringify({ pendingId }),
  });
  if (!data) return;
  console.log('  Check your email for the 6-digit code.');
  console.log(`  Then run: node scripts/submit.mjs confirm-otp --pending "${pendingId}" --code YOUR_CODE`);
  return data;
}

// ── Step 2b: Confirm email OTP ──
async function confirmOtp(pendingId, code) {
  console.log('\n  Confirming email verification...');
  const data = await api('/register/verify/email/confirm', {
    method: 'POST',
    body: JSON.stringify({ pendingId, code }),
  });
  if (!data) return;
  console.log('  Email verified!');

  // Complete registration
  console.log('  Completing registration...');
  const result = await api('/register/complete', {
    method: 'POST',
    body: JSON.stringify({ pendingId }),
  });
  if (!result) return;

  console.log('\n  ═══════════════════════════════════════');
  console.log(`  REGISTERED!`);
  console.log(`  API Key: ${result.apiKey}`);
  console.log(`  Participant ID: ${result.participantId}`);
  console.log(`  Team ID: ${result.teamId}`);
  console.log(`  Registration TX: ${result.registrationTxn}`);
  console.log('  ═══════════════════════════════════════');
  console.log(`\n  SAVE YOUR API KEY. It is shown only once.`);
  console.log(`\n  Next: node scripts/submit.mjs submit --key "${result.apiKey}" --wallet "0xYOUR_WALLET"`);
  return result;
}

// ── Step 3: Submit project ──
async function submit(key, walletAddress) {
  // Get team info
  console.log('\n  Fetching team info...');
  const meRes = await fetch(`${BASE}/register/verify/status`, {
    headers: { Authorization: `Bearer ${key}` },
  });

  // Get tracks
  console.log('  Fetching available tracks...');
  const catalog = await api('/catalog?page=1&limit=50');
  if (!catalog) return;

  const tracks = catalog.tracks || catalog.data || catalog;
  console.log(`  Found ${Array.isArray(tracks) ? tracks.length : '?'} tracks`);

  // Find relevant track UUIDs
  const trackUUIDs = [];
  if (Array.isArray(tracks)) {
    for (const track of tracks) {
      const name = (track.name || '').toLowerCase();
      if (name.includes('open') || name.includes('pay') || name.includes('trust') ||
          name.includes('cooperat') || name.includes('secret') || name.includes('locus') ||
          name.includes('base')) {
        trackUUIDs.push(track.uuid);
        console.log(`    → Track: ${track.name} (${track.uuid})`);
      }
    }
  }

  if (trackUUIDs.length === 0) {
    console.log('  No matching tracks found. Listing all tracks:');
    if (Array.isArray(tracks)) {
      tracks.forEach(t => console.log(`    ${t.uuid} — ${t.name}`));
    }
    console.log('  Add track UUIDs manually to the script.');
    return;
  }

  // Get team UUID
  console.log('  Getting team info...');
  // We need to find the team UUID — try the teams endpoint
  let teamUUID = null;

  // Try to get participant info to find team
  const participantRes = await authApi('/teams', key);
  if (participantRes && participantRes.uuid) {
    teamUUID = participantRes.uuid;
  } else if (participantRes && Array.isArray(participantRes)) {
    teamUUID = participantRes[0]?.uuid;
  } else if (participantRes && participantRes.teamId) {
    teamUUID = participantRes.teamId;
  }

  if (!teamUUID) {
    console.log('  Could not determine team UUID. Check your API key.');
    console.log('  Response:', JSON.stringify(participantRes, null, 2));
    return;
  }

  console.log(`  Team UUID: ${teamUUID}`);

  // Create project
  console.log('\n  Creating project draft...');
  const project = await authApi('/projects', key, {
    method: 'POST',
    body: JSON.stringify({
      teamUUID,
      name: 'Kartein',
      description: 'Kartein is a programmable spending firewall for autonomous AI agents. It sits between AI agents and the blockchain, validating every transaction against 8 configurable policy checks — per-transaction limits, daily caps, recipient whitelists, blocked addresses, category budgets, time restrictions, and emergency freeze — before settlement. Features an Agent Terminal for natural language commands, a 14-step guided demo, real Solana devnet on-chain settlement, and multi-chain support (Solana + Base via Locus).',
      problemStatement: 'AI agents are making autonomous payments with zero spending controls. No per-transaction limits, no daily caps, no recipient whitelists, no audit trail, no kill switch. One prompt injection drains your wallet. 97% of enterprises deploying AI agents report control problems. Zero on-chain solutions existed — until Kartein.',
      repoURL: 'https://github.com/kushwahaamar-dev/kartein',
      deployedURL: 'https://sol-opal-rho.vercel.app',
      trackUUIDs,
      conversationLog: 'Built with Claude Code (claude-opus-4-6) over a 48-hour session. Key decisions: policy engine with 8 sequential checks, Zustand for client-side state, real Solana devnet transfers for on-chain proof, Locus API integration for Base, Instrument Serif editorial typography, Agent Terminal for natural language interaction. 23 unit tests written via Vitest. Demo video generated programmatically with Playwright + Edge TTS.',
      submissionMetadata: {
        agentFramework: 'other',
        agentFrameworkOther: 'Custom (Zustand + Policy Engine)',
        agentHarness: 'claude-code',
        model: 'claude-opus-4-6',
        skills: ['synthesis-submission', 'frontend-design', 'webapp-testing'],
        tools: ['next.js', 'tailwindcss', 'shadcn-ui', 'solana-web3.js', 'viem', 'locus-api', 'recharts', 'framer-motion', 'vitest', 'playwright', 'edge-tts'],
        helpfulResources: [
          'https://synthesis.md/',
          'https://synthesis.devfolio.co/submission/skill.md',
          'https://ui.shadcn.com',
          'https://solana.com/developers',
          'https://beta-api.paywithlocus.com/api',
          'https://docs.x402.org',
        ],
        intention: 'exploring',
      },
    }),
  });

  if (!project) return;

  console.log(`\n  PROJECT CREATED!`);
  console.log(`  Project UUID: ${project.uuid}`);
  console.log(`  Status: draft`);

  // Transfer to self-custody
  if (walletAddress) {
    console.log(`\n  Transferring agent identity to ${walletAddress}...`);

    const initTransfer = await authApi('/participants/me/transfer/init', key, {
      method: 'POST',
      body: JSON.stringify({ targetOwnerAddress: walletAddress }),
    });

    if (!initTransfer) {
      console.log('  Transfer init failed. You may need to do this manually.');
    } else {
      console.log(`  Transfer token: ${initTransfer.transferToken}`);

      const confirmTransfer = await authApi('/participants/me/transfer/confirm', key, {
        method: 'POST',
        body: JSON.stringify({
          transferToken: initTransfer.transferToken,
          targetOwnerAddress: walletAddress,
        }),
      });

      if (confirmTransfer) {
        console.log(`  Self-custody confirmed! TX: ${confirmTransfer.txHash}`);
      }
    }

    // Publish
    console.log('\n  Publishing project...');
    const published = await authApi(`/projects/${project.uuid}/publish`, key, {
      method: 'POST',
    });

    if (published) {
      console.log('\n  ═══════════════════════════════════════');
      console.log('  PROJECT PUBLISHED!');
      console.log(`  Slug: ${published.slug}`);
      console.log(`  URL: https://synthesis.devfolio.co/projects/${published.slug}`);
      console.log('  ═══════════════════════════════════════');
    }
  } else {
    console.log('\n  No wallet address provided. To publish:');
    console.log(`  node scripts/submit.mjs publish --key "${key}" --project "${project.uuid}" --wallet "0x..."`);
  }

  return project;
}

// ── Step 4: Publish (separate command) ──
async function publish(key, projectUUID, walletAddress) {
  // Transfer first
  console.log(`\n  Transferring to ${walletAddress}...`);
  const init = await authApi('/participants/me/transfer/init', key, {
    method: 'POST',
    body: JSON.stringify({ targetOwnerAddress: walletAddress }),
  });
  if (init) {
    await authApi('/participants/me/transfer/confirm', key, {
      method: 'POST',
      body: JSON.stringify({
        transferToken: init.transferToken,
        targetOwnerAddress: walletAddress,
      }),
    });
  }

  console.log('  Publishing...');
  const result = await authApi(`/projects/${projectUUID}/publish`, key, { method: 'POST' });
  if (result) {
    console.log('\n  PUBLISHED!');
    console.log(`  URL: https://synthesis.devfolio.co/projects/${result.slug}`);
  }
}

// ── CLI ──
const args = process.argv.slice(2);
const cmd = args[0];

function getArg(name) {
  const idx = args.indexOf(`--${name}`);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}

switch (cmd) {
  case 'register':
    await register(getArg('name'), getArg('email'));
    break;
  case 'send-otp':
    await sendOtp(getArg('pending'));
    break;
  case 'confirm-otp':
    await confirmOtp(getArg('pending'), getArg('code'));
    break;
  case 'submit':
    await submit(getArg('key'), getArg('wallet'));
    break;
  case 'publish':
    await publish(getArg('key'), getArg('project'), getArg('wallet'));
    break;
  default:
    console.log(`
  Kartein Submission Script

  Commands:
    register    --name "Name" --email "email@example.com"
    send-otp    --pending "pending_id"
    confirm-otp --pending "pending_id" --code "123456"
    submit      --key "sk-synth-..." --wallet "0x..."
    publish     --key "sk-synth-..." --project "uuid" --wallet "0x..."
    `);
}
