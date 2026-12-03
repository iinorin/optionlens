import { Module } from '@nestjs/common';
import { AiService } from './ai.service.js';
import { MockAiProvider } from './providers/mock-ai.provider.js';
import { RealAiProvider } from './providers/real-ai.provider.js';

@Module({
  providers: [AiService, MockAiProvider, RealAiProvider],
  exports: [AiService],
})
export class AiModule {}