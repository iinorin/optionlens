import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type OptionContractDocument =
  HydratedDocument<OptionContract>;

@Schema({ timestamps: true, collection: 'option_contracts' })
export class OptionContract {
  @Prop({ required: true, index: true })
  symbol!: string;

  @Prop({ required: true, index: true })
  expiry!: string;

  @Prop({ required: true })
  strike!: number;

  @Prop({ required: true, enum: ['CE', 'PE'] })
  type!: 'CE' | 'PE';

  @Prop({ required: true, min: 0 })
  ltp!: number;

  @Prop({ required: true, min: 0 })
  bid!: number;

  @Prop({ required: true, min: 0 })
  ask!: number;

  @Prop({ required: true, min: 0 })
  oi!: number;

  @Prop({ required: true, index: true })
  uploadId!: string;
}

export const OptionContractSchema =
  SchemaFactory.createForClass(OptionContract);

OptionContractSchema.index({
  symbol: 1,
  expiry: 1,
  strike: 1,
  type: 1,
});