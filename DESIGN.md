# Design Document

## Schema
- `transactions`: stores spending, normalized_merchant column for alias handling.
- `funds`, `fund_nav`: historical NAV per fund.
- `holdings`: user's purchases.

## Tool Design
- `query_transactions`: one tool for all transaction queries (filter + aggregate + group). Reduces token usage.
- `fund_period_return`: pure fund performance.
- `holding_realised_return`: user's actual profit.
- `detect_recurring`: identifies subscriptions via variance.

## Formulas
- Net spend = SUM(amount) excluding transfers.
- Merchant normalization: lowercase, remove suffixes, first two words.
- Fund return = (NAV_end - NAV_start)/NAV_start * 100.
- Holding return = (units * current NAV - units * purchase NAV).

## Tradeoffs
- No async milestone due to time; all tools run sync (<1s).
- Merchant alias heuristic may fail on unseen patterns; could be improved with ML clustering.
- Evals cover main cases but not edge.

## Failure Modes
- Model calls tool with wrong date format → Zod validation catches.
- No data → agent says "no data".
- Large dataset → indexes help.