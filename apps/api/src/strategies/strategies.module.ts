import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AiModule } from '../ai/ai.module.js';
import { StrategiesController } from './strategies.controller.js';
import { StrategiesService } from './strategies.service.js';
import {
  AnalysisSnapshot,
  AnalysisSnapshotSchema,
} from './schemas/analysis-snapshot.schema.js';

@Module({
  imports: [
    AiModule,
    MongooseModule.forFeature([
      {
        name: AnalysisSnapshot.name,
        schema: AnalysisSnapshotSchema,
      },
    ]),
  ],
  controllers: [StrategiesController],
  providers: [StrategiesService],
})
export class StrategiesModule {}