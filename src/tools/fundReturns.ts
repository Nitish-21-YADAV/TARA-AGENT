import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { query } from '../db/client.js';

export const fundPeriodReturnTool = createTool({
  id: 'fund_period_return',
  description: 'Calculate a fund\'s return between two dates based on NAV history.',
  inputSchema: z.object({
    fundId: z.string(),
    startDate: z.string(),
    endDate: z.string(),
  }),
  outputSchema: z.object({
    fundId: z.string(),
    startNav: z.number(),
    endNav: z.number(),
    returnPercent: z.number(),
  }),
  execute: async ({ context }) => {
    const { fundId, startDate, endDate } = context;
    const navQuery = `
      SELECT date, nav FROM fund_nav
      WHERE fund_id = $1 AND date BETWEEN $2 AND $3
      ORDER BY date ASC
    `;
    const res = await query(navQuery, [fundId, startDate, endDate]);
    if (res.rows.length < 2) throw new Error('Not enough NAV points');
    const startNav = res.rows[0].nav;
    const endNav = res.rows[res.rows.length-1].nav;
    const returnPercent = ((endNav - startNav) / startNav) * 100;
    return { fundId, startNav, endNav, returnPercent };
  },
});