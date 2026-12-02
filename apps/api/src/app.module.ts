import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { MarketDataModule } from './market-data/market-data.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { StrategiesModule } from './strategies/strategies.module.js';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    MarketDataModule,
    StrategiesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
