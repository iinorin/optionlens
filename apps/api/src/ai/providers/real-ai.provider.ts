import { Injectable, InternalServerErrorException } from '@nestjs/common';
import type { AiProvider } from '../ai-provider.interface.js';

@Injectable()
export class RealAiProvider implements AiProvider {
  async explain(analysis: unknown): Promise<string> {
    const apiKey = process.env.AI_API_KEY;
    const baseUrl = process.env.AI_BASE_URL ?? 'https://api.openai.com/v1';
    const model = process.env.AI_MODEL;

    if (!apiKey || !model) {
      throw new InternalServerErrorException(
        'Real AI provider requires AI_API_KEY and AI_MODEL.',
      );
    }

    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        messages: [
          {
            role: 'system',
            content: [
              'You are an educational options strategy analysis assistant.',
              'Explain only the figures and information supplied in the user message.',
              'Do not invent market data, prices, volatility, Greeks, or risk metrics.',
              'Do not recalculate or override supplied engine results.',
              'Explain the meaning of the supplied risk metrics and Greeks in plain language.',
              'Mention relevant limitations and assumptions when present.',
              'Never recommend buying, selling, entering, or exiting a trade.',
              'Do not provide personalized financial or investment advice.',
              'Clearly state that the explanation is educational, not investment advice.',
            ].join(' '),
          },
          {
            role: 'user',
            content: JSON.stringify(analysis),
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new InternalServerErrorException(
        `AI provider request failed with status ${response.status}.`,
      );
    }

    const result = await response.json() as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const explanation = result.choices?.[0]?.message?.content;

    if (!explanation) {
      throw new InternalServerErrorException(
        'AI provider returned an empty explanation.',
      );
    }

    return explanation;
  }
}