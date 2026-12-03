# Part B — Review of AI-Generated Trading Code

## 1. What the code does

The supplied code has two functions:

- `buildPositions()` processes executed BUY and SELL fills, groups them by contract symbol, and calculates each position's quantity, average entry price and realised P&L.
- `dayPnl()` calculates total realised and unrealised P&L, estimates brokerage and STT charges, and returns the net P&L.

The intention is to give a trader an overview of their positions and daily trading performance. However, several calculations are incorrect and can produce misleading results.

## 2. Bugs identified

### Bug 1 — Incorrect initial and weighted average price

**Location:** `buildPositions()`, opening/adding-to-position branch.

The code uses:

```ts
pos.avgPrice = (pos.avgPrice + f.price) / 2;
```

This is a simple average, not a quantity-weighted average. It also averages the first fill with zero.

Example:
- First BUY: one lot at ₹100.
- Correct average: ₹100.
- Code calculates: ₹50.

For subsequent fills, the correct calculation is:

`(oldAverage × oldQuantity + newPrice × newQuantity) / totalQuantity`

**Trader impact:** Incorrect entry prices lead to incorrect realised and unrealised P&L.

### Bug 2 — Incorrect realised P&L for short positions

**Location:** `buildPositions()`, reducing-position branch.

The code uses:

```ts
pos.realised += (f.price - pos.avgPrice) * closing;
```

This formula assumes the existing position is long. For a short position, the calculation must be reversed.

Example:
- SELL one lot at ₹100.
- BUY it back at ₹60.
- Lot size: 75.
- Correct profit: (100 - 60) × 75 = ₹3,000.

**Trader impact:** A profitable short trade can be reported incorrectly.

### Bug 3 — Incorrect handling of position reversals

**Location:** `buildPositions()`, reducing-position branch.

A fill can be larger than the existing position. The excess quantity opens a new position in the opposite direction.

Example:
- BUY one lot at ₹100.
- SELL two lots at ₹120.
- Result: short one lot at ₹120.

The code updates the quantity but does not reset the average price for the newly opened short position.

**Trader impact:** The new position has an incorrect entry price and consequently incorrect unrealised P&L.

### Bug 4 — Average price is not reset after closing a position

**Location:** `buildPositions()`, reducing-position branch.

When a position reaches zero, its old average price remains stored.

Example:
- BUY one lot at ₹100.
- SELL one lot at ₹120.
- Position becomes zero.
- BUY one lot at ₹150.

The new position should have an average price of ₹150. Instead, the code averages the new price with the stale price from the previous position.

**Trader impact:** A new trade inherits the cost basis of an already closed trade.

### Bug 5 — Fills are processed in input order

**Location:** `buildPositions()`, `for (const f of fills)`.

The code assumes that incoming fills are already chronological. It never sorts them using their execution timestamps.

Broker data may arrive out of order. Position accounting should use validated execution timestamps and deterministic ordering.

**Trader impact:** The same executions can produce inconsistent position histories and P&L depending on the input order.

### Bug 6 — Hard-coded lot size

**Location:** Global `LOT_SIZE` constant and `buildPositions()`.

The code assumes every contract has a lot size of 75.

Different instruments and contract specifications can have different lot sizes, and these specifications can change.

**Trader impact:** Position quantities and monetary P&L can be incorrectly scaled.

### Bug 7 — Turnover excludes lot size

**Location:** `dayPnl()`, turnover calculation.

The code uses:

```ts
const turnover = f.price * f.lots;
```

Since price is premium per unit, turnover must account for the contract quantity.

Under the supplied lot-size assumption:

`turnover = price × lots × LOT_SIZE`

Example:
- Premium: ₹100.
- Lots: 2.
- Lot size: 75.
- Correct premium turnover: ₹15,000.
- Code calculates: ₹200.

**Trader impact:** Turnover-based charges are understated.

### Bug 8 — Brokerage charged per fill instead of per order

**Location:** `dayPnl()`, brokerage calculation.

The code charges the full brokerage amount for every fill.

One broker order may execute through several partial fills. Those fills should not automatically be treated as separate orders.

The supplied Fill type has a fill ID but no broker order ID, so accurate per-order aggregation is not possible.

**Trader impact:** Brokerage may be overstated when one order executes through multiple fills.

### Bug 9 — STT applied without transaction-specific treatment

**Location:** `dayPnl()`, STT calculation.

