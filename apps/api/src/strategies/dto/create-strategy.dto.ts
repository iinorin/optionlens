import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ArrayMinSize,
  ArrayMaxSize,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateStrategyLegDto {
  @IsEnum(['BUY', 'SELL'])
  side!: 'BUY' | 'SELL';

  @IsEnum(['CE', 'PE'])
  optionType!: 'CE' | 'PE';

  @IsNumber()
  @Min(0.01)
  strike!: number;

  @IsInt()
  @Min(1)
  @Max(1000)
  lots!: number;

  @IsNumber()
  @Min(0)
  premium!: number;
}

export class CreateStrategyDto {
  @IsString()
  name!: string;

  @IsString()
  symbol!: string;

  @IsNumber()
  @Min(0.01)
  spot!: number;

  @IsInt()
  @Min(1)
  lotSize!: number;

  @IsDateString()
  expiry!: string;

  @IsOptional()
  @IsDateString()
  snapshotTime?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(4)
  @ValidateNested({ each: true })
  @Type(() => CreateStrategyLegDto)
  legs!: CreateStrategyLegDto[];
}
