import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { query } from '../db/client.js';

export const queryTransactionsTool = createTool({
  id: 'query_transactions',
  description: 'Query transactions with filters, aggregations, grouping.',
  inputSchema: z.object({
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    category: z.string().optional(),
    merchant: z.string().optional(),
    excludeTransfer: z.boolean().default(true),
    aggregate: z.enum(['sum', 'avg', 'count', 'list']).default('sum'),
    groupBy: z.enum(['category', 'merchant', 'month']).optional(),
    limit: z.number().optional(),
  }),
  outputSchema: z.any(),
  execute: async ({ context }) => {
    const { startDate, endDate, category, merchant, excludeTransfer, aggregate, groupBy, limit } = context;
    let where = [];
    let params: any[] = [];
    let paramIndex = 1;
    
    if (startDate) { where.push(`date >= $${paramIndex++}`); params.push(startDate); }
    if (endDate) { where.push(`date <= $${paramIndex++}`); params.push(endDate); }
    if (category) { where.push(`category = $${paramIndex++}`); params.push(category); }
    if (merchant) { 
      where.push(`normalized_merchant ILIKE $${paramIndex++}`); 
      params.push(`%${merchant.toLowerCase()}%`);
    }
    if (excludeTransfer) { where.push(`(category IS NULL OR category != 'transfer')`); }
    
    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
    
    if (aggregate === 'list') {
      let sql = `SELECT id, date, merchant, category, amount, memo FROM transactions ${whereClause} ORDER BY date DESC`;
      if (limit) sql += ` LIMIT $${paramIndex++}`;
      if (limit) params.push(limit);
      const res = await query(sql, params);
      return res.rows;
    }
    
    if (groupBy) {
      let groupCol = '';
      if (groupBy === 'category') groupCol = 'category';
      else if (groupBy === 'merchant') groupCol = 'normalized_merchant';
      else if (groupBy === 'month') groupCol = "DATE_TRUNC('month', date)";
      const sql = `SELECT ${groupCol} as group_key, SUM(amount) as total, AVG(amount) as avg, COUNT(*) as count
                   FROM transactions ${whereClause} GROUP BY ${groupCol} ORDER BY total DESC`;
      const res = await query(sql, params);
      return res.rows;
    }
    
    let aggFunc = 'SUM(amount)';
    if (aggregate === 'avg') aggFunc = 'AVG(amount)';
    if (aggregate === 'count') aggFunc = 'COUNT(*)';
    const sql = `SELECT ${aggFunc} as value FROM transactions ${whereClause}`;
    const res = await query(sql, params);
    return { value: Number(res.rows[0].value) };
  },
});