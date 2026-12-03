import { Injectable } from '@nestjs/common';
import type { AiProvider } from '../ai-provider.interface.js';

@Injectable()
export class MockAiProvider implements AiProvider {
  async explain(analysis: unknown): Promise<string> {
    const data = analysis as Record<string, any>;

    const risk = data.risk;
    const greeks = data.netGreeks;

    return [
      '## Strategy Overview',
      `This is an analysis of your ${data.symbol ?? 'options'} strategy.`,
      `Underlying spot price: ${data.spot ?? 'Not available'}`,
      `Time to expiry: ${data.timeToExpiryYears ?? 'Not available'} years`,
      '',
      '## Risk and Reward',
      `- Net premium: ${risk?.netPremium ?? 'Not available'}`,
      `- Maximum profit: ${risk?.maxProfit ?? 'Not available'}`,
      `- Maximum loss: ${risk?.maxLoss ?? 'Not available'}`,
      `- Breakeven points: ${JSON.stringify(risk?.breakevenPoints ?? [])}`,
      '',
      '## Net Greeks',
      `- Delta: ${greeks?.delta ?? 'Not available'}`,
      `- Gamma: ${greeks?.gamma ?? 'Not available'}`,
      `- Theta: ${greeks?.theta ?? 'Not available'}`,
      `- Vega: ${greeks?.vega ?? 'Not available'}`,
      '',
      '## Important Considerations',
      'Delta estimates how much the strategy value may change with a movement in the underlying price.',
      'Gamma measures how quickly delta changes.',
      'Theta represents estimated daily time decay.',
      'Vega measures sensitivity to changes in implied volatility.',
      '',
      'These are model-based estimates using the supplied strategy data and assumptions.',
      'This explanation is educational and is not investment advice or a recommendation to enter or exit a trade.',
    ].join('\n');
  }
}