import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import { AiService } from '../ai/ai.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CreateStrategyDto } from './dto/create-strategy.dto.js';
import { StrategiesService } from './strategies.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
  };
}

@Controller('strategies')
@UseGuards(JwtAuthGuard)
export class StrategiesController {
  constructor(
    private readonly strategiesService: StrategiesService,
    private readonly aiService: AiService,
  ) {}

  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateStrategyDto,
  ) {
    return this.strategiesService.create(request.user.userId, dto);
  }

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.strategiesService.findAll(request.user.userId);
  }

  @Get(':id')
  findOne(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.strategiesService.findOne(request.user.userId, id);
  }

  @Get(':id/analyze')
  analyze(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.strategiesService.analyze(request.user.userId, id);
  }

  // Retrieve historical analysis snapshots.
  @Get(':id/snapshots')
  findSnapshots(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.strategiesService.findSnapshots(
      request.user.userId,
      id,
    );
  }

  @Post(':id/explain')
  async explain(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    const analysis = await this.strategiesService.analyze(
      request.user.userId,
      id,
    );

    const explanation = await this.aiService.explain(analysis);

    return {
      provider: process.env.AI_PROVIDER ?? 'mock',
      explanation,
    };
  }
}