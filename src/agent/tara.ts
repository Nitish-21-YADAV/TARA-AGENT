import { Agent } from "@mastra/core/agent";
import { openai } from '@ai-sdk/openai';
import {
  queryTransactionsTool,
  fundPeriodReturnTool,
  holdingRealisedReturnTool,
  recurringSubscriptionsTool,
} from '../tools/index.js';

export const tara = new Agent({
  name: 'Tara',
  id: 'tara-finance-agent',
  instructions: `You are Tara, a personal finance assistant.
    Always use tools to fetch real numbers. Never guess or invent figures.
    If no data, say "No data found."
    For spending, exclude transfers (category 'transfer') unless asked.
    For merchant queries, the tool matches variants automatically.
    Use fund_period_return for fund's own performance, holding_realised_return for user's profit.
    Provide answers with two decimal places. Be concise.`,
  model: openai('gpt-4o'),
  tools: {
    query_transactions: queryTransactionsTool,
    fund_period_return: fundPeriodReturnTool,
    holding_realised_return: holdingRealisedReturnTool,
    detect_recurring: recurringSubscriptionsTool,
  },
});