The code applies the same illustrative STT rate to every fill.

Actual STT treatment depends on the instrument, transaction type and applicable tax rules. A production implementation must account for those differences.

The assignment explicitly describes the rate as illustrative, so the issue is not simply that the rate is hard-coded. The issue is treating one calculation as universally applicable.

**Trader impact:** Displayed charges may differ from actual statutory charges.

### Bug 10 — Missing LTP validation

**Location:** `dayPnl()`, unrealised P&L calculation.

The code uses:

```ts
(ltp[p.symbol] - p.avgPrice) * p.qty
```

If an LTP is missing, its value is `undefined`. Arithmetic with `undefined` produces `NaN`.

The code should check that every required LTP exists and is a valid finite number before calculating P&L.

**Trader impact:** One missing market price can contaminate the total P&L with `NaN`.

### Bug 11 — Displayed rounded components may not add up

**Location:** `dayPnl()`, return object.

The code rounds realised P&L, unrealised P&L, charges and total independently.

As a result, the displayed components may not add up exactly to the displayed total.

**Trader impact:** The trader may see a small discrepancy between the displayed P&L components and the total.

## 3. Severity ranking

| Rank | Problem | Severity |
|---|---|---|
| 1 | Incorrect short-position realised P&L | Critical |
| 2 | Incorrect initial and weighted average price | Critical |
| 3 | Incorrect position reversal | Critical |
| 4 | Stale average after closing a position | Critical |
| 5 | Hard-coded lot size | High |
| 6 | Fills processed in input order | High |
| 7 | Turnover excludes lot size | High |
| 8 | Brokerage charged per fill | High |
| 9 | Missing LTP validation | High |
| 10 | STT lacks transaction-specific treatment | Medium |
| 11 | Independent rounding of displayed values | Low |

### Most dangerous problem

Incorrect realised P&L for short positions is the most dangerous because it can reverse the sign of a trade's result.

When an option seller buys back an option at a lower premium than the selling price, the trade has made a profit before charges. Reporting that profit incorrectly gives the trader a fundamentally misleading view of performance.

## 4. Regression test

A focused test for short-position realised P&L should verify that selling at ₹100 and buying back at ₹60 produces ₹3,000 profit for 75 units.

The following Jest test expresses the expected behaviour of the supplied `buildPositions()` function. It assumes the function has been placed in a module called `positions.ts`; adjust the import path if needed.

```ts
import { buildPositions } from "./positions";

describe("buildPositions", () => {
  it("calculates profit correctly when a short position is closed", () => {
    const fills = [
      {
        id: "1",
        symbol: "NIFTY 29DEC 24000 CE",
        side: "SELL" as const,
        lots: 1,
        price: 100,
        time: "2026-12-01T09:20:15+05:30",
      },
      {
        id: "2",
        symbol: "NIFTY 29DEC 24000 CE",
        side: "BUY" as const,
        lots: 1,
        price: 60,
        time: "2026-12-01T09:25:15+05:30",
      },
    ];

    const positions = buildPositions(fills);
    const position = positions.get("NIFTY 29DEC 24000 CE");

    expect(position).toBeDefined();
    expect(position?.qty).toBe(0);
    expect(position?.realised).toBe(3000);
  });
});
```

This test checks the expected result for the complete short-trade scenario. The supplied implementation does not pass it because its initial average-price calculation and short-position realised P&L calculation are both incorrect.

## 5. AI usage disclosure

AI assistance was used to inspect the supplied code, identify suspicious calculations, and reason through trading examples.

The findings were checked against the actual implementation using manually calculated examples, including short-position closure, weighted average price and position reversal.

AI output was not accepted without verification. The illustrative STT assumption was examined separately so that a simplified assignment assumption was not incorrectly presented as a definite production tax rule.

I cannot claim that AI found every possible issue. The findings above represent the problems identified during this review.

## 6. Recommended corrections

1. Validate fills and process them in deterministic execution-time order.
2. Calculate quantity-weighted average entry prices.
3. Handle long and short realised P&L with the correct direction.
4. Handle partial closes, complete closes and reversals separately.
5. Reset average price when a position closes.
6. Obtain lot sizes from instrument metadata.
7. Calculate turnover using actual contract quantities.
8. Aggregate brokerage by broker order ID.
9. Apply the applicable transaction-specific statutory charges.
10. Validate LTP availability and freshness.
11. Establish a consistent rounding policy for displayed P&L.