import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateStrategyDto } from './dto/create-strategy.dto.js';
import { AnalysisSnapshot } from './schemas/analysis-snapshot.schema.js';

import {
  calculateImpliedVolatility,
  calculateGreeks,
  calculateOptionPrices,
  calculateStrategyRisk,
  generatePayoffCurve,
  type StrategyInput,
} from '@optionlens/engine';

const RISK_FREE_RATE = 0.065;
const DAYS_PER_YEAR = 365;
const EXPIRY_HOUR_IST = 15;
const EXPIRY_MINUTE_IST = 30;

@Injectable()
export class StrategiesService {
  constructor(
    private readonly prisma: PrismaService,

    @InjectModel(AnalysisSnapshot.name)
    private readonly analysisSnapshotModel: Model<AnalysisSnapshot>,
  ) {}

  async create(userId: string, dto: CreateStrategyDto) {
    return this.prisma.strategy.create({
      data: {
        name: dto.name,
        symbol: dto.symbol.toUpperCase().trim(),
        spot: dto.spot,
        lotSize: dto.lotSize,
        expiry: new Date(dto.expiry),
        snapshotTime: dto.snapshotTime
          ? new Date(dto.snapshotTime)
          : null,
        userId,
        legs: {
          create: dto.legs,
        },
      },
      include: {
        legs: true,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.strategy.findMany({
      where: { userId },
      include: { legs: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const strategy = await this.prisma.strategy.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        legs: true,
      },
    });

    if (!strategy) {
      throw new NotFoundException('Strategy not found.');
    }

    return strategy;
  }

  async analyze(userId: string, id: string) {
    const strategy = await this.findOne(userId, id);

    if (!strategy.snapshotTime) {
      throw new BadRequestException(
        'A snapshot time is required to analyze this strategy.',
      );
    }

    // Expiry is at 15:30 IST on the stored expiry date.
    const expiryDate = strategy.expiry.toISOString().slice(0, 10);

    const expiryTimestamp = new Date(
      `${expiryDate}T${EXPIRY_HOUR_IST.toString().padStart(2, '0')}:${EXPIRY_MINUTE_IST.toString().padStart(2, '0')}:00+05:30`,
    );

    const snapshotTimestamp = new Date(strategy.snapshotTime);

    if (
      Number.isNaN(snapshotTimestamp.getTime()) ||
      Number.isNaN(expiryTimestamp.getTime())
    ) {
      throw new BadRequestException('Invalid snapshot or expiry time.');
    }

    if (snapshotTimestamp >= expiryTimestamp) {
      throw new BadRequestException(
        'Snapshot time must be before expiry at 15:30 IST.',
      );
    }

    const timeToExpiry =
      (expiryTimestamp.getTime() - snapshotTimestamp.getTime()) /
      (DAYS_PER_YEAR * 24 * 60 * 60 * 1000);

    const engineInput: StrategyInput = {
      spot: strategy.spot,
      lotSize: strategy.lotSize,
      legs: strategy.legs.map((leg) => ({
        side: leg.side,
        optionType: leg.optionType,
        strike: leg.strike,
        lots: leg.lots,
        premium: leg.premium,
      })),
    };

    const analyzedLegs = strategy.legs.map((leg) => {
      const optionType = leg.optionType === 'CE' ? 'call' : 'put';

      const volatility = calculateImpliedVolatility({
        spot: strategy.spot,
        strike: leg.strike,
        timeToExpiry,
        riskFreeRate: RISK_FREE_RATE,
        marketPrice: leg.premium,
        optionType,
      });

      const positionMultiplier =
        (leg.side === 'BUY' ? 1 : -1) *
        leg.lots *
        strategy.lotSize;

      const greeks =
        volatility !== null && volatility > 0
          ? calculateGreeks(
              {
                spot: strategy.spot,
                strike: leg.strike,
                timeToExpiry,
                riskFreeRate: RISK_FREE_RATE,
                volatility,
              },
              optionType,
            )
          : null;

      return {
        id: leg.id,
        side: leg.side,
        optionType: leg.optionType,
        strike: leg.strike,
        lots: leg.lots,
        premium: leg.premium,
        impliedVolatility: volatility,
        impliedVolatilityPercent:
          volatility === null ? null : volatility * 100,
        greeks,
        positionGreeks: greeks
          ? {
              delta: greeks.delta * positionMultiplier,
              gamma: greeks.gamma * positionMultiplier,
              theta: greeks.theta * positionMultiplier,
              vega: greeks.vega * positionMultiplier,
            }
          : null,
      };
    });

    const netGreeks = {
      delta: 0,
      gamma: 0,
      theta: 0,
      vega: 0,
    };

    let allGreeksAvailable = true;

    for (const leg of analyzedLegs) {
      if (!leg.positionGreeks) {
        allGreeksAvailable = false;
        continue;
      }

      netGreeks.delta += leg.positionGreeks.delta;
      netGreeks.gamma += leg.positionGreeks.gamma;
      netGreeks.theta += leg.positionGreeks.theta;
      netGreeks.vega += leg.positionGreeks.vega;
    }

    const risk = calculateStrategyRisk(engineInput);

    const minPrice = strategy.spot * 0.8;
    const maxPrice = strategy.spot * 1.2;
    const steps = 100;

    const expiryPayoffCurve = generatePayoffCurve(
      engineInput,
      minPrice,
      maxPrice,
      steps,
    );

    // Calculate today's theoretical P&L using each leg's IV.
    const theoreticalPLCurve = Array.from(
      { length: steps + 1 },
      (_, index) => {
        const underlyingPrice =
          minPrice + ((maxPrice - minPrice) * index) / steps;

        let profitLoss = 0;
        let available = true;

        for (
          let legIndex = 0;
          legIndex < strategy.legs.length;
          legIndex++
        ) {
          const leg = strategy.legs[legIndex];
          const volatility = analyzedLegs[legIndex].impliedVolatility;

          if (volatility === null || volatility <= 0) {
            available = false;
            break;
          }

          const prices = calculateOptionPrices({
            spot: underlyingPrice,
            strike: leg.strike,
            timeToExpiry,
            riskFreeRate: RISK_FREE_RATE,
            volatility,
          });

          const theoreticalPrice =
            leg.optionType === 'CE' ? prices.call : prices.put;

          const quantity = leg.lots * strategy.lotSize;

          profitLoss +=
            leg.side === 'BUY'
              ? (theoreticalPrice - leg.premium) * quantity
              : (leg.premium - theoreticalPrice) * quantity;
        }

        return {
          underlyingPrice,
          profitLoss: available ? profitLoss : null,
        };
      },
    );

    // Complete analysis response.
    const analysis = {
      strategyId: strategy.id,
      symbol: strategy.symbol,
      spot: strategy.spot,
      expiry: strategy.expiry,
      snapshotTime: strategy.snapshotTime,
      expiryTimeIST: expiryTimestamp.toISOString(),
      timeToExpiryYears: timeToExpiry,
      riskFreeRate: RISK_FREE_RATE,
      legs: analyzedLegs,
      netGreeks: allGreeksAvailable ? netGreeks : null,
      risk,
      expiryPayoffCurve,
      theoreticalPLCurve,
      notes: [
        'Implied volatility is calculated from each leg premium using Black-Scholes.',
        'Greeks include position direction, lots and lot size.',
        'Theta is expressed per calendar day.',
        'Vega is expressed per one implied-volatility percentage point.',
        'The theoretical P&L curve uses constant per-leg implied volatility.',
        'A missing implied volatility makes the corresponding theoretical P&L curve unavailable.',
      ],
    };

    // Persist analysis snapshot in MongoDB.
    await this.analysisSnapshotModel.create({
      strategyId: strategy.id,
      userId,
      symbol: strategy.symbol,
      spot: strategy.spot,
      expiry: strategy.expiry,
      snapshotTime: strategy.snapshotTime,
      analysis,
    });

    return analysis;
  }

  // Retrieve historical analysis snapshots for a strategy.
  async findSnapshots(userId: string, strategyId: string) {
    // Verify that the strategy belongs to this user.
    await this.findOne(userId, strategyId);

    // Retrieve snapshots belonging to this user and strategy.
    return this.analysisSnapshotModel
      .find({
        strategyId,
        userId,
      })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }
}