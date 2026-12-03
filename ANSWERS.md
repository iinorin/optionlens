# Part C — Written Answers

## 1. System Design

I would separate market-data processing from user-specific strategy calculations.

First, market data for NIFTY and BANKNIFTY would enter through a dedicated market-data service. I would normalize the incoming option-chain updates and calculate reusable contract-level values, such as implied volatility and individual option Greeks, once per contract using the latest market inputs.

I would not calculate the same contract's Greeks independently for every user. Instead, I would cache the latest prices, IVs and Greeks by instrument, expiry, strike and option type. Each user's strategy would then aggregate these values using their BUY/SELL direction, number of lots and lot size.

For browser updates, I would use WebSockets so clients receive updates without repeatedly polling the REST API. Redis Pub/Sub could distribute market updates across backend instances, while Redis would also hold the latest market snapshots.

I would cache frequently accessed contract data and strategy-level results, invalidate them when relevant market inputs change, and avoid recalculating strategies whose underlying contracts have not changed. This approach reduces duplicated computation and supports more concurrent users.

## 2. Problem Solving — Delta Mismatch

I would first verify that both platforms are calculating delta using the same inputs and conventions.

Likely causes include:

1. **Spot price:** The broker and OptionLens may use different underlying prices or timestamps.
2. **Implied volatility:** The broker may use a different IV for each strike, while OptionLens may use an outdated or differently calculated IV.
3. **Time to expiry:** Different expiry timestamps, time zones or day-count conventions can change delta.
4. **Risk-free rate:** The platforms may use different interest-rate assumptions.
5. **Dividend assumptions:** Different assumptions about dividends or carry can affect pricing and Greeks.
6. **Strike and option type:** A wrong strike or confusing CE and PE would produce a different result.
7. **Position direction and quantity:** SELL legs must contribute negative delta, and quantities must include lots and the correct lot size.
8. **Model and conventions:** Different pricing models, futures versus spot inputs, or Greek calculation conventions can create differences.

I would reproduce the exact strategy using the broker's inputs, compare each leg's delta individually, and then compare the net delta. This isolates whether the mismatch comes from market data, model assumptions or position aggregation.

## 3. Prompt Engineering

The following is the system prompt I would use for the real provider in OptionLens:

```text
You are an options strategy explanation assistant.

Explain the supplied strategy analysis using only the
numbers and facts provided in the input JSON.

Rules:
1. Never invent, estimate or assume missing financial values.
2. Preserve the exact BUY and SELL direction of every leg.
3. Treat BUY legs as positive exposure and SELL legs
   as negative exposure when explaining net Greeks.
4. Explain net delta, gamma, theta and vega using
   the supplied values and their stated units.
5. Clearly explain maximum profit, maximum loss,
   breakeven points and net premium.
6. If a value is missing or unavailable, explicitly
   say that it is unavailable.
7. Do not calculate replacement values from incomplete data.
8. Do not recommend buying, selling or holding any option.
9. Do not provide investment advice or predict market direction.
10. Keep the explanation clear, structured and educational.

The supplied analysis is the only source of financial facts.
```

During development, I noticed that the mock provider initially displayed unavailable risk values because it was reading `riskSummary` instead of the actual `risk` property. I corrected the provider's field mapping and verified the output against the analysis API response.

The mock provider is currently used for the demonstration; the real provider is implemented separately. I would also use the above prompt with the real provider to reinforce factual accuracy and prevent unsupported claims.

## 4. Research — Volatility Smile and Skew

Implied volatility is not necessarily the same across all option strikes, even when the expiry date is identical. When implied volatility is plotted against strike price, the resulting curve may resemble a smile or a skew.

A volatility smile generally means that options away from the at-the-money strike have higher implied volatility. A skew or smirk means volatility is higher on one side, often reflecting greater demand for downside protection.

Research on NIFTY options has documented volatility smile and skew patterns in the Indian index options market. This means assuming one IV for every strike can produce inaccurate theoretical prices and Greeks. Delta, gamma, theta and vega are all affected by the volatility input.

OptionLens currently calculates IV separately for each leg from its premium. A more advanced implementation should build an implied-volatility surface using strike, expiry and moneyness. It should filter unreliable quotes, interpolate between liquid strikes and update the surface as market data changes.

Sources:
- Options Industry Council — [Technical Information: Volatility and Skew](https://www.optionseducation.org/referencelibrary/faq/technical-information)
- Shaikh and Padhi (2014) — [Stylized Patterns of Implied Volatility in India: A Case Study of NSE Nifty Options](https://doi.org/10.1108/jibr-12-2013-0103)

## 5. Explaining Risk to a Non-Expert

Making money frequently does not automatically make a strategy safe. When you sell a naked straddle, you collect premiums, but you also take on the risk of a large market move. If NIFTY moves sharply in either direction, one of the options can become much more expensive to buy back. The loss can grow far beyond the premium you originally collected. A few profitable weeks cannot guarantee protection against one extreme market event. You also face sudden volatility increases, gaps and changing market conditions. Before considering such a strategy, understand the maximum possible loss, margin requirements and how you would manage an adverse move. Never judge risk only by how often a strategy has made money.