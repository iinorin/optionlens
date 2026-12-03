import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module.js';
import { StrategiesController } from './strategies.controller.js';
import { StrategiesService } from './strategies.service.js';

@Module({
  imports: [AiModule],
  controllers: [StrategiesController],
  providers: [StrategiesService],
})
export class StrategiesModule {}