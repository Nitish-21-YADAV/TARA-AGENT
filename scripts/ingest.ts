import fs from 'fs';
import path from 'path';
import { query } from '../src/db/client.js';
import dotenv from 'dotenv';
dotenv.config();

function normalizeMerchant(merchant: string): string {
  let m = merchant.toLowerCase();
  m = m.replace(/\*order$/, '');
  m = m.replace(/\s+instamart$/, '');
  m = m.replace(/\s+bangalore$/, '');
  m = m.replace(/[^a-z0-9]/g, ' ');
  m = m.replace(/\s+/g, ' ').trim();
  const parts = m.split(' ');
  return parts.slice(0,2).join(' ');
}

async function ingest() {
  const dataDir = process.env.DATA_DIR;
  if (!dataDir) throw new Error('DATA_DIR env not set');
  
  const transactionsFile = path.join(dataDir, 'transactions.json');
  const fundsFile = path.join(dataDir, 'funds.json');
  const holdingsFile = path.join(dataDir, 'holdings.json');
  
  const transactions = JSON.parse(fs.readFileSync(transactionsFile, 'utf-8'));
  const funds = JSON.parse(fs.readFileSync(fundsFile, 'utf-8'));
  const holdings = JSON.parse(fs.readFileSync(holdingsFile, 'utf-8'));
  
  // Clear tables
  await query('TRUNCATE transactions, funds, fund_nav, holdings RESTART IDENTITY CASCADE');
  
  // Insert transactions
  for (const t of transactions) {
    const normalized = normalizeMerchant(t.merchant);
    await query(
      `INSERT INTO transactions (transaction_id, date, merchant, category, amount, currency, memo, normalized_merchant)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [t.id, t.date, t.merchant, t.category, t.amount, t.currency || 'INR', t.memo || '', normalized]
    );
  }
  
  // Insert funds and NAV history (note: nav array has "date" and "value")
  for (const fund of funds) {
    await query(`INSERT INTO funds (id, name, category) VALUES ($1, $2, $3)`, [fund.id, fund.name, fund.category]);
    for (const navPoint of fund.nav) {
      await query(`INSERT INTO fund_nav (fund_id, date, nav) VALUES ($1, $2, $3)`, [fund.id, navPoint.date, navPoint.value]);
    }
  }
  
  // Insert holdings
  for (const h of holdings) {
    await query(
      `INSERT INTO holdings (fund_id, fund_name, units, purchase_date, purchase_nav)
       VALUES ($1, $2, $3, $4, $5)`,
      [h.fund_id, h.fund_name, h.units, h.purchase_date, h.purchase_nav]
    );
  }
  
  console.log('Ingestion completed..............');
}

ingest().catch(console.error);