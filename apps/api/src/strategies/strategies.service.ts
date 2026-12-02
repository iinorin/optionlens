import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateStrategyDto } from './dto/create-strategy.dto.js';

@Injectable()
export class StrategiesService {
  constructor(private readonly prisma: PrismaService) {}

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
}
