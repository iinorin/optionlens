import { MarketDataModule } from './market-data/market-data.module.js';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

@Module({
  imports: [MarketDataModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
