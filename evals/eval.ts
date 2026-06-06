import axios from 'axios';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

// Test cases: har question ke liye expected keyword/pattern ya custom validation function
const testCases = [
  // 1. Single lookup – food spend
  { q: "How much did I spend on food in March 2025 after refunds?", contains: ["food", "March", "2025"] },

  // 2. Top merchants
  { q: "What were my top 5 merchants by net spend between January and March 2025?", validate: (ans: string) => /\d/.test(ans) && ans.split(',').length >= 3 },

  // 3. Category comparison & growth
  { q: "Compare my food and travel spending month by month. Which grew faster?", validate: (ans: string) => /food|travel|grew|faster/i.test(ans) },

  // 4. Merchant alias (Swiggy variants)
  { q: "How much did I spend on Swiggy, including Swiggy Instamart and SWIGGY orders?", validate: (ans: string) => /swiggy/i.test(ans) && /\d/.test(ans) },

  // 5. Transfers excluded
  { q: "Ignore transfers. What was my total actual spending in Q1 2025?", validate: (ans: string) => /[\d,]+/.test(ans) },

  // 6. Recurring subscriptions detection
  { q: "Which transactions look like recurring subscriptions?", validate: (ans: string) => ans.length > 10 && (ans.includes('Netflix') || ans.includes('Spotify') || ans.includes('subscription')) },

  // 7. No-data case
  { q: "Do I have any data for rent in April 2025?", validate: (ans: string) => /no|not|none|no data/i.test(ans) || ans.includes('rent') },

  // 8. Fund period return (fund only)
  { q: "What was Saffron Bluechip Equity Fund's return from 2024-01-01 to 2025-01-01?", validate: (ans: string) => /-?\d+\.?\d*%/.test(ans) },

  // 9. Fund ranking
  { q: "Rank all funds by one-year return between 2024-01-01 and 2025-01-01, and show the spread between best and worst.", validate: (ans: string) => /best|worst|rank/i.test(ans) || ans.split(',').length > 3 },

  // 10. Holding realised return
  { q: "What is my realised return on my Sentinel Nifty Index Fund holding, given when I bought it?", validate: (ans: string) => /return|profit|loss|gain/i.test(ans) && /\d/.test(ans) },

  // 11. Portfolio aggregate
  { q: "What is my portfolio worth today, and how much have I made on it in absolute INR?", validate: (ans: string) => /worth|value|profit|loss|INR/i.test(ans) && /[\d,]+/.test(ans) },

  // 12. Mixed – best realised vs period return
  { q: "Of the funds I own, which gave me the best realised return, and how does it compare to the same fund's period return over the same window?", validate: (ans: string) => /best|realised|period|return/i.test(ans) && /%/.test(ans) },

  // 13. Additional – merchant alias test (Apollo Pharmacy)
  { q: "How much did I spend at Apollo Pharmacy in total?", validate: (ans: string) => /apollo|pharmacy/i.test(ans) && /[\d,]+/.test(ans) },

  // 14. Refunds handling
  { q: "What was my net food spend after refunds in January 2024?", validate: (ans: string) => /food|refund|net/i.test(ans) && /[\d,]+/.test(ans) },

  // 15. Month-over-month category increase
  { q: "Which category had the biggest increase from February to March?", validate: (ans: string) => /category|increase|biggest/i.test(ans) }
];

async function runEvals() {
  console.log('🧪 Starting evaluation suite...\n');
  let passed = 0;
  let failed = 0;
  const failedCases: { question: string; answer: string; reason: string }[] = [];

  for (const test of testCases) {
    try {
      const res = await axios.post(`${BASE_URL}/ask`, { question: test.q });
      const answer = res.data.answer;
      let ok = false;
      let reason = '';

      if (test.contains) {
        ok = test.contains.every(part => answer.toLowerCase().includes(part.toLowerCase()));
        if (!ok) reason = `Missing keywords: ${test.contains.filter(p => !answer.toLowerCase().includes(p.toLowerCase())).join(', ')}`;
      } else if (test.validate) {
        try {
          ok = test.validate(answer);
        } catch (err) {
          ok = false;
          reason = 'Validation function threw error';
        }
        if (!ok && !reason) reason = 'Validation failed';
      }

      if (ok) {
        console.log(` PASS: ${test.q.substring(0, 70)}...`);
        passed++;
      } else {
        console.log(`FAIL: ${test.q.substring(0, 70)}...`);
        console.log(`   → Answer snippet: ${answer.substring(0, 150)}`);
        if (reason) console.log(`   → Reason: ${reason}`);
        failed++;
        failedCases.push({ question: test.q, answer: answer.substring(0, 200), reason });
      }
    } catch (err: any) {
      console.log(` ERROR: ${test.q.substring(0, 70)}...`);
      console.log(`   → ${err.message}`);
      failed++;
      failedCases.push({ question: test.q, answer: '', reason: `Request error: ${err.message}` });
    }
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed (out of ${testCases.length})`);
  if (failedCases.length > 0) {
    console.log('\Failed cases:');
    failedCases.forEach((f, i) => {
      console.log(`   ${i+1}. ${f.question.substring(0, 80)}...`);
    });
  }
  process.exit(failed === 0 ? 0 : 1);
}

runEvals();