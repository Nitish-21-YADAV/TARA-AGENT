import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { query } from '../db/client.js';

export const recurringSubscriptionsTool = createTool({
  id: 'detect_recurring_subscriptions',
  description: 'Find merchants that look like recurring subscriptions (similar amount and regular interval).',
  inputSchema: z.object({
    minOccurrences: z.number().default(3),
    dateRangeStart: z.string().optional(),
    dateRangeEnd: z.string().optional(),
  }),
  outputSchema: z.array(z.object({
    merchant: z.string(),
    occurrences: z.number(),
    avgAmount: z.number(),
    stdDev: z.number(),
    typicalIntervalDays: z.number(),
  })),
  execute: async ({ context }) => {
    const { minOccurrences, dateRangeStart, dateRangeEnd } = context;
    let where = `WHERE amount > 0 AND category != 'transfer'`;
    let params: any[] = [];
    if (dateRangeStart) {
      where += ` AND date >= $${params.length+1}`;
      params.push(dateRangeStart);
    }
    if (dateRangeEnd) {
      where += ` AND date <= $${params.length+1}`;
      params.push(dateRangeEnd);
    }
    // Find merchants with at least minOccurrences and low variance in amount
    const sql = `
      SELECT normalized_merchant as merchant, COUNT(*) as occurrences, AVG(amount) as avg_amount, STDDEV(amount) as stddev,
             EXTRACT(DAY FROM (MAX(date) - MIN(date)) / (COUNT(*) - 1)) as avg_interval_days
      FROM transactions
      ${where}
      GROUP BY normalized_merchant
      HAVING COUNT(*) >= $${params.length+1} AND STDDEV(amount) < AVG(amount) * 0.3
      ORDER BY occurrences DESC
    `;
    params.push(minOccurrences);
    const res = await query(sql, params);
    return res.rows.map(r => ({
      merchant: r.merchant,
      occurrences: Number(r.occurrences),
      avgAmount: Number(r.avg_amount),
      stdDev: Number(r.stddev),
      typicalIntervalDays: Math.round(r.avg_interval_days),
    }));
  },
});