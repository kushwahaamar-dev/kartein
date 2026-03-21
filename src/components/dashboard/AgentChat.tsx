'use client';

import { useState, useCallback } from 'react';
import { Terminal, Send, ChevronDown, Check, ShieldAlert, Zap } from 'lucide-react';
import { useStore } from '@/lib/store';
import { checkPolicy } from '@/lib/policy-engine';
import type { PolicyCheckResult } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

// Mirror of DEMO_RECIPIENTS from store — keep in sync
const DEMO_RECIPIENTS = [
  { address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', label: 'OpenAI API' },
  { address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', label: 'Anthropic API' },
  { address: '3Kh9aCNfNiyUriJkFE2dZWpQ1QgP5xkMxgS5th1Cv4rH', label: 'Pinecone DB' },
  { address: '5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG', label: 'AWS Compute' },
  { address: 'DRpbCBMxVnDK7maPM5tGv6MvB3v1sRMC86PZ8okm21hy', label: 'Replicate API' },
  { address: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH', label: 'Unknown Wallet' },
];

const EXAMPLE_COMMANDS = [
  { label: 'Buy $5 API from OpenAI', command: 'Buy $5 of API calls from OpenAI' },
  { label: '$500 AWS compute', command: 'Buy $500 of compute from AWS' },
  { label: '$10 to unknown wallet', command: 'Send $10 to unknown wallet' },
  { label: '$1 suspicious service', command: 'Buy $1 of suspicious services' },
  { label: '$0.50 Pinecone query', command: 'Query $0.50 of data from Pinecone' },
  { label: '$3 Claude API', command: 'Send $3 to Claude for inference' },
];

function parseCommand(input: string): { amount: number; recipientIndex: number; category: string } | null {
  const lower = input.toLowerCase();

  // Extract amount
  const amountMatch = lower.match(/\$?([\d.]+)/);
  const amount = amountMatch ? parseFloat(amountMatch[1]) : null;
  if (!amount || amount <= 0) return null;

  // Map recipient keywords
  let recipientIndex = 0; // default: OpenAI
  if (lower.includes('openai') || lower.includes('gpt') || lower.includes('chatgpt')) recipientIndex = 0;
  else if (lower.includes('anthropic') || lower.includes('claude')) recipientIndex = 1;
  else if (lower.includes('pinecone') || lower.includes('vector') || lower.includes('database')) recipientIndex = 2;
  else if (lower.includes('aws') || lower.includes('compute') || lower.includes('gpu') || lower.includes('server')) recipientIndex = 3;
  else if (lower.includes('replicate') || lower.includes('model') || lower.includes('inference')) recipientIndex = 4;
  else if (lower.includes('unknown') || lower.includes('random') || lower.includes('suspicious')) recipientIndex = 5;

  // Map category
  let category = 'api';
  if (lower.includes('compute') || lower.includes('gpu') || lower.includes('server') || lower.includes('infrastructure')) category = 'compute';
  else if (lower.includes('data') || lower.includes('database') || lower.includes('vector') || lower.includes('storage')) category = 'data';
  else if (lower.includes('suspicious') || lower.includes('unknown') || lower.includes('hack') || lower.includes('drain')) category = 'suspicious';
  else if (lower.includes('service') || lower.includes('subscription')) category = 'services';

  return { amount, recipientIndex, category };
}

function violationLabel(violation: string): string {
  switch (violation) {
    case 'max_per_transaction': return 'Per-TX Limit';
    case 'daily_cap_exceeded': return 'Daily Cap';
    case 'unauthorized_recipient': return 'Unauthorized Recipient';
    case 'time_restriction': return 'Time Restriction';
    case 'agent_frozen': return 'Agent Frozen';
    case 'category_limit': return 'Category Limit';
    default: return violation;
  }
}

interface ChatResult {
  input: string;
  agentName: string;
  recipientLabel: string;
  amount: number;
  category: string;
  result: PolicyCheckResult;
  timestamp: string;
}

export function AgentChat() {
  const agents = useStore((s) => s.agents);
  const [input, setInput] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState(agents[0]?.id ?? 'agent-1');
  const [results, setResults] = useState<ChatResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAgentDropdown, setShowAgentDropdown] = useState(false);

  const selectedAgent = agents.find((a) => a.id === selectedAgentId) ?? agents[0];

  const executeCommand = useCallback(
    (commandText: string) => {
      if (!commandText.trim() || !selectedAgent) return;

      const parsed = parseCommand(commandText);
      if (!parsed) {
        // Show a parse-error result
        const errorResult: ChatResult = {
          input: commandText,
          agentName: selectedAgent.name,
          recipientLabel: '---',
          amount: 0,
          category: '---',
          result: {
            approved: false,
            message: 'Could not parse command. Try something like "Buy $5 of API from OpenAI".',
            details: {
              requestedAmount: 0,
              currentDailySpent: selectedAgent.dailySpent,
              dailyCap: selectedAgent.policy.dailyCap,
              maxPerTx: selectedAgent.policy.maxPerTransaction,
              remainingBudget: selectedAgent.budget - selectedAgent.spent,
            },
          },
          timestamp: new Date().toISOString(),
        };
        setResults((prev) => [errorResult, ...prev]);
        setInput('');
        return;
      }

      setIsProcessing(true);

      const recipientInfo = DEMO_RECIPIENTS[parsed.recipientIndex];
      const policyResult = checkPolicy(selectedAgent, parsed.amount, recipientInfo.address, parsed.category);

      const chatResult: ChatResult = {
        input: commandText,
        agentName: selectedAgent.name,
        recipientLabel: recipientInfo.label,
        amount: parsed.amount,
        category: parsed.category,
        result: policyResult,
        timestamp: new Date().toISOString(),
      };

      // If approved, add to the global transaction feed
      if (policyResult.approved) {
        const placeholderSig = Array.from({ length: 88 }, () =>
          'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789'[Math.floor(Math.random() * 58)]
        ).join('');

        const tx = {
          id: uuidv4(),
          agentId: selectedAgent.id,
          agentName: selectedAgent.name,
          amount: parsed.amount,
          recipient: recipientInfo.address,
          recipientLabel: recipientInfo.label,
          category: parsed.category,
          status: 'approved' as const,
          violation: undefined,
          violationMessage: undefined,
          timestamp: new Date().toISOString(),
          txSignature: placeholderSig,
          x402RequestId: uuidv4(),
          metadata: { onChain: undefined, source: 'agent-chat' },
        };

        useStore.setState((state) => ({
          transactions: [tx, ...state.transactions],
          agents: state.agents.map((a) => {
            if (a.id !== selectedAgent.id) return a;
            return {
              ...a,
              spent: Math.round((a.spent + parsed.amount) * 100) / 100,
              dailySpent: Math.round((a.dailySpent + parsed.amount) * 100) / 100,
              transactionCount: a.transactionCount + 1,
            };
          }),
        }));
      } else {
        // Blocked: still track it
        const tx = {
          id: uuidv4(),
          agentId: selectedAgent.id,
          agentName: selectedAgent.name,
          amount: parsed.amount,
          recipient: recipientInfo.address,
          recipientLabel: recipientInfo.label,
          category: parsed.category,
          status: 'blocked' as const,
          violation: policyResult.violation,
          violationMessage: policyResult.message,
          timestamp: new Date().toISOString(),
          txSignature: undefined,
          x402RequestId: uuidv4(),
          metadata: { source: 'agent-chat' },
        };

        useStore.setState((state) => ({
          transactions: [tx, ...state.transactions],
          agents: state.agents.map((a) => {
            if (a.id !== selectedAgent.id) return a;
            return {
              ...a,
              transactionCount: a.transactionCount + 1,
              blockedCount: a.blockedCount + 1,
            };
          }),
        }));
      }

      // Brief visual delay for processing feel
      setTimeout(() => {
        setResults((prev) => [chatResult, ...prev]);
        setIsProcessing(false);
        setInput('');
      }, 300);
    },
    [selectedAgent],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(input);
  };

  const handleChipClick = (command: string) => {
    setInput(command);
    executeCommand(command);
  };

  return (
    <div className="rounded-xl bg-white ring-1 ring-zinc-950/[0.06]">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-zinc-100 px-5 py-3">
        <Terminal className="h-4 w-4 text-zinc-400" />
        <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
          Agent Terminal
        </span>
        <span className="ml-auto text-[10px] text-zinc-300">
          natural language policy tester
        </span>
      </div>

      {/* Body */}
      <div className="px-5 py-4 space-y-4">
        {/* Agent selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowAgentDropdown(!showAgentDropdown)}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ring-1 ring-zinc-950/[0.08] transition-colors hover:bg-zinc-50"
          >
            <div className="flex items-center gap-2">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  selectedAgent?.status === 'active'
                    ? 'bg-emerald-500'
                    : selectedAgent?.status === 'frozen'
                      ? 'bg-blue-500'
                      : 'bg-zinc-300'
                }`}
              />
              <span className="font-medium text-zinc-950">{selectedAgent?.name}</span>
              <span className="text-zinc-400">({selectedAgent?.id})</span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
          </button>

          {showAgentDropdown && (
            <div className="absolute left-0 right-0 top-full z-10 mt-1 rounded-lg bg-white py-1 shadow-lg ring-1 ring-zinc-950/[0.08]">
              {agents.map((agent) => (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => {
                    setSelectedAgentId(agent.id);
                    setShowAgentDropdown(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-zinc-50"
                >
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${
                      agent.status === 'active'
                        ? 'bg-emerald-500'
                        : agent.status === 'frozen'
                          ? 'bg-blue-500'
                          : 'bg-zinc-300'
                    }`}
                  />
                  <span className="font-medium text-zinc-950">{agent.name}</span>
                  <span className="text-zinc-400 text-xs">
                    ${agent.policy.maxPerTransaction}/tx, ${agent.policy.dailyCap}/day
                  </span>
                  {agent.id === selectedAgentId && (
                    <Check className="ml-auto h-3.5 w-3.5 text-zinc-950" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Input form */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell an agent what to do..."
            disabled={isProcessing}
            className="flex-1 rounded-lg border-0 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 ring-1 ring-zinc-950/[0.06] focus:ring-2 focus:ring-zinc-950/20 focus:outline-none disabled:opacity-50 transition-shadow"
          />
          <button
            type="submit"
            disabled={isProcessing || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-medium text-white active:translate-y-px disabled:opacity-40 disabled:active:translate-y-0 transition-opacity"
          >
            {isProcessing ? (
              <Zap className="h-3.5 w-3.5 animate-pulse" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            {isProcessing ? 'Checking...' : 'Send'}
          </button>
        </form>

        {/* Suggestion chips */}
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLE_COMMANDS.map((ex) => (
            <button
              key={ex.command}
              type="button"
              onClick={() => handleChipClick(ex.command)}
              disabled={isProcessing}
              className="rounded-full px-2.5 py-1 text-[11px] font-medium text-zinc-500 ring-1 ring-zinc-950/[0.08] transition-colors hover:bg-zinc-50 hover:text-zinc-700 active:translate-y-px disabled:opacity-40"
            >
              {ex.label}
            </button>
          ))}
        </div>

        {/* Results area */}
        {results.length > 0 && (
          <div className="space-y-3 border-t border-zinc-100 pt-4">
            {results.map((r, i) => (
              <div
                key={`${r.timestamp}-${i}`}
                className={`rounded-lg p-4 ring-1 transition-all ${
                  r.result.approved
                    ? 'bg-emerald-50/50 ring-emerald-500/20'
                    : 'bg-red-50/50 ring-red-500/20'
                }`}
              >
                {/* Command echo */}
                <div className="mb-2 flex items-start gap-2">
                  <span className="shrink-0 font-mono text-[10px] text-zinc-400 mt-0.5">&gt;</span>
                  <span className="text-sm text-zinc-600">{r.input}</span>
                </div>

                {/* Result badge + message */}
                <div className="flex items-start gap-2 mb-3">
                  {r.result.approved ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500 px-2 py-0.5 text-[11px] font-semibold text-white">
                      <Check className="h-3 w-3" />
                      APPROVED
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md bg-red-500 px-2 py-0.5 text-[11px] font-semibold text-white">
                      <ShieldAlert className="h-3 w-3" />
                      BLOCKED
                    </span>
                  )}
                  <span className="text-xs text-zinc-600 leading-relaxed">{r.result.message}</span>
                </div>

                {/* Detail grid */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-4">
                  <Detail label="Agent" value={r.agentName} />
                  <Detail label="Amount" value={`$${r.amount.toFixed(2)}`} />
                  <Detail label="Recipient" value={r.recipientLabel} />
                  <Detail label="Category" value={r.category} />
                </div>

                {/* Policy details */}
                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-zinc-200/60 pt-2 sm:grid-cols-4">
                  <Detail
                    label="Max/TX"
                    value={`$${r.result.details.maxPerTx.toFixed(2)}`}
                    highlight={r.result.violation === 'max_per_transaction'}
                  />
                  <Detail
                    label="Daily Spent"
                    value={`$${r.result.details.currentDailySpent.toFixed(2)}`}
                  />
                  <Detail
                    label="Daily Cap"
                    value={`$${r.result.details.dailyCap.toFixed(2)}`}
                    highlight={r.result.violation === 'daily_cap_exceeded'}
                  />
                  <Detail
                    label="Remaining"
                    value={`$${r.result.details.remainingBudget.toFixed(2)}`}
                  />
                </div>

                {/* Violation type badge */}
                {r.result.violation && (
                  <div className="mt-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-700">
                      Violation: {violationLabel(r.result.violation)}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
        {label}
      </span>
      <p
        className={`text-xs font-medium ${
          highlight ? 'text-red-600' : 'text-zinc-700'
        }`}
      >
        {value}
      </p>
    </div>
  );
}
