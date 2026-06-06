import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { query } from '../db/client.js';

export const holdingRealisedReturnTool = createTool({
  id: 'holding_realised_return',
  description: 'Calculate user\'s realised return on fund holdings using latest NAV.',
  inputSchema: z.object({
    fundId: z.string().optional(),
  }),
  outputSchema: z.array(z.object({
    fundId: z.string(),
    fundName: z.string(),
    units: z.number(),
    purchaseNav: z.number(),
    currentNav: z.number(),
    invested: z.number(),
    currentValue: z.number(),
    returnPercent: z.number(),
    returnAbsolute: z.number(),
  })),
  execute: async ({ context }) => {
    const { fundId } = context;
    let where = '';
    let params: any[] = [];
    if (fundId) {
      where = 'WHERE fund_id = $1';
      params = [fundId];
    }
    const holdingsRes = await query(`SELECT * FROM holdings ${where}`, params);
    const results = [];
    for (const holding of holdingsRes.rows) {
      const navRes = await query(`SELECT nav FROM fund_nav WHERE fund_id = $1 ORDER BY date DESC LIMIT 1`, [holding.fund_id]);
      if (!navRes.rows.length) continue;
      const currentNav = navRes.rows[0].nav;
      const invested = holding.units * holding.purchase_nav;
      const currentValue = holding.units * currentNav;
      const returnAbsolute = currentValue - invested;
      const returnPercent = (returnAbsolute / invested) * 100;
      results.push({
        fundId: holding.fund_id,
        fundName: holding.fund_name,
        units: holding.units,
        purchaseNav: holding.purchase_nav,
        currentNav,
        invested,
        currentValue,
        returnPercent,
        returnAbsolute,
      });
    }
    return results;
  },
});