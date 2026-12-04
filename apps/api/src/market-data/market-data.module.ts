import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { MarketDataController } from './market-data.controller.js';
import { MarketDataService } from './market-data.service.js';
import {
  OptionContract,
  OptionContractSchema,
} from './schemas/option-contract.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: OptionContract.name,
        schema: OptionContractSchema,
      },
    ]),
  ],
  controllers: [MarketDataController],
  providers: [MarketDataService],
  exports: [MarketDataService],
})
export class MarketDataModule {}