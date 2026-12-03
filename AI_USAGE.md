# AI Usage — OptionLens

## 1. AI tools used

I used ChatGPT as a development assistant during the project for:
- Understanding requirements and planning the application architecture.
- Implementing and debugging TypeScript, React, Next.js and NestJS code.
- Reviewing options pricing calculations and writing unit tests.
- Improving documentation and identifying potential edge cases.

All generated code was reviewed, tested and adjusted during implementation.

## 2. Example prompts used

### Prompt 1 — Options pricing engine
"Help me implement a pure TypeScript Black-Scholes pricing engine with call and put prices, proper input validation and unit tests. Keep the engine independent of the database and HTTP layer."

### Prompt 2 — Implied volatility and Greeks
"Implement implied volatility using the bisection method and calculate option Greeks. Explain the units and ensure that BUY and SELL positions are handled correctly."

### Prompt 3 — Strategy risk analysis
"Help me calculate expiry payoff, maximum profit, maximum loss and exact breakeven points for a multi-leg options strategy. Include tests for straddles and spreads."

### Prompt 4 — Code review
"Review this trading P&L implementation. Identify incorrect position accounting, weighted average price, realised P&L and brokerage calculations. Demonstrate the problems with numerical examples."

## 3. An instance where AI was wrong

During AI explanation integration, the mock provider initially attempted to read risk information from a property named `riskSummary`.

However, the actual strategy analysis API returned this information under `risk`.

This caused the explanation to miss risk-related values. I inspected the API response, identified the incorrect property mapping, corrected the mock provider and tested it again using a saved strategy.

This reinforced the importance of checking generated code against actual API responses rather than assuming the suggested implementation is correct.

## 4. How I verified AI-generated work

- Ran TypeScript builds for the engine, API and frontend.
- Ran the engine Jest test suite, with 50 tests passing.
- Ran API tests, with 7 tests passing.
- Tested registration and login.
- Tested valid and invalid CSV uploads.
- Created and saved strategies through the frontend.
- Verified strategy analysis, payoff charts, Greeks and AI explanations in the browser.
- Used numerical examples to review financial calculations.

## 5. Final responsibility

AI was used as a development assistant, not as a replacement for verification or understanding. I reviewed the generated code, tested the important functionality and made corrections when implementation details did not match the actual application.