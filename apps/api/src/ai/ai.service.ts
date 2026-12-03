import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { MockAiProvider } from './providers/mock-ai.provider.js';
import { RealAiProvider } from './providers/real-ai.provider.js';

@Injectable()
export class AiService {
  constructor(
    private readonly mockProvider: MockAiProvider,
    private readonly realProvider: RealAiProvider,
  ) {}

  explain(analysis: unknown): Promise<string> {
    const provider = process.env.AI_PROVIDER ?? 'mock';

    if (provider === 'mock') {
      return this.mockProvider.explain(analysis);
    }

    if (provider === 'real') {
      return this.realProvider.explain(analysis);
    }

    throw new InternalServerErrorException(
      `Unsupported AI provider: ${provider}`,
    );
  }
}