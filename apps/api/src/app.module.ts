import { PrismaModule } from './prisma/prisma.module.js';

import { MarketDataModule } from './market-data/market-data.module.js';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

@Module({
  imports: [PrismaModule, MarketDataModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